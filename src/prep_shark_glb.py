#!/usr/bin/env python3
"""Split the simplified shark GLB into one mesh per tooth.

Input is the welded+simplified shark (vertex colors and the bite morph kept).
Output keeps every other part, and replaces the single upper-tooth mesh and
single lower-tooth mesh with 6 upper teeth and 7 lower teeth. Lower teeth keep
their bite morph deltas so the jaw can still close.

This script is an offline asset step. The normal game build only copies the
already generated src/assets/shark.glb.
"""
import json
import struct
import sys
from pathlib import Path

import numpy as np

# Screen-left to screen-right. The face looks along +X, and screen right is -Z.
UPPER_Z = [0.399, 0.377, 0.349, 0.315, 0.287, 0.265]
LOWER_Z = [0.398, 0.382, 0.360, 0.332, 0.303, 0.282, 0.266]


def read_glb(path):
    data = Path(path).read_bytes()
    magic, version, length = struct.unpack_from('<4sII', data, 0)
    if magic != b'glTF' or version != 2:
        raise SystemExit('not a glb: ' + path)
    json_len, json_type = struct.unpack_from('<I4s', data, 12)
    if json_type != b'JSON':
        raise SystemExit('missing json chunk')
    js = json.loads(data[20:20 + json_len])
    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from('<I4s', data, bin_off)
    if bin_type != b'BIN\x00':
        raise SystemExit('missing bin chunk')
    blob = data[bin_off + 8:bin_off + 8 + bin_len]
    return js, blob


def accessor_array(js, blob, index):
    acc = js['accessors'][index]
    view = js['bufferViews'][acc['bufferView']]
    base = (view.get('byteOffset') or 0) + (acc.get('byteOffset') or 0)
    ncomp = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[acc['type']]
    dtype = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc['componentType']]
    item = np.dtype(dtype).itemsize
    stride = view.get('byteStride') or (item * ncomp)
    count = acc['count']
    if stride == item * ncomp:
        arr = np.frombuffer(blob, dtype=dtype, count=count * ncomp, offset=base)
        arr = arr.reshape(count, ncomp) if ncomp > 1 else arr.copy()
        return arr, acc
    out = np.empty((count, ncomp), dtype=dtype)
    for i in range(count):
        start = base + i * stride
        out[i] = np.frombuffer(blob, dtype=dtype, count=ncomp, offset=start)
    return (out if ncomp > 1 else out.reshape(count)), acc


def align4(n):
    return (n + 3) & ~3


class Builder:
    def __init__(self):
        self.blob = bytearray()
        self.views = []
        self.accessors = []

    def add(self, array, component_type, type_name, normalized=False, target=None):
        raw = np.ascontiguousarray(array).tobytes()
        pad = align4(len(self.blob)) - len(self.blob)
        self.blob.extend(b'\x00' * pad)
        offset = len(self.blob)
        self.blob.extend(raw)
        view = {'buffer': 0, 'byteOffset': offset, 'byteLength': len(raw)}
        if target is not None:
            view['target'] = target
        self.views.append(view)
        acc = {
            'bufferView': len(self.views) - 1,
            'componentType': component_type,
            'count': int(array.shape[0]),
            'type': type_name,
        }
        if normalized:
            acc['normalized'] = True
        if type_name != 'SCALAR' or component_type == 5126:
            flat = np.asarray(array, dtype=np.float64)
            if flat.ndim == 1:
                acc['min'] = [float(flat.min())]
                acc['max'] = [float(flat.max())]
            else:
                acc['min'] = [float(v) for v in flat.min(axis=0)]
                acc['max'] = [float(v) for v in flat.max(axis=0)]
        self.accessors.append(acc)
        return len(self.accessors) - 1


def split_mesh(js, blob, mesh_index, centers, translation):
    mesh = js['meshes'][mesh_index]
    prim = mesh['primitives'][0]
    pos, _ = accessor_array(js, blob, prim['attributes']['POSITION'])
    nrm, _ = accessor_array(js, blob, prim['attributes']['NORMAL'])
    col, col_acc = accessor_array(js, blob, prim['attributes']['COLOR_0'])
    idx, _ = accessor_array(js, blob, prim['indices'])
    morph = None
    if prim.get('targets'):
        morph, _ = accessor_array(js, blob, prim['targets'][0]['POSITION'])
    pos = pos.astype(np.float32)
    nrm = nrm.astype(np.float32)
    idx = idx.astype(np.int64).reshape(-1, 3)
    tr = np.array(translation or [0, 0, 0], dtype=np.float32)
    world_z = pos[:, 2] + tr[2]
    centers = np.array(centers, dtype=np.float32)
    # Assign each triangle by the centroid's nearest tooth along Z.
    tri_z = world_z[idx].mean(axis=1)
    owner = np.argmin(np.abs(tri_z[:, None] - centers[None, :]), axis=1)
    parts = []
    for tooth in range(len(centers)):
        tris = idx[owner == tooth]
        if len(tris) == 0:
            raise SystemExit('tooth %d of mesh %d has no triangles' % (tooth, mesh_index))
        used = np.unique(tris.reshape(-1))
        remap = -np.ones(len(pos), dtype=np.int64)
        remap[used] = np.arange(len(used))
        part = {
            'pos': pos[used],
            'nrm': nrm[used],
            'col': col[used],
            'idx': remap[tris].astype(np.uint16 if len(used) < 65535 else np.uint32),
            'color_norm': bool(col_acc.get('normalized')),
            'color_type': col_acc['componentType'],
            'color_kind': col_acc['type'],
        }
        if morph is not None:
            part['morph'] = morph.astype(np.float32)[used]
        parts.append(part)
        print('  tooth', tooth, 'tris', len(tris), 'verts', len(used), 'z', round(float(centers[tooth]), 3))
    return parts


def socket_part(part, upper):
    """Gum plug that stays in the socket after the tooth sinks.

    The mouth mesh has a hole behind each tooth. Without a plug, a pressed
    tooth reveals the background. The plug sits just behind the tooth front
    so a raised tooth still covers it.
    """
    pos = part['pos']
    y = pos[:, 1]
    if upper:
        band = y >= np.quantile(y, 0.62)
        color = np.array([242, 156, 176, 255], dtype=np.uint8)
    else:
        band = y <= np.quantile(y, 0.38)
        color = np.array([246, 228, 220, 255], dtype=np.uint8)
    # Fill the gum opening the crown leaves. Sit the pad toward the root so it
    # covers the hole, and keep it narrower than the gap to the next tooth.
    center = pos.mean(axis=0)
    center[0] = float(pos[:, 0].max()) - 0.008
    if upper:
        center[1] = float(np.quantile(pos[:, 1], 0.90))
    else:
        center[1] = float(np.quantile(pos[:, 1], 0.10))
    rad = np.array([0.0040, 0.0142, 0.0092], dtype=np.float32)
    stacks, slices = 6, 10
    verts = []
    norms = []
    for i in range(stacks + 1):
        v = i / stacks
        phi = np.pi * v
        for j in range(slices):
            u = j / slices
            th = 2 * np.pi * u
            n = np.array([
                np.sin(phi) * np.cos(th),
                np.cos(phi),
                np.sin(phi) * np.sin(th),
            ], dtype=np.float32)
            verts.append(center + n * rad)
            norms.append(n / rad)
    verts = np.asarray(verts, dtype=np.float32)
    norms = np.asarray(norms, dtype=np.float32)
    norms /= np.linalg.norm(norms, axis=1, keepdims=True) + 1e-8
    idx = []
    for i in range(stacks):
        for j in range(slices):
            a = i * slices + j
            b = i * slices + (j + 1) % slices
            c = (i + 1) * slices + j
            d = (i + 1) * slices + (j + 1) % slices
            idx.append((a, c, b))
            idx.append((b, c, d))
    out = {
        'pos': verts,
        'nrm': norms.astype(np.float32),
        'col': np.repeat(color[None, :], len(verts), axis=0),
        'idx': np.asarray(idx, dtype=np.uint16).reshape(-1),
        'color_norm': True,
        'color_type': 5121,
        'color_kind': 'VEC4',
    }
    if 'morph' in part:
        delta = part['morph'][band].mean(axis=0).astype(np.float32)
        out['morph'] = np.repeat(delta[None, :], len(verts), axis=0)
    return out


def main():
    src = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/shark3d/simp-keep.glb')
    dst = Path(sys.argv[2] if len(sys.argv) > 2 else Path(__file__).resolve().parent / 'assets' / 'shark.glb')
    js, blob = read_glb(src)
    name_to_mesh = {m['name']: i for i, m in enumerate(js['meshes'])}
    upper_mesh = name_to_mesh['tripo_part_18']
    lower_mesh = name_to_mesh['tripo_part_4']
    node_of_mesh = {n['mesh']: i for i, n in enumerate(js['nodes']) if 'mesh' in n}

    print('split upper')
    upper = split_mesh(js, blob, upper_mesh, UPPER_Z, js['nodes'][node_of_mesh[upper_mesh]].get('translation'))
    print('split lower')
    lower = split_mesh(js, blob, lower_mesh, LOWER_Z, js['nodes'][node_of_mesh[lower_mesh]].get('translation'))

    # Rebuild the binary from scratch so split meshes are self-contained.
    b = Builder()
    new_meshes = []
    new_nodes = []
    old_to_new_node = {}

    def emit_part(part, name, material):
        attrs = {
            'POSITION': b.add(part['pos'], 5126, 'VEC3', target=34962),
            'NORMAL': b.add(part['nrm'], 5126, 'VEC3', target=34962),
            'COLOR_0': b.add(part['col'], part['color_type'], part['color_kind'], part['color_norm'], target=34962),
        }
        idx_type = 5123 if part['idx'].dtype == np.uint16 else 5125
        prim = {
            'attributes': attrs,
            'indices': b.add(part['idx'].reshape(-1), idx_type, 'SCALAR', target=34963),
            'material': material,
        }
        mesh_out = {'name': name, 'primitives': [prim]}
        if 'morph' in part:
            prim['targets'] = [{'POSITION': b.add(part['morph'], 5126, 'VEC3', target=34962)}]
            mesh_out['weights'] = [0]
        new_meshes.append(mesh_out)
        return len(new_meshes) - 1

    def copy_mesh(mesh_index):
        mesh = js['meshes'][mesh_index]
        prim = mesh['primitives'][0]
        attrs = {}
        for key, ai in prim['attributes'].items():
            arr, acc = accessor_array(js, blob, ai)
            attrs[key] = b.add(arr, acc['componentType'], acc['type'], bool(acc.get('normalized')), target=34962)
        idx, iacc = accessor_array(js, blob, prim['indices'])
        out = {
            'attributes': attrs,
            'indices': b.add(idx, iacc['componentType'], 'SCALAR', target=34963),
            'material': prim.get('material', 0),
        }
        if prim.get('targets'):
            targets = []
            for target in prim['targets']:
                copied = {}
                for key, ai in target.items():
                    arr, acc = accessor_array(js, blob, ai)
                    copied[key] = b.add(arr, acc['componentType'], acc['type'], bool(acc.get('normalized')))
                targets.append(copied)
            out['targets'] = targets
        copied = {'name': mesh.get('name'), 'primitives': [out]}
        if mesh.get('weights'):
            copied['weights'] = mesh['weights']
        elif prim.get('targets'):
            copied['weights'] = [0]
        new_meshes.append(copied)
        return len(new_meshes) - 1

    material = js['meshes'][0]['primitives'][0].get('material', 0)
    lower_node_ids = []
    for old_i, node in enumerate(js['nodes']):
        mesh_index = node.get('mesh')
        if mesh_index == upper_mesh:
            for t, part in enumerate(upper):
                mi = emit_part(part, 'tooth_u%d' % t, material)
                new_nodes.append({
                    'name': 'tooth_u%d' % t,
                    'mesh': mi,
                    'translation': node.get('translation'),
                })
                plug = socket_part(part, True)
                si = emit_part(plug, 'socket_u%d' % t, material)
                new_nodes.append({
                    'name': 'socket_u%d' % t,
                    'mesh': si,
                    'translation': node.get('translation'),
                })
            continue
        if mesh_index == lower_mesh:
            for t, part in enumerate(lower):
                mi = emit_part(part, 'tooth_l%d' % t, material)
                new_nodes.append({
                    'name': 'tooth_l%d' % t,
                    'mesh': mi,
                    'translation': node.get('translation'),
                    'weights': [0],
                })
                lower_node_ids.append(len(new_nodes) - 1)
                plug = socket_part(part, False)
                si = emit_part(plug, 'socket_l%d' % t, material)
                new_nodes.append({
                    'name': 'socket_l%d' % t,
                    'mesh': si,
                    'translation': node.get('translation'),
                    'weights': [0],
                })
                lower_node_ids.append(len(new_nodes) - 1)
            continue
        new_node = {k: v for k, v in node.items() if k != 'mesh'}
        if mesh_index is not None:
            new_node['mesh'] = copy_mesh(mesh_index)
        old_to_new_node[old_i] = len(new_nodes)
        new_nodes.append(new_node)

    # Bite clip: body, cavity, and every lower tooth share the same weight curve.
    times = np.array([0.0, 0.6, 1.2], dtype=np.float32)
    weights = np.array([0.0, 1.0, 0.0], dtype=np.float32)
    time_acc = b.add(times, 5126, 'SCALAR')
    weight_acc = b.add(weights, 5126, 'SCALAR')
    body_node = old_to_new_node[node_of_mesh[name_to_mesh['tripo_part_0']]]
    cavity_node = old_to_new_node[node_of_mesh[name_to_mesh['tripo_part_21']]]
    channels = []
    samplers = []
    for node_index in [body_node, cavity_node] + lower_node_ids:
        samplers.append({'input': time_acc, 'output': weight_acc, 'interpolation': 'LINEAR'})
        channels.append({'sampler': len(samplers) - 1, 'target': {'node': node_index, 'path': 'weights'}})

    out = {
        'asset': js.get('asset', {'version': '2.0'}),
        'scene': 0,
        'scenes': [{'name': 'Scene', 'nodes': list(range(len(new_nodes)))}],
        'nodes': new_nodes,
        'meshes': new_meshes,
        'materials': js['materials'],
        'animations': [{'name': 'bite', 'samplers': samplers, 'channels': channels}],
        'accessors': b.accessors,
        'bufferViews': b.views,
        'buffers': [{'byteLength': len(b.blob)}],
    }
    # Drop null translations so the writer stays tidy.
    for node in out['nodes']:
        if node.get('translation') is None:
            node.pop('translation', None)

    json_bytes = json.dumps(out, separators=(',', ':')).encode('utf-8')
    json_bytes += b' ' * (align4(len(json_bytes)) - len(json_bytes))
    bin_bytes = bytes(b.blob)
    bin_bytes += b'\x00' * (align4(len(bin_bytes)) - len(bin_bytes))
    total = 12 + 8 + len(json_bytes) + 8 + len(bin_bytes)
    dst.parent.mkdir(parents=True, exist_ok=True)
    with dst.open('wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<I4s', len(json_bytes), b'JSON'))
        f.write(json_bytes)
        f.write(struct.pack('<I4s', len(bin_bytes), b'BIN\x00'))
        f.write(bin_bytes)
    print('wrote', dst, dst.stat().st_size, 'nodes', len(new_nodes), 'meshes', len(new_meshes))


if __name__ == '__main__':
    main()
