import numpy as np, json, struct, math, os
from PIL import Image, ImageDraw, ImageFilter

ROOT = '/home/shakur/BSHAKdev/happyB'
os.makedirs(f'{ROOT}/public/models', exist_ok=True)
os.makedirs(f'{ROOT}/public/cutouts', exist_ok=True)

def hexcol(h):
    h = h.lstrip('#')
    return [int(h[i:i+2], 16)/255.0 for i in (0, 2, 4)]

def rot_x(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1,0,0],[0,c,-s],[0,s,c]], dtype=np.float64)
def rot_y(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c,0,s],[0,1,0],[-s,0,c]], dtype=np.float64)
def rot_z(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c,-s,0],[s,c,0],[0,0,1]], dtype=np.float64)

class Group:
    """A named 3D group with its own origin (pivot) and a list of material buckets."""
    def __init__(self, name, origin=(0,0,0)):
        self.name = name
        self.origin = np.array(origin, dtype=np.float64)
        self.buckets = {}  # color -> [verts(list of vec3 in group-local space), norms, tris, mat, ntris]
        self.children = []

    def add_tris(self, verts, norms, tris, color, metallic=0.0, roughness=0.5, origin_shift=None):
        # verts in WORLD model space -> convert to group local space
        origin = self.origin if origin_shift is None else np.asarray(origin_shift, dtype=np.float64)
        v = np.asarray(verts, dtype=np.float64).reshape(-1,3) - origin
        n = np.asarray(norms, dtype=np.float64).reshape(-1,3)
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-8)
        t = np.asarray(tris, dtype=np.int64).reshape(-1,3)
        # fix winding so geometric cross matches supplied normals
        g = np.cross(v[t[:,1]] - v[t[:,0]], v[t[:,2]] - v[t[:,0]])
        navg = n[t].mean(axis=1)
        flip = (g * navg).sum(axis=1) < 0
        t[flip] = t[flip][:, [0,2,1]]
        key = (color, round(metallic,3), round(roughness,3))
        if key not in self.buckets:
            self.buckets[key] = [[], [], [], {'color':color,'metallic':metallic,'roughness':roughness}]
        bv, bn, bt, _ = self.buckets[key]
        base = len(bv)
        bv.extend(v.tolist())
        bn.extend(n.tolist())
        bt.extend((t + base).reshape(-1).tolist())

    def sphere(self, c, r, color, metallic=0.0, roughness=0.5, scale=(1,1,1), rot=None, seg=20, rings=12):
        verts, norms, tris = [], [], []
        for i in range(rings+1):
            th = math.pi*i/rings
            for j in range(seg):
                ph = 2*math.pi*j/seg
                nx, ny, nz = math.sin(th)*math.cos(ph), math.cos(th), math.sin(th)*math.sin(ph)
                verts.append((nx*r*scale[0], ny*r*scale[1], nz*r*scale[2]))
                norms.append((nx/max(scale[0],1e-4), ny/max(scale[1],1e-4), nz/max(scale[2],1e-4)))
        for i in range(rings):
            for j in range(seg):
                a=i*seg+j; b=i*seg+(j+1)%seg; cc=(i+1)*seg+j; d=(i+1)*seg+(j+1)%seg
                tris.append((a,cc,b)); tris.append((b,cc,d))
        verts = np.array(verts); norms = np.array(norms)
        if rot is not None:
            verts = verts @ rot.T; norms = norms @ rot.T
        self.add_tris(verts + np.array(c), norms, tris, color, metallic, roughness)

    def cylinder(self, c, r, h, color, metallic=0.0, roughness=0.5, seg=36, rtop=None, cap_top=True, cap_bot=True):
        if rtop is None: rtop = r
        verts, norms, tris = [], [], []
        for i in range(seg):
            a = 2*math.pi*i/seg
            ca, sa = math.cos(a), math.sin(a)
            slope = (r - rtop)/max(h, 1e-6)
            n = np.array([ca, slope, sa]); n /= np.linalg.norm(n)
            verts.append((ca*r, -h/2, sa*r)); norms.append(n.tolist())
            verts.append((ca*rtop, h/2, sa*rtop)); norms.append(n.tolist())
        for i in range(seg):
            a=2*i; b=2*((i+1)%seg); cc=2*i+1; d=2*((i+1)%seg)+1
            tris.append((a,b,cc)); tris.append((cc,b,d))
        if cap_top:
            tb = len(verts)
            verts.append((0, h/2, 0)); norms.append((0,1,0))
            for i in range(seg):
                a = 2*math.pi*i/seg
                verts.append((math.cos(a)*rtop, h/2, math.sin(a)*rtop)); norms.append((0,1,0))
            for i in range(seg):
                tris.append((tb, tb+1+i, tb+1+(i+1)%seg))
        if cap_bot:
            bb = len(verts)
            verts.append((0, -h/2, 0)); norms.append((0,-1,0))
            for i in range(seg):
                a = 2*math.pi*i/seg
                verts.append((math.cos(a)*r, -h/2, math.sin(a)*r)); norms.append((0,-1,0))
            for i in range(seg):
                tris.append((bb, bb+1+(i+1)%seg, bb+1+i))
        self.add_tris(np.array(verts)+np.array(c), np.array(norms), tris, color, metallic, roughness)

    def box(self, c, s, color, metallic=0.0, roughness=0.5, rot=None):
        faces = [
            ((0,0,1), [(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]),
            ((0,0,-1), [(1,-1,-1),(-1,-1,-1),(-1,1,-1),(1,1,-1)]),
            ((1,0,0), [(1,-1,1),(1,-1,-1),(1,1,-1),(1,1,1)]),
            ((-1,0,0), [(-1,-1,-1),(-1,-1,1),(-1,1,1),(-1,1,-1)]),
            ((0,1,0), [(-1,1,1),(1,1,1),(1,1,-1),(-1,1,-1)]),
            ((0,-1,0), [(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1)]),
        ]
        verts, norms, tris = [], [], []
        for n, f in faces:
            base = len(verts)
            for p in f:
                v = np.array(p)*np.array(s)/2.0
                nn = np.array(n, dtype=float)
                if rot is not None:
                    v = rot @ v; nn = rot @ nn
                verts.append(v + np.array(c)); norms.append(nn.tolist())
            tris.extend([(base,base+1,base+2),(base,base+2,base+3)])
        self.add_tris(np.array(verts), np.array(norms), tris, color, metallic, roughness)

    def torus(self, c, R, r, color, metallic=0.6, roughness=0.3, scale=(1,1,1), rot=None):
        verts, norms, tris = [], [], []
        su, sv = 32, 14
        for i in range(su):
            u = 2*math.pi*i/su
            for j in range(sv):
                v = 2*math.pi*j/sv
                x = (R + r*math.cos(v))*math.cos(u)
                y = (R + r*math.cos(v))*math.sin(u)
                z = r*math.sin(v)
                verts.append((x*scale[0], y*scale[1], z*scale[2]))
                norms.append((math.cos(v)*math.cos(u)/max(scale[0],1e-4), math.cos(v)*math.sin(u)/max(scale[1],1e-4), math.sin(v)/max(scale[2],1e-4)))
        for i in range(su):
            for j in range(sv):
                a=i*sv+j; b=((i+1)%su)*sv+j; cc=i*sv+(j+1)%sv; d=((i+1)%su)*sv+(j+1)%sv
                tris.append((a,b,cc)); tris.append((cc,b,d))
        verts = np.array(verts); norms = np.array(norms)
        if rot is not None:
            verts = verts @ rot.T; norms = norms @ rot.T
        self.add_tris(verts + np.array(c), norms, tris, color, metallic, roughness)

# ---------------- Quantized multi-node GLB writer (KHR_mesh_quantization) ----------------
def export_glb(root_groups, path):
    # root_groups: list of (group_or_(group_with_children), parent_transform_applied_already)
    # We flatten: each Group becomes a node. Groups with children or explicit pivot become a group node with child mesh node(s).
    binary = bytearray()
    accessors = []
    bufferViews = []
    materials = []
    mat_map = {}

    def pad4():
        while len(binary) % 4:
            binary.append(0)

    def add_accessor(arr, type_str, comp_type, target, normalized=False, minmax=False):
        pad4()
        offset = len(binary)
        raw = arr.tobytes()
        binary.extend(raw)
        pad4()
        bv = {'buffer': 0, 'byteOffset': offset, 'byteLength': len(raw), 'target': target}
        bufferViews.append(bv)
        acc = {
            'bufferView': len(bufferViews)-1,
            'byteOffset': 0,
            'componentType': comp_type,
            'count': int(arr.shape[0]),
            'type': type_str,
        }
        if normalized:
            acc['normalized'] = True
        if minmax:
            flat = arr.reshape(arr.shape[0], -1)
            acc['min'] = [float(x) for x in flat.min(axis=0)]
            acc['max'] = [float(x) for x in flat.max(axis=0)]
        accessors.append(acc)
        return len(accessors)-1

    def get_mat_index(color, metallic, roughness):
        key = (color, metallic, roughness)
        if key not in mat_map:
            materials.append({
                'name': color.lstrip('#'),
                'pbrMetallicRoughness': {
                    'baseColorFactor': hexcol(color) + [1.0],
                    'metallicFactor': float(metallic),
                    'roughnessFactor': float(roughness),
                },
            })
            mat_map[key] = len(materials)-1
        return mat_map[key]

    nodes = []
    root_node_indices = []

    def build_mesh_node(group, parent_origin):
        # Returns index of a group node at local position 0 containing mesh child nodes,
        # with positions relative to group.origin (so node transforms act around pivot!)
        go = group.origin
        child_indices = []
        for (color, metallic, roughness), (bv, bn, bt, mat) in group.buckets.items():
            if not bt:
                continue
            # bv are relative to group.origin (we subtracted group.origin in add_tris) -> check
            v = np.array(bv, dtype=np.float64)
            # If origin_shift wasn't used, bv is v_world - go. Good: local to group.origin.
            mn = v.min(axis=0)
            mx = v.max(axis=0)
            span = np.maximum(mx - mn, 1e-5)
            qpos = np.round((v - mn) / span * 65535.0).astype('<u2')
            n = np.array(bn, dtype=np.float64)
            n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-8)
            qnorm = np.clip(np.round(n * 127.0), -127, 127).astype(np.int8)

            acc_p = add_accessor(qpos, 'VEC3', 5123, 34962, normalized=False, minmax=True)
            acc_n = add_accessor(qnorm, 'VEC3', 5120, 34962, normalized=True, minmax=False)
            # indices uint16 if vertex count < 65535 else uint32
            vcount = v.shape[0]
            if vcount < 65535:
                qidx = np.array(bt, dtype='<u2')
                acc_i = add_accessor(qidx, 'SCALAR', 5123, 34963, minmax=True)
            else:
                qidx = np.array(bt, dtype='<u4')
                acc_i = add_accessor(qidx, 'SCALAR', 5125, 34963, minmax=True)

            prim = {
                'attributes': {'POSITION': acc_p, 'NORMAL': acc_n},
                'indices': acc_i,
                'material': get_mat_index(color, metallic, roughness),
            }
            mesh_idx = len(meshes)
            meshes.append({'name': f"{group.name}_{len(meshes)}", 'primitives': [prim]})
            # child node local transform: translation = mn + parent_local_offset (0 since bv already relative to go), scale = span/65535
            nodes.append({
                'name': f"{group.name}_part",
                'mesh': mesh_idx,
                'translation': [round(float(x), 6) for x in mn],
                'scale': [round(float(x), 9) for x in (span / 65535.0)],
            })
            child_indices.append(len(nodes)-1)

        grp_node = {'name': group.name}
        # node position in parent space: group.origin - parent_origin
        rel = go - np.asarray(parent_origin, dtype=np.float64)
        if np.linalg.norm(rel) > 1e-6:
            grp_node['translation'] = [round(float(x), 6) for x in rel]
        if child_indices:
            grp_node['children'] = child_indices
        nodes.append(grp_node)
        g_idx = len(nodes)-1
        for ch in group.children:
            sub_idx = build_mesh_node(ch, go)
            # attach child to this group's children
            if 'children' not in nodes[g_idx]:
                nodes[g_idx]['children'] = []
            nodes[g_idx]['children'].append(sub_idx)
        return g_idx

    meshes = []
    # IMPORTANT: group.buckets verts were stored as (v_world - go). In child mesh node,
    # its transform is translation=mn (relative to group node origin at go) and scale=span/65535.
    # So world position of vertex = go + mn + q*span = (go - parent_origin) + mn + q*span within parent. Exact!

    for g in root_groups:
        root_node_indices.append(build_mesh_node(g, (0,0,0)))

    scene_children = root_node_indices
    gltf = {
        'asset': {'version': '2.0', 'generator': 'Farida Atelier GLB (KHR_mesh_quantization)'},
        'extensionsUsed': ['KHR_mesh_quantization'],
        'scene': 0,
        'scenes': [{'nodes': scene_children}],
        'nodes': nodes,
        'meshes': meshes,
        'materials': materials,
        'accessors': accessors,
        'bufferViews': bufferViews,
        'buffers': [{'byteLength': len(binary)}],
    }
    js = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    while len(js) % 4:
        js += b' '
    total = 12 + 8 + len(js) + 8 + len(binary)
    with open(path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, total))
        f.write(struct.pack('<II', len(js), 0x4E4F534A))
        f.write(js)
        f.write(struct.pack('<II', len(binary), 0x004E4942))
        f.write(binary)
    print(f'GLB: {os.path.basename(path)} -> {total/1024:.1f} KB, nodes={len(nodes)}, materials={len(materials)}')

# ---------------- Perspective camera + software renderer for PNG cutouts ----------------
class Camera:
    def __init__(self, position, target, fov_deg=34.0):
        self.pos = np.array(position, dtype=np.float64)
        self.target = np.array(target, dtype=np.float64)
        self.fov = fov_deg
        f = self.target - self.pos
        self.forward = f / np.linalg.norm(f)
        r = np.cross(self.forward, np.array([0.0,1.0,0.0]))
        self.right = r / np.linalg.norm(r)
        self.up = np.cross(self.right, self.forward)
        self.t = math.tan(math.radians(fov_deg/2.0))

    def project_ndc(self, pts):
        pts = np.asarray(pts, dtype=np.float64).reshape(-1,3)
        rel = pts - self.pos
        xc = rel @ self.right
        yc = rel @ self.up
        zc = rel @ self.forward
        return xc / (zc * self.t), yc / (zc * self.t), zc

    def to_cam_dir(self, d):
        d = np.asarray(d, dtype=np.float64)
        return np.array([d @ self.right, d @ self.up, d @ self.forward])

def render_scene_png(draw_items, out_path, camera, size=800, bg_shadow=True):
    # draw_items: list of Group (positions are WORLD coords)
    S = 1600
    all_v, all_n, tris, tcols, tspec_w, ty = [], [], [], [], [], []
    off = 0
    flat_groups = []
    def collect(grp):
        flat_groups.append(grp)
        for ch in grp.children:
            collect(ch)
    for g in draw_items:
        collect(g)
    for g in flat_groups:
        origin = np.array(g.origin, dtype=np.float64)
        for (color, metallic, roughness), (bv, bn, bt, mat) in g.buckets.items():
            if not bt: continue
            # reconstruct world coords: bv relative to g.origin
            v_local = np.array(bv, dtype=np.float64)
            v = v_local + origin
            n = np.array(bn, dtype=np.float64)
            n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-8)
            all_v.append(v)
            all_n.append(n)
            ii = np.array(bt, dtype=np.int64).reshape(-1,3)
            tris.append(ii + off)
            bc = np.array(hexcol(color)) * 255.0
            for k in range(len(ii)):
                tcols.append(bc)
                tspec_w.append(1.25 - roughness)
                ty.append(float(v[ii[k],1].mean()))
            off += v.shape[0]
    V = np.concatenate(all_v, axis=0)
    N = np.concatenate(all_n, axis=0)
    T = np.concatenate(tris, axis=0)
    tcols = np.array(tcols); tspec_w = np.array(tspec_w); ty = np.array(ty)

    ndcx, ndcy, zc = camera.project_ndc(V)
    px = (ndcx + 1.0) * (S/2.0)
    py = (1.0 - ndcy) * (S/2.0)

    # lighting in camera space
    key_c = camera.to_cam_dir(np.array([-0.45, 0.85, 0.95])); key_c /= np.linalg.norm(key_c)
    fill_c = camera.to_cam_dir(np.array([0.85, 0.2, 0.55])); fill_c /= np.linalg.norm(fill_c)
    rim_c = camera.to_cam_dir(np.array([0.1, 0.6, -0.9])); rim_c /= np.linalg.norm(rim_c)
    H = key_c + np.array([0,0,1.0]); H /= np.linalg.norm(H)

    Nc = np.stack([N @ camera.right, N @ camera.up, N @ camera.forward], axis=1)
    Nc /= np.maximum(np.linalg.norm(Nc, axis=1, keepdims=True), 1e-8)
    # warm studio light + cool-rose bounce fill
    shade = 0.44 + 0.52*np.clip(Nc @ key_c, 0, 1) + 0.24*np.clip(Nc @ fill_c, 0, 1) + 0.12*np.clip(Nc @ rim_c, 0, 1)
    # gentle height AO
    ymin, ymax = V[:,1].min(), V[:,1].max()
    ao = 0.86 + 0.14 * np.clip((V[:,1]-ymin)/max(ymax-ymin, 0.5), 0, 1)
    spec = np.clip(Nc @ H, 0, 1)**30 * 0.28

    ts = (shade * ao)[T].mean(axis=1)
    tspec = spec[T].mean(axis=1) * tspec_w
    tcol = np.clip(tcols * ts[:,None] + np.array([[255, 244, 220]]) * tspec[:,None], 0, 255).astype(np.uint8)

    order = np.argsort(zc[T].mean(axis=1))[::-1]  # far to near
    # backface check via geometric face normal
    v0 = V[T[:,0]]; v1 = V[T[:,1]]; v2 = V[T[:,2]]
    gn = np.cross(v1 - v0, v2 - v0)
    centers = (v0 + v1 + v2) / 3.0
    view_vec = camera.pos - centers
    facing = (gn * view_vec).sum(axis=1)

    img = Image.new('RGBA', (S, S), (0,0,0,0))
    if bg_shadow:
        sh = Image.new('RGBA', (S, S), (0,0,0,0))
        sd = ImageDraw.Draw(sh)
        bx, by, _ = camera.project_ndc(np.array([[0.0, ymin + 0.02, 0.0]]))
        bsx = float((bx[0]+1)*S/2); bsy = float((1-by[0])*S/2)
        xs_span = np.percentile(px, 97) - np.percentile(px, 3)
        w_half = xs_span * 0.38
        sd.ellipse((bsx - w_half, bsy - 22, bsx + w_half, bsy + 26), fill=(125, 65, 85, 95))
        sh = sh.filter(ImageFilter.GaussianBlur(26))
        img = Image.alpha_composite(sh, img)

    draw = ImageDraw.Draw(img)
    for ti in order:
        if facing[ti] <= 0:
            continue
        a, b, c = T[ti]
        draw.polygon(
            [(float(px[a]), float(py[a])), (float(px[b]), float(py[b])), (float(px[c]), float(py[c]))],
            fill=(int(tcol[ti][0]), int(tcol[ti][1]), int(tcol[ti][2]), 255),
        )
    out = img.resize((size, size), Image.Resampling.LANCZOS)
    out.save(out_path)
    a = np.array(out)
    alpha = a[:,:,3]
    print(f'PNG: {os.path.basename(out_path)} bbox={out.getbbox()} meanRGB={a[alpha>200][:,:3].mean(axis=0).round(1).tolist()}')

# =========================================================================
# 1. BOÎTE CADEAU (Body + hinged Lid pivot at back edge y=1.6, z=-0.92)
# =========================================================================
def build_boite():
    pink = '#F0A8C0'; pink_deep = '#E28AA7'; cream = '#FFF8EE'; gold = '#E3C179'
    body = Group('Body', (0,0,0))
    # Base box y 0..1.6
    body.box((0, 0.8, 0), (1.8, 1.6, 1.8), pink, roughness=0.42)
    # Cream ribbons wrapping body
    body.box((0, 0.8, 0.905), (0.32, 1.6, 0.02), cream, roughness=0.5)
    body.box((0, 0.8, -0.905), (0.32, 1.6, 0.02), cream, roughness=0.5)
    body.box((0.905, 0.8, 0), (0.02, 1.6, 0.32), cream, roughness=0.5)
    body.box((-0.905, 0.8, 0), (0.02, 1.6, 0.32), cream, roughness=0.5)
    # Thin gold pinstripes on ribbon edges
    for off in (-0.17, 0.17):
        body.box((off, 0.8, 0.912), (0.018, 1.6, 0.01), gold, metallic=0.8, roughness=0.28)
        body.box((off, 0.8, -0.912), (0.018, 1.6, 0.01), gold, metallic=0.8, roughness=0.28)
        body.box((0.912, 0.8, off), (0.01, 1.6, 0.018), gold, metallic=0.8, roughness=0.28)
        body.box((-0.912, 0.8, off), (0.01, 1.6, 0.018), gold, metallic=0.8, roughness=0.28)
    # Gold foot band
    body.box((0, 0.04, 0), (1.83, 0.06, 1.83), gold, metallic=0.8, roughness=0.3)

    # Hinge pivot at (0, 1.6, -0.92)
    hinge = (0.0, 1.6, -0.92)
    H = np.array(hinge, dtype=np.float64)
    lid = Group('Lid', hinge)
    def lbox(c, size, color, metallic=0.0, roughness=0.5, rot=None):
        world = (np.array(c, dtype=np.float64) + H).tolist()
        lid.box(world, size, color, metallic=metallic, roughness=roughness, rot=rot)
    def ltorus(c, R, r, color, metallic=0.6, roughness=0.3, scale=(1,1,1), rot=None):
        world = (np.array(c, dtype=np.float64) + H).tolist()
        lid.torus(world, R, r, color, metallic=metallic, roughness=roughness, scale=scale, rot=rot)
    def lsphere(c, r, color, metallic=0.0, roughness=0.5, scale=(1,1,1)):
        world = (np.array(c, dtype=np.float64) + H).tolist()
        lid.sphere(world, r, color, metallic=metallic, roughness=roughness, scale=scale)

    # lid center local (0, 0.11, 0.92) -> world (0, 1.71, 0)
    lbox((0, 0.11, 0.92), (1.94, 0.22, 1.94), pink_deep, roughness=0.38)
    lbox((0, 0.224, 0.92), (0.34, 0.016, 1.96), cream, roughness=0.5)
    lbox((0, 0.224, 0.92), (1.96, 0.016, 0.34), cream, roughness=0.5)
    lbox((0, 0.11, 1.895), (0.34, 0.22, 0.02), cream, roughness=0.5)
    lbox((0, 0.11, -0.055), (0.34, 0.22, 0.02), cream, roughness=0.5)
    lbox((0.975, 0.11, 0.92), (0.02, 0.22, 0.34), cream, roughness=0.5)
    lbox((-0.975, 0.11, 0.92), (0.02, 0.22, 0.34), cream, roughness=0.5)
    lbox((0, 0.222, 1.885), (1.96, 0.012, 0.03), gold, metallic=0.8, roughness=0.28)
    lbox((0, 0.222, -0.045), (1.96, 0.012, 0.03), gold, metallic=0.8, roughness=0.28)
    lbox((0.965, 0.222, 0.92), (0.03, 0.012, 1.96), gold, metallic=0.8, roughness=0.28)
    lbox((-0.965, 0.222, 0.92), (0.03, 0.012, 1.96), gold, metallic=0.8, roughness=0.28)
    ltorus((-0.34, 0.40, 0.92), 0.25, 0.075, gold, metallic=0.65, roughness=0.28,
           scale=(1.2, 0.85, 1.0), rot=rot_y(math.pi/2 - 0.55) @ rot_z(0.25))
    ltorus((0.34, 0.40, 0.92), 0.25, 0.075, gold, metallic=0.65, roughness=0.28,
           scale=(1.2, 0.85, 1.0), rot=rot_y(-(math.pi/2 - 0.55)) @ rot_z(-0.25))
    lsphere((0, 0.34, 0.92), 0.13, gold, metallic=0.7, roughness=0.25, scale=(1, 0.85, 1))
    lbox((-0.28, 0.245, 1.30), (0.16, 0.02, 0.55), cream, roughness=0.45, rot=rot_y(-0.35))
    lbox((0.28, 0.245, 1.30), (0.16, 0.02, 0.55), cream, roughness=0.45, rot=rot_y(0.35))
    return body, lid

# =========================================================================
# 2. GÂTEAU À ÉTAGES (sans bougies dans le GLB : les 20 bougies sont interactives)
# =========================================================================
def build_gateau():
    cream = '#FFF9F1'; icing = '#FFFCF7'; blush = '#F6C2D1'; rose = '#F1ADC4'
    gold = '#E3C179'; berry = '#C94A6D'; leaf = '#9BBE8F'; butter = '#FFE3A8'
    g = Group('Gateau', (0,0,0))
    # Stand
    g.cylinder((0, -0.32, 0), 0.88, 0.09, gold, metallic=0.85, roughness=0.24)
    g.cylinder((0, -0.14, 0), 0.34, 0.3, gold, metallic=0.85, roughness=0.24)
    g.cylinder((0, 0.04, 0), 1.88, 0.11, gold, metallic=0.85, roughness=0.24)
    # Tier 1: y 0.10..0.98
    g.cylinder((0, 0.54, 0), 1.48, 0.88, blush, roughness=0.5)
    g.cylinder((0, 1.01, 0), 1.50, 0.10, icing, roughness=0.32)
    for i in range(32):
        a = 2*math.pi*i/32
        drop = 0.11 if i%2==0 else 0.17
        g.sphere((math.cos(a)*1.49, 0.97 - drop*0.45, math.sin(a)*1.49), 0.095, icing, roughness=0.32, scale=(0.85, 1.7, 0.85), seg=12, rings=8)
    # Gold pearls base
    for i in range(36):
        a = 2*math.pi*i/36
        g.sphere((math.cos(a)*1.47, 0.14, math.sin(a)*1.47), 0.042, gold, metallic=0.85, roughness=0.25, seg=10, rings=6)

    # Tier 2: y 1.10..2.00
    g.cylinder((0, 1.55, 0), 1.06, 0.90, cream, roughness=0.5)
    g.cylinder((0, 2.02, 0), 1.08, 0.10, blush, roughness=0.35)
    for i in range(24):
        a = 2*math.pi*i/24
        drop = 0.10 if i%2==0 else 0.15
        g.sphere((math.cos(a)*1.075, 1.98 - drop*0.45, math.sin(a)*1.075), 0.08, blush, roughness=0.35, scale=(0.85, 1.6, 0.85), seg=12, rings=8)

    # Tier 3: y 2.10..3.02 (top surface 3.10)
    g.cylinder((0, 2.56, 0), 0.68, 0.92, rose, roughness=0.5)
    g.cylinder((0, 3.06, 0), 0.70, 0.08, icing, roughness=0.32)
    for i in range(20):
        a = 2*math.pi*i/20
        g.sphere((math.cos(a)*0.695, 3.02, math.sin(a)*0.695), 0.06, icing, roughness=0.3, scale=(0.85, 1.5, 0.85), seg=10, rings=6)

    # Piped rosette helper (5 petals + pearl center + 2 tiny leaves)
    def rosette(cx, cy, cz, petal_col, center_col, size=0.11, facing_up=True, normal_dir=(1,0,0)):
        if facing_up:
            base_rot = np.eye(3)
            for p in range(5):
                pa = 2*math.pi*p/5
                px = cx + math.cos(pa)*size*0.62
                pz = cz + math.sin(pa)*size*0.62
                rot = rot_y(-pa) @ rot_z(0.0)
                # petal flattened dome
                g.sphere((px, cy, pz), size*0.62, petal_col, roughness=0.45, scale=(1.0, 0.62, 0.78), rot=rot, seg=12, rings=8)
            g.sphere((cx, cy + size*0.12, cz), size*0.34, center_col, roughness=0.35, metallic=0.3, seg=10, rings=8)
            # leaves
            g.sphere((cx + size*1.0, cy - 0.01, cz + size*0.5), size*0.55, leaf, roughness=0.55, scale=(0.5,0.2,1.2), rot=rot_y(0.8), seg=10, rings=6)
        else:
            # flower stuck on side of cake facing outward along (nx, nz)
            nx, nz = normal_dir
            pa0 = math.atan2(nx, nz)
            base_rot = rot_y(pa0) # maps local +Z to outward normal (nx, nz)
            for p in range(5):
                pa = 2*math.pi*p/5
                lx = math.cos(pa)*size*0.6
                ly = math.sin(pa)*size*0.6
                rot = base_rot @ rot_z(pa)
                pos = np.array([lx, ly, 0.0])
                world = np.array([cx,cy,cz]) + base_rot @ pos
                g.sphere(tuple(world), size*0.6, petal_col, roughness=0.45, scale=(1.0, 1.0, 0.55), rot=base_rot, seg=12, rings=8)
            g.sphere((cx + nx*size*0.15, cy, cz + nz*size*0.15), size*0.32, center_col, roughness=0.35, seg=10, rings=8)

    # Side flowers on tiers (artistic clusters)
    for i in range(8):
        a = 2*math.pi*i/8 + 0.2
        nx, nz = math.cos(a), math.sin(a)
        col = icing if i%2==0 else cream
        rosette(nx*1.49, 0.66, nz*1.49, col, gold if i%2==0 else butter, size=0.115, facing_up=False, normal_dir=(nx,nz))
        # small berry buddy
        g.sphere((math.cos(a+0.09)*1.50, 0.50, math.sin(a+0.09)*1.50), 0.06, berry, roughness=0.3, seg=10, rings=8)

    for i in range(6):
        a = 2*math.pi*i/6 + 0.5
        nx, nz = math.cos(a), math.sin(a)
        rosette(nx*1.07, 1.60, nz*1.07, blush, gold, size=0.105, facing_up=False, normal_dir=(nx,nz))

    # Ledge arrangements: ring 1 on tier1 ledge (y=1.07, r=1.24), ring 2 on tier2 ledge (y=2.09, r=0.88)
    for i in range(12):
        a = 2*math.pi*i/12
        x, z = math.cos(a)*1.25, math.sin(a)*1.25
        if i%3 == 0:
            rosette(x, 1.10, z, icing, gold, size=0.115, facing_up=True)
        else:
            g.sphere((x, 1.13, z), 0.075, berry if i%2 else blush, roughness=0.3, seg=12, rings=8)
            g.sphere((math.cos(a+0.12)*1.33, 1.11, math.sin(a+0.12)*1.33), 0.055, leaf, roughness=0.5, scale=(1,0.5,1.3), rot=rot_y(-a), seg=8, rings=6)

    for i in range(10):
        a = 2*math.pi*i/10 + 0.3
        x, z = math.cos(a)*0.88, math.sin(a)*0.88
        if i%2 == 0:
            rosette(x, 2.11, z, cream, butter, size=0.095, facing_up=True)
        else:
            g.sphere((x, 2.13, z), 0.065, berry, roughness=0.3, seg=10, rings=8)

    # Golden heart / ring topper at back edge (vertical ring in XY plane -> no rot_x!)
    g.torus((0, 3.42, -0.52), 0.17, 0.042, gold, metallic=0.85, roughness=0.2, scale=(1.1, 1.05, 1))
    g.sphere((0, 3.26, -0.52), 0.045, gold, metallic=0.85, roughness=0.2, seg=10, rings=8)
    return g

# Candles specification shared with JS:
# 18 slim candles (6 inner r=0.42, 12 outer r=0.58) + 2 numerals "2" & "0" = 20 candles
CANDLES_SPEC = []
for i in range(6):
    a = math.radians(30 + i*60)
    CANDLES_SPEC.append(('slim', math.cos(a)*0.42, math.sin(a)*0.42, 0.44, i%2))
for i in range(12):
    a = math.radians(15 + i*30)
    CANDLES_SPEC.append(('slim', math.cos(a)*0.58, math.sin(a)*0.58, 0.44, (i+1)%2))
CANDLES_SPEC.append(('num2', -0.25, 0.0, 0.76, 0))
CANDLES_SPEC.append(('num0', 0.25, 0.0, 0.76, 0))

def build_candle_meshes():
    """Returns a Group with static candle bodies (used only for rendering gateau.png)."""
    g = Group('CandlesPNG', (0,0,0))
    rose = '#EE8FA9'; cream = '#FFF8EE'; gold = '#E5C179'; wick = '#5A3B32'
    yb = 3.10
    for kind, x, z, h, variant in CANDLES_SPEC:
        if kind == 'slim':
            col = cream if variant==0 else rose
            g.cylinder((x, yb + h/2, z), 0.034, h, col, metallic=0.05, roughness=0.4, seg=14)
            # gold bands
            for by in (yb + h*0.28, yb + h*0.62):
                g.cylinder((x, by, z), 0.0355, 0.022, gold, metallic=0.8, roughness=0.28, seg=12)
            g.cylinder((x, yb + h + 0.018, z), 0.006, 0.036, wick, roughness=0.8, seg=6)
        elif kind == 'num2':
            # Approximate "2" with capsule segments along a stroke polyline (in XY plane at z)
            pts = []
            # top arc from left (-0.09, 0.62) over (0, 0.73) to right (0.09, 0.60) then down-left
            for k in range(12):
                t = k/11
                ang = math.pi*(1.0 - t*1.05) # pi -> ~-0.05*pi? let's param cleanly
            # explicit polyline in local (lx, ly) from bottom (yb) up:
            local2 = [(-0.10,0.54),(-0.07,0.66),(0.0,0.71),(0.08,0.68),(0.11,0.58),(0.06,0.46),(-0.11,0.06),(-0.11,0.02),(0.12,0.02)]
            # tube along local2
            for k in range(len(local2)-1):
                x0,y0 = local2[k]; x1,y1 = local2[k+1]
                seglen = math.hypot(x1-x0, y1-y0)
                ang = math.atan2(x1-x0, y1-y0) # angle from +Y
                cxm, cym = x + (x0+x1)/2, yb + (y0+y1)/2
                # cylinder rotated around Z by -ang
                rmat = rot_z(-ang)
                verts, norms, tris = [], [], []
                seg=12
                for j in range(seg):
                    aa = 2*math.pi*j/seg
                    n = np.array([math.cos(aa), 0, math.sin(aa)])
                    for yy in (-seglen/2, seglen/2):
                        p = rmat @ np.array([n[0]*0.042, yy, n[2]*0.042]) + np.array([cxm, cym, z])
                        nn = rmat @ n
                        verts.append(tuple(p)); norms.append(tuple(nn))
                for j in range(seg):
                    a0=2*j; b0=2*((j+1)%seg); c0=2*j+1; d0=2*((j+1)%seg)+1
                    tris.extend([(a0,b0,c0),(c0,b0,d0)])
                g.add_tris(np.array(verts), np.array(norms), tris, gold, metallic=0.85, roughness=0.25)
                g.sphere((x+x1, yb+y1, z), 0.042, gold, metallic=0.85, roughness=0.25, seg=10, rings=6)
            g.cylinder((x, yb + 0.745, z), 0.006, 0.035, wick, roughness=0.8, seg=6)
        elif kind == 'num0':
            # Ring torus vertical in XY plane, scaled taller
            g.torus((x, yb + 0.36, z), 0.10, 0.042, gold, metallic=0.85, roughness=0.25, scale=(0.88, 2.55, 1.0))
            g.cylinder((x, yb + 0.735, z), 0.006, 0.035, wick, roughness=0.8, seg=6)
    return g

# =========================================================================
# 3 & 4. BOUQUETS : ROSES et PIVOINES (chaque fleur = nœud enfant animable)
# =========================================================================
def make_rosette_head(name, center, palette, kind='rose', scale_f=1.0, tilt_rot=None):
    """Creates a Group at flower center whose petals are local to center (bloom scaling scales around flower heart)."""
    g = Group(name, center)
    cx, cy, cz = 0.0, 0.0, 0.0  # local
    # build in world-offset local coords directly via helper that doesn't subtract group.origin twice:
    # Easiest: create with origin=(0,0,0), then set g.origin = center and shift all bucket verts by -center!
    pass

def flower_group(name, center, palette, kind='rose', size=1.0, open_tilt=0.0):
    g = Group(name, (0,0,0))
    if kind == 'rose':
        # Outer cupped petals -> inner tight swirl
        layers = [
            (5, 0.105, 0.115, 0.55, 1.0),   # count, ring_r, petal_r, tilt_out, y_off
            (6, 0.075, 0.100, 0.38, 1.08),
            (6, 0.048, 0.082, 0.20, 1.14),
            (5, 0.024, 0.060, 0.08, 1.18),
        ]
        for li, (cnt, rr, pr, tilt, yf) in enumerate(layers):
            for p in range(cnt):
                pa = 2*math.pi*p/cnt + li*0.65
                px = math.cos(pa)*rr*size
                pz = math.sin(pa)*rr*size
                py = (yf - 1.0)*0.16*size
                # Petal faces outward from flower axis: rotate local petal so its broad side faces radially
                rot = rot_y(-pa + math.pi/2) @ rot_z(-tilt)
                col = palette[(li + p) % len(palette)]
                # sphere flattened in local X (radial thickness) and wide in Z (petal width)
                g.sphere((px, py, pz), pr*size, col, roughness=0.5,
                         scale=(0.36, 1.05, 0.95), rot=rot_y(-pa) @ rot_z(tilt), seg=12, rings=8)
        # center bud heart
        g.sphere((0, 0.03*size, 0), 0.048*size, palette[0], roughness=0.45, scale=(0.9, 1.25, 0.9), seg=12, rings=8)
    else:
        # Pivoine: lush full domed bloom, many ruffled petals + golden heart
        layers = [
            (7, 0.12, 0.11, 0.85),
            (8, 0.095, 0.105, 0.62),
            (8, 0.065, 0.095, 0.40),
            (7, 0.038, 0.078, 0.22),
            (5, 0.016, 0.055, 0.08),
        ]
        for li, (cnt, rr, pr, tilt) in enumerate(layers):
            for p in range(cnt):
                pa = 2*math.pi*p/cnt + li*0.5
                px = math.cos(pa)*rr*size
                pz = math.sin(pa)*rr*size
                py = (0.06 - li*0.012)*size
                col = palette[(li*2 + p) % len(palette)]
                g.sphere((px, py, pz), pr*size, col, roughness=0.55,
                         scale=(0.55, 0.42, 1.05), rot=rot_y(-pa) @ rot_z(tilt), seg=10, rings=8)
        g.sphere((0, 0.065*size, 0), 0.032*size, '#F2C76E', roughness=0.45, metallic=0.2, seg=10, rings=6)
    # bv are already local around (0,0,0): set group origin to flower center so node translation places them.
    g.origin = np.array(center, dtype=np.float64)
    return g

def build_bouquet(name, flower_centers_and_cols, palette, kind, wrap_col, tissue_col, size_range=(0.95, 1.2)):
    root = Group(name, (0,0,0))
    # Stems / wrapper cone: from y=-0.85 to y=0.95
    root.cylinder((0, 0.05, 0), 0.20, 1.8, wrap_col, roughness=0.6, seg=36, rtop=0.80, cap_top=False)
    # tissue inner collar slightly higher & wider
    root.cylinder((0, 0.36, 0), 0.46, 1.36, tissue_col, roughness=0.62, seg=36, rtop=0.86, cap_top=False)
    # gold satin band + bow at neck y=0.22
    root.cylinder((0, 0.24, 0), 0.35, 0.13, '#E5C179', metallic=0.75, roughness=0.3, seg=32, rtop=0.38)
    root.torus((-0.18, 0.25, 0.33), 0.09, 0.028, '#E5C179', metallic=0.75, roughness=0.28, scale=(1.2,0.8,1), rot=rot_y(0.4))
    root.torus((0.18, 0.25, 0.33), 0.09, 0.028, '#E5C179', metallic=0.75, roughness=0.28, scale=(1.2,0.8,1), rot=rot_y(-0.4))

    # green leaves around bouquet rim
    greens = '#5F8459'; greens2 = '#789B6E'
    for i in range(14):
        a = 2*math.pi*i/14
        r = 0.62 + (i%2)*0.12
        x, z = math.cos(a)*r, math.sin(a)*r
        y = 0.98 + (i%3)*0.06
        rot = rot_y(-a) @ rot_z(0.55)
        root.sphere((x, y, z), 0.17, greens if i%2 else greens2, roughness=0.58,
                    scale=(0.45, 0.14, 1.25), rot=rot, seg=12, rings=8)

    # individual flower nodes
    flower_groups = []
    for idx, (fx, fy, fz, sz, ci) in enumerate(flower_centers_and_cols):
        fg = flower_group(f'Flower_{idx}', (fx, fy, fz), palette[ci % len(palette)], kind=kind, size=sz)
        flower_groups.append(fg)

    # Small filler buds + gypsophile pearls around top to fill gaps
    for i in range(16):
        a = i*2.39996
        r = 0.55 + 0.16*(i%3)
        x, z = math.cos(a)*r, math.sin(a)*r
        y = 1.12 + 0.05*(i%4)
        root.sphere((x, y, z), 0.048, '#FFFDF8', roughness=0.45, seg=10, rings=8)
        root.sphere((x*1.05, y-0.06, z*1.05), 0.065, greens2, roughness=0.55, scale=(0.9,0.7,0.9), seg=8, rings=6)

    # Wrap flowers in a group at origin (so flower positions stay exact relative to root)
    heads = Group('Heads', (0,0,0))
    heads.children = flower_groups
    root.children.append(heads)
    return root

# Dome arrangement helper: center + ring1 + ring2 positions (x, y, z, size_factor, color_idx)
def dome_positions(n_center, n_r1, n_r2, r1, r2, y_c, y_r1, y_r2, s0, s1, s2, seed=0):
    out = []
    for i in range(n_center):
        off = (i - (n_center-1)/2)*0.24 if n_center>1 else 0
        out.append((off, y_c + (0.05 if i==0 else 0), 0.0, s0, i))
    for i in range(n_r1):
        a = 2*math.pi*i/n_r1 + 0.2 + seed
        out.append((math.cos(a)*r1, y_r1 + (i%2)*0.04, math.sin(a)*r1, s1, i+1))
    for i in range(n_r2):
        a = 2*math.pi*i/n_r2 + 0.45 + seed
        out.append((math.cos(a)*r2, y_r2 + (i%2)*0.04, math.sin(a)*r2, s2, i+2))
    return out

# --- Build and export everything ---
boite_body, boite_lid = build_boite()
boite_root = Group('BoiteCadeau', (0,0,0))
boite_root.children = [boite_body, boite_lid]
# Also export standalone body/lid via boite_root hierarchy -> R3F finds node named 'Lid' & 'Body'
export_glb([boite_root], f'{ROOT}/public/models/boite-cadeau.glb')

# Render boite PNG with exact Three camera (pos [0,2.5,6.0], target [0,1.05,0], fov 34)
cam_boite = Camera((0.0, 2.6, 6.4), (0.0, 1.15, 0.0), 34.0)
render_scene_png([boite_body, boite_lid], f'{ROOT}/public/cutouts/boite-cadeau.png', cam_boite, size=800)

gateau = build_gateau()
export_glb([gateau], f'{ROOT}/public/models/gateau.glb')
candles_png = build_candle_meshes()
# Caméra 4:5 partagée avec CAKE_CAMERA (src/utils/cakeCandles.js) :
# rendu carré supersamplé puis recadrage central 4:5 -> perspective identique à Three.js (fov vertical).
cam_gateau = Camera((0.0, 8.5, 10.5), (0.0, 1.45, 0.0), 30.0)
_gateau_sq = f'{ROOT}/public/cutouts/.gateau_sq_tmp.png'
render_scene_png([gateau, candles_png], _gateau_sq, cam_gateau, size=1600, bg_shadow=True)
_gimg = Image.open(_gateau_sq)
_gw = int(round(_gimg.size[0] * 0.8))
_gx = (_gimg.size[0] - _gw) // 2
_gout = _gimg.crop((_gx, 0, _gx + _gw, _gimg.size[1])).resize((800, 1000), Image.Resampling.LANCZOS)
_gout.save(f'{ROOT}/public/cutouts/gateau.png')
os.remove(_gateau_sq)
print('PNG: gateau.png size=%s bbox=%s' % (_gout.size, _gout.getbbox()))

# Roses bouquet
rose_pal = [
    ['#D94F7A', '#EB78A0', '#F7B8CC', '#E6668F'],
    ['#E86C94', '#F394B3', '#FCD3DF', '#F07EA3'],
    ['#F096B4', '#F9C6D6', '#FFE3EB', '#EE85A8'],
]
rose_pts = dome_positions(1, 6, 10, 0.27, 0.51, 1.66, 1.48, 1.28, 1.42, 1.34, 1.22, seed=0.1)
roses = build_bouquet('Roses', rose_pts, rose_pal, 'rose', '#FFF7EF', '#FBE0E8', )
export_glb([roses], f'{ROOT}/public/models/roses.glb')
render_scene_png([roses], f'{ROOT}/public/cutouts/roses.png', Camera((0, 2.3, 5.4), (0, 0.5, 0), 34.0), size=800)

# Pivoines bouquet
piv_pal = [
    ['#F3A2BA', '#F8C2D2', '#FDE4EC'],
    ['#F7C4D3', '#FCE0E9', '#FFF3F6'],
    ['#EFA0B9', '#F8C8D7', '#FFF0F5'],
]
piv_pts = dome_positions(1, 5, 9, 0.30, 0.55, 1.70, 1.50, 1.30, 1.42, 1.34, 1.24, seed=0.4)
pivoines = build_bouquet('Pivoines', piv_pts, piv_pal, 'pivoine', '#FBE6ED', '#FFF8F0')
export_glb([pivoines], f'{ROOT}/public/models/pivoines.glb')
render_scene_png([pivoines], f'{ROOT}/public/cutouts/pivoines.png', Camera((0, 2.3, 5.4), (0, 0.5, 0), 34.0), size=800)

# Petites fleurs détourées pour ornements de chapitres : rose et pivoine sur tige avec feuilles
def single_stemmed_flower(palette, kind, name):
    root = Group(name, (0,0,0))
    # stem slightly curved (stacked small cylinders)
    for k in range(8):
        y = -1.0 + k*0.15
        root.sphere((0.02*math.sin(k*0.4), y, 0), 0.026, '#5F8459', roughness=0.6, scale=(0.85, 3.0, 0.85), seg=8, rings=6)
    # two leaves
    root.sphere((0.12, -0.48, 0.03), 0.10, '#6E9368', roughness=0.58, scale=(1.3, 0.18, 0.5), rot=rot_z(-0.35), seg=10, rings=8)
    root.sphere((-0.11, -0.18, -0.02), 0.09, '#5F8459', roughness=0.58, scale=(1.3, 0.18, 0.5), rot=rot_z(0.4), seg=10, rings=8)
    head = flower_group('Head', (0.0, 0.28, 0.0), palette, kind=kind, size=2.0)
    root.children.append(head)
    return root

rose_single = single_stemmed_flower(rose_pal[1], 'rose', 'RoseSingle')
render_scene_png([rose_single], f'{ROOT}/public/cutouts/rose-rose.png', Camera((0.0, 0.65, 4.2), (0.0, -0.12, 0.0), 34.0), size=600, bg_shadow=False)
piv_single = single_stemmed_flower(piv_pal[0], 'pivoine', 'PivoineSingle')
render_scene_png([piv_single], f'{ROOT}/public/cutouts/pivoine.png', Camera((0.0, 0.65, 4.2), (0.0, -0.12, 0.0), 34.0), size=600, bg_shadow=False)


# Variantes pêche et blanche ivoire pour les chapitres III et IV
peche_pal = ['#F8D4C2', '#F3B59D', '#E8957B']
blanche_pal = ['#FFFDF7', '#F7EAD8', '#EBD5B8']
rose_peche = single_stemmed_flower(peche_pal, 'rose', 'RosePeche')
render_scene_png([rose_peche], f'{ROOT}/public/cutouts/rose-peche.png', Camera((0.0, 0.65, 4.2), (0.0, -0.12, 0.0), 34.0), size=600, bg_shadow=False)
rose_blanche = single_stemmed_flower(blanche_pal, 'rose', 'RoseBlanche')
render_scene_png([rose_blanche], f'{ROOT}/public/cutouts/rose-blanche.png', Camera((0.0, 0.65, 4.2), (0.0, -0.12, 0.0), 34.0), size=600, bg_shadow=False)
