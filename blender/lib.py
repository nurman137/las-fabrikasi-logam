"""Helper bersama untuk skrip pembuat model Blender.

Semua model dibuat secara prosedural (tanpa file .blend) supaya bisa dibuat
ulang kapan saja:

    blender -b -P blender/build_all.py          # dengan Blender terpasang
    python blender/build_all.py                 # dengan modul `bpy` (pip install bpy)

Satuan: meter. Sumbu Blender Z-atas; ekspor glTF otomatis mengubah ke Y-atas.
"""
import math
import os

import bpy  # noqa: F401  (harus sebelum bmesh saat memakai modul bpy)
import bmesh
from mathutils import Matrix, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "models")


# ---------------------------------------------------------------- scene ----
def reset():
    _MATS.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.curves, bpy.data.actions):
        for item in list(coll):
            coll.remove(item)


def link(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def empty(name, loc=(0, 0, 0), parent=None, size=0.02):
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = size
    e.location = loc
    return link(e, parent)


# ------------------------------------------------------------ materials ----
_MATS = {}


def mat(name, color, metallic=0.0, roughness=0.5, emission=None, strength=0.0,
        coat=0.0, alpha=1.0):
    if name in _MATS and _MATS[name].name in bpy.data.materials:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1.0)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = roughness
    if coat:
        p.inputs["Coat Weight"].default_value = coat
        p.inputs["Coat Roughness"].default_value = 0.08
    if emission:
        p.inputs["Emission Color"].default_value = (*emission, 1.0)
        p.inputs["Emission Strength"].default_value = strength
    if alpha < 1.0:
        p.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    _MATS[name] = m
    return m


def hexc(h):
    """'#rrggbb' -> warna linear (glTF menyimpan baseColor linear)."""
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb)


# ---------------------------------------------------------- primitives ----
def _new_obj(name, bm, material=None, parent=None, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    link(obj, parent)
    if material:
        obj.data.materials.append(material)
    if smooth:
        shade_smooth(obj)
    return obj


def shade_smooth(obj, angle=35):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    # auto smooth berbasis sudut: tandai edge tajam
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    lim = math.radians(angle)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0) > lim:
            e.smooth = False
    bm.to_mesh(obj.data)
    bm.free()


def box(name, size, loc=(0, 0, 0), material=None, parent=None, bevel=0.0, segs=3, rot=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    obj = _new_obj(name, bm, material, parent)
    if bevel > 0:
        add_bevel(obj, bevel, segs)
        apply_mods(obj)
        shade_smooth(obj, 40)
    obj.location = loc
    if rot:
        obj.rotation_euler = rot
    return obj


def cyl(name, r, depth, loc=(0, 0, 0), rot=None, material=None, parent=None, verts=32,
        bevel=0.0, segs=2, r2=None, smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r,
                          radius2=r if r2 is None else r2, depth=depth)
    obj = _new_obj(name, bm, material, parent)
    if bevel > 0:
        add_bevel(obj, bevel, segs)
        apply_mods(obj)
    if smooth:
        shade_smooth(obj, 40)
    obj.location = loc
    if rot:
        obj.rotation_euler = rot
    return obj


def sphere(name, r, loc=(0, 0, 0), scale=(1, 1, 1), material=None, parent=None, seg=24, rings=12):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    obj = _new_obj(name, bm, material, parent, smooth=True)
    obj.location = loc
    obj.scale = scale
    return obj


def torus(name, R, r, loc=(0, 0, 0), rot=None, material=None, parent=None, seg=32, sseg=12):
    bm = bmesh.new()
    verts = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        ring = []
        for j in range(sseg):
            b = 2 * math.pi * j / sseg
            x = (R + r * math.cos(b)) * math.cos(a)
            y = (R + r * math.cos(b)) * math.sin(a)
            z = r * math.sin(b)
            ring.append(bm.verts.new((x, y, z)))
        verts.append(ring)
    for i in range(seg):
        for j in range(sseg):
            a = verts[i][j]
            b = verts[(i + 1) % seg][j]
            c = verts[(i + 1) % seg][(j + 1) % sseg]
            d = verts[i][(j + 1) % sseg]
            bm.faces.new((a, b, c, d))
    obj = _new_obj(name, bm, material, parent, smooth=True)
    obj.location = loc
    if rot:
        obj.rotation_euler = rot
    return obj


def extrude_profile(name, pts2d, depth, material=None, parent=None, axis="Y", bevel=0.0):
    """Ekstrusi poligon 2D (x, z) sepanjang sumbu Y (simetris di 0)."""
    bm = bmesh.new()
    front = [bm.verts.new((x, -depth / 2, z)) for x, z in pts2d]
    back = [bm.verts.new((x, depth / 2, z)) for x, z in pts2d]
    n = len(pts2d)
    bm.faces.new(front[::-1])
    bm.faces.new(back)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front[i], front[j], back[j], back[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _new_obj(name, bm, material, parent)
    if bevel > 0:
        add_bevel(obj, bevel, 2)
        apply_mods(obj)
    shade_smooth(obj, 30)
    return obj


def tube_along(name, pts, radius, material=None, parent=None, sides=16, cap=True):
    """Pipa/kabel mengikuti daftar titik (sudah halus)."""
    bm = bmesh.new()
    pts = [Vector(p) for p in pts]
    rings = []
    prev_n = None
    for i, p in enumerate(pts):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == len(pts) - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t = (pts[i + 1] - pts[i - 1]).normalized()
        if prev_n is None:
            ref = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
            n = t.cross(ref).normalized()
        else:
            n = (prev_n - t * prev_n.dot(t)).normalized()
        prev_n = n
        b = t.cross(n).normalized()
        ring = []
        for s in range(sides):
            a = 2 * math.pi * s / sides
            ring.append(bm.verts.new(p + (n * math.cos(a) + b * math.sin(a)) * radius))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for s in range(sides):
            s2 = (s + 1) % sides
            bm.faces.new((rings[i][s], rings[i + 1][s], rings[i + 1][s2], rings[i][s2]))
    if cap:
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _new_obj(name, bm, material, parent, smooth=True)


def bezier_pts(ctrl, n=48):
    """Kurva Catmull-Rom melalui titik kontrol -> titik halus."""
    P = [Vector(c) for c in ctrl]
    P = [P[0]] + P + [P[-1]]
    out = []
    segs = len(P) - 3
    for i in range(segs):
        p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
        steps = max(2, n // segs)
        for k in range(steps):
            t = k / steps
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-2])
    return out


def helix(name, r, wire, length, turns, material=None, parent=None):
    pts = []
    n = int(turns * 24)
    for i in range(n + 1):
        a = 2 * math.pi * turns * i / n
        pts.append((r * math.cos(a), r * math.sin(a), length * i / n))
    return tube_along(name, pts, wire, material, parent, sides=8)


def text_mesh(name, body, size, loc=(0, 0, 0), rot=(0, 0, 0), material=None, parent=None,
              extrude=0.0004, align="CENTER"):
    cu = bpy.data.curves.new(name + "_txt", type="FONT")
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.align_x = align
    cu.align_y = "CENTER"
    tmp = bpy.data.objects.new(name + "_tmp", cu)
    link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    obj = bpy.data.objects.new(name, me)
    link(obj, parent)
    if material:
        obj.data.materials.clear()
        obj.data.materials.append(material)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


# ------------------------------------------------------------ modifiers ----
def add_bevel(obj, width, segs=3):
    m = obj.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = segs
    m.limit_method = "ANGLE"
    m.harden_normals = False
    return m


def boolean(obj, cutter, op="DIFFERENCE"):
    m = obj.modifiers.new("Bool", "BOOLEAN")
    m.object = cutter
    m.operation = op
    m.solver = "EXACT"
    apply_mods(obj)
    bpy.data.objects.remove(cutter)


def apply_mods(obj):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    old = obj.data
    obj.modifiers.clear()
    obj.data = me
    if old.users == 0:
        bpy.data.meshes.remove(old)


def join(name, objs, parent=None):
    """Gabungkan beberapa mesh (transformasi dipanggang) menjadi satu objek."""
    bm = bmesh.new()
    mats = []
    for o in objs:
        me = o.data.copy()
        me.transform(o.matrix_basis)
        offset = len(mats)
        for m in o.data.materials:
            mats.append(m)
        tmp = bmesh.new()
        tmp.from_mesh(me)
        for f in tmp.faces:
            f.material_index += offset
        me2 = bpy.data.meshes.new("_tmp")
        tmp.to_mesh(me2)
        tmp.free()
        bm.from_mesh(me2)
        bpy.data.meshes.remove(me2)
        bpy.data.meshes.remove(me)
    for o in objs:
        bpy.data.objects.remove(o)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    # material unik
    uniq = []
    remap = {}
    for i, m in enumerate(mats):
        if m not in uniq:
            uniq.append(m)
        remap[i] = uniq.index(m)
    for p in me.polygons:
        p.material_index = remap.get(p.material_index, 0)
    for m in uniq:
        me.materials.append(m)
    obj = bpy.data.objects.new(name, me)
    return link(obj, parent)


def sweep_profile(name, profile_uv, p0, p1, U, V, material=None, parent=None, smooth_angle=30):
    """Ekstrusi profil 2D (u, v) dari titik p0 ke p1. U & V = sumbu profil (vektor dunia)."""
    p0, p1, U, V = Vector(p0), Vector(p1), Vector(U), Vector(V)
    bm = bmesh.new()
    a = [bm.verts.new(p0 + U * u + V * v) for u, v in profile_uv]
    b = [bm.verts.new(p1 + U * u + V * v) for u, v in profile_uv]
    n = len(profile_uv)
    bm.faces.new(a[::-1])
    bm.faces.new(b)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _new_obj(name, bm, material, parent)
    shade_smooth(obj, smooth_angle)
    return obj


def fillet_profile(leg, bulge=0.12, n=10):
    """Profil las sudut: sudut di (0,0), kaki sepanjang +u dan +v, muka sedikit cembung."""
    pts = [(0.0, 0.0)]
    for i in range(n + 1):
        s = i / n
        b = bulge * leg * math.sin(math.pi * s) * 0.707
        pts.append((leg * (1 - s) + b, leg * s + b))
    return pts


# ---------------------------------------------------------- weld bead ----
def bead(name, p0, p1, width, height, material, parent=None, ripple=0.55, up=(0, 0, 1),
         seg=18, rings=10, embed=0.35):
    """Manik las: deretan elipsoid pipih yang saling tumpang (riak las)."""
    p0, p1, up = Vector(p0), Vector(p1), Vector(up).normalized()
    d = p1 - p0
    L = d.length
    t = d.normalized()
    side = t.cross(up).normalized()
    up = side.cross(t).normalized()
    step = width * ripple * 0.5
    n = max(2, int(L / step))
    bm = bmesh.new()
    for i in range(n + 1):
        f = i / n
        p = p0 + d * f
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=rings, radius=1.0)
        # skala: panjang riak, lebar, tinggi (sedikit variasi)
        var = 1.0 + 0.05 * math.sin(i * 2.3)
        rot = Matrix((t, side, up)).transposed().to_4x4()
        sc = Matrix.Diagonal((step * 1.6, width / 2 * var, height * var, 1))
        tr = Matrix.Translation(p - up * height * embed)
        bmesh.ops.transform(tmp, matrix=tr @ rot @ sc, verts=tmp.verts)
        me = bpy.data.meshes.new("_b")
        tmp.to_mesh(me)
        tmp.free()
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    obj = _new_obj(name, bm, material, parent, smooth=True)
    return obj


# --------------------------------------------------------------- export ----
def lathe(name, profile, material=None, parent=None, seg=40, axis="X"):
    """Putar profil [(posisi_sumbu, radius), ...] mengelilingi sumbu X."""
    bm = bmesh.new()
    rings = []
    for x, r in profile:
        ring = []
        for s in range(seg):
            a = 2 * math.pi * s / seg
            if r <= 1e-6:
                ring.append(None)
            else:
                ring.append(bm.verts.new((x, r * math.cos(a), r * math.sin(a))))
        rings.append(ring)
    for i in range(len(rings) - 1):
        A, B = rings[i], rings[i + 1]
        for s in range(seg):
            s2 = (s + 1) % seg
            if A[0] is None:
                c = bm.verts.new((profile[i][0], 0, 0)) if s == 0 else c
                bm.faces.new((c, B[s], B[s2]))
            elif B[0] is None:
                c = bm.verts.new((profile[i + 1][0], 0, 0)) if s == 0 else c
                bm.faces.new((A[s], c, A[s2]))
            else:
                bm.faces.new((A[s], B[s], B[s2], A[s2]))
    if rings[0][0] is not None:
        bm.faces.new(rings[0][::-1])
    if rings[-1][0] is not None:
        bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _new_obj(name, bm, material, parent)
    shade_smooth(obj, 50)
    return obj


def export(filename, animations=False):
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    kw = dict(filepath=path, export_format="GLB", export_apply=True, export_yup=True,
              export_extras=False, export_cameras=False, export_lights=False,
              export_animations=animations)
    if animations:
        kw.update(export_animation_mode="SCENE", export_anim_slide_to_zero=True)
    bpy.ops.export_scene.gltf(**kw)
    print("  ->", os.path.relpath(path, ROOT), f"{os.path.getsize(path) / 1024:.0f} KB")
    return path


def key_loc_rot(obj, frame, loc=None, rot=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert("location", frame=frame)
    if rot is not None:
        obj.rotation_euler = rot
        obj.keyframe_insert("rotation_euler", frame=frame)


def to_yup(v):
    """Konversi koordinat Blender (Z-atas) ke glTF (Y-atas)."""
    return [round(v[0], 5), round(v[2], 5), round(-v[1], 5)]
