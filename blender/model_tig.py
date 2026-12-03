"""Peralatan GTAW (TIG).

tig_torch.glb : torch TIG berpendingin udara dengan animasi "Bongkar" di sepanjang sumbu tungsten.
                Bagian: BadanTorch, BackCap, Collet, ColletBody, Cup, Tungsten, ORing, Katup
tungsten.glb  : 6 batang tungsten berkode warna (AWS A5.12 / ISO 6848) dengan bentuk ujung berbeda.
                Node: W_EWP, W_EWCe2, W_EWLa15, W_EWLa2, W_EWTh2, W_EWZr1 (+ HS_*)

Origin torch = ujung bawah collet body; sumbu tungsten = Z (ujung tungsten ke -Z).
"""
import math

import bpy
from mathutils import Vector

from lib import (bezier_pts, box, cyl, empty, export, hexc, join, key_loc_rot, lathe, mat, reset, torus,
                 tube_along)
from palette import M

PI = math.pi


def zlathe(name, prof, material, seg=36):
    """lathe() berputar di sumbu X; putar hasilnya ke sumbu Z. prof = [(z, r)]."""
    o = lathe(name, prof, material, seg=seg)
    o.rotation_euler = (0, -PI / 2, 0)
    return o


def build_torch():
    reset()
    m = M()
    ceramic = mat("Keramik", hexc("#f0b9a8"), roughness=0.75)
    tung = mat("Tungsten", hexc("#9aa3ad"), metallic=1.0, roughness=0.35)
    red = mat("PitaMerah", hexc("#dc2626"), roughness=0.5)
    oring = mat("ORing", hexc("#111111"), roughness=0.7)
    root = empty("TorchTIG", size=0.02)

    # badan torch: kepala silinder + leher + gagang miring
    head = cyl("hd", 0.013, 0.034, loc=(0, 0, 0.017), material=m["plastic"], verts=32, bevel=0.003)
    neck_pts = bezier_pts([(0, 0, 0.017), (0.02, 0, 0.022), (0.05, 0, 0.04), (0.075, 0, 0.065)], n=16)
    neck = tube_along("nk", neck_pts, 0.0085, m["plastic"], sides=18)
    prof = [(0.0, 0.0), (0.0, 0.011), (0.02, 0.013), (0.1, 0.014), (0.13, 0.012), (0.14, 0.008), (0.14, 0.0)]
    hdl = lathe("hl", prof, m["rubber"], seg=28)
    d = (Vector(neck_pts[-1]) - Vector(neck_pts[-2])).normalized()
    hdl.rotation_mode = "QUATERNION"
    hdl.rotation_quaternion = Vector((1, 0, 0)).rotation_difference(d)
    hdl.location = neck_pts[-1]
    ribs = []
    for i in range(6):
        t = torus(f"rb{i}", 0.0142, 0.0012, material=m["plastic"], seg=28, sseg=6)
        t.rotation_mode = "QUATERNION"
        t.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
        t.location = Vector(neck_pts[-1]) + d * (0.03 + i * 0.012)
        ribs.append(t)
    hose_start = Vector(neck_pts[-1]) + d * 0.14
    hose = tube_along("hs", bezier_pts([hose_start, hose_start + d * 0.06, hose_start + d * 0.1 + Vector((0, 0, -0.04))], n=16),
                      0.007, m["rubber"], sides=14)
    join("BadanTorch", [head, neck, hdl, hose] + ribs, root)
    # katup gas di gagang
    valve = cyl("Katup", 0.006, 0.008, material=m["brass"], verts=16, bevel=0.001)
    valve.parent = root
    valve.location = Vector(neck_pts[-1]) + d * 0.005 + Vector((0, 0.012, 0))
    valve.rotation_euler = (PI / 2, 0, 0)

    # back cap (panjang) di atas kepala
    bc = zlathe("bc", [(0.0, 0.0), (0.0, 0.009), (0.06, 0.0085), (0.07, 0.006), (0.072, 0.0)], m["plastic"])
    bc.location = (0, 0, 0.036)
    join("BackCap", [bc], root)
    orr = torus("ORing", 0.0088, 0.0012, loc=(0, 0, 0.035), material=oring, seg=28, sseg=8, parent=root)
    # collet (selongsong tembaga terbelah)
    col = cyl("cl", 0.0022, 0.05, loc=(0, 0, 0.012), material=m["copper"], verts=16)
    slot = box("slot", (0.0008, 0.006, 0.012), loc=(0, 0, -0.008))
    join("Collet", [col], root)
    bpy.data.objects.remove(slot)
    # collet body (kuningan, berlubang gas)
    cb = [cyl("cb1", 0.005, 0.03, loc=(0, 0, -0.005), material=m["brass"], verts=24),
          cyl("cb2", 0.0065, 0.008, loc=(0, 0, 0.004), material=m["brass"], verts=6)]
    for k in range(4):
        a = PI / 2 * k
        cb.append(cyl(f"hole{k}", 0.0011, 0.003, loc=(0.0049 * math.cos(a), 0.0049 * math.sin(a), -0.012),
                      rot=(0, PI / 2, a), material=m["steel_dark"], verts=8))
    join("ColletBody", cb, root)
    # cup keramik (#6)
    cup = zlathe("cp", [(0.0, 0.0105), (-0.025, 0.0098), (-0.042, 0.0072), (-0.042, 0.0055), (-0.025, 0.0082), (0.0, 0.009)],
                 ceramic)
    join("Cup", [cup], root)
    # tungsten Ø2,4 dengan ujung runcing, pita merah (EWTh-2 / WT20) di ujung atas
    tg = [cyl("tw", 0.0012, 0.15, loc=(0, 0, 0.017), material=tung, verts=16),
          cyl("tp", 0.0012, 0.006, loc=(0, 0, -0.061), material=tung, verts=16, r2=0.0001),
          cyl("tb", 0.00125, 0.008, loc=(0, 0, 0.088), material=red, verts=16)]
    join("Tungsten", tg, root)

    hs = {"BadanTorch": (0.08, 0, 0.09), "Katup": (0.0, 0.018, 0.0), "BackCap": (0.0, 0.0, 0.11), "ORing": (0.012, 0, 0.035),
          "Collet": (0.004, 0, 0.03), "ColletBody": (0.008, 0, -0.008), "Cup": (0.012, 0, -0.03), "Tungsten": (0.004, 0, -0.06)}
    for k, loc in hs.items():
        o = bpy.data.objects[k]
        empty(f"HS_{k}", tuple(o.matrix_basis.inverted() @ Vector(loc)), o, size=0.003)

    sc = bpy.context.scene
    sc.name = "BongkarTIG"
    sc.frame_start, sc.frame_end = 1, 60
    moves = {"BackCap": (0, 0, 0.09), "ORing": (0, 0, 0.055), "Collet": (0.0, 0, 0.13), "ColletBody": (0, 0, -0.045),
             "Cup": (0, 0, -0.09), "Tungsten": (0.035, 0, -0.04), "Katup": (0, 0.03, 0)}
    for name, dv in moves.items():
        o = bpy.data.objects[name]
        start = tuple(o.location)
        key_loc_rot(o, 1, loc=start)
        key_loc_rot(o, 60, loc=(start[0] + dv[0], start[1] + dv[1], start[2] + dv[2]))
    export("tig_torch.glb", animations=True)


TUNGSTENS = [
    ("EWP", "#16a34a", "ball"),
    ("EWCe2", "#f97316", "point"),
    ("EWLa15", "#d4a017", "point"),
    ("EWLa2", "#2563eb", "point"),
    ("EWTh2", "#dc2626", "point"),
    ("EWZr1", "#78350f", "ball"),
]


def build_tungsten():
    reset()
    tung = mat("Tungsten", hexc("#a3aab3"), metallic=1.0, roughness=0.3)
    root = empty("Tungsten", size=0.01)
    r = 0.0048  # Ø2,4 mm diperbesar 4×
    L = 0.16
    for i, (code, col, tip) in enumerate(TUNGSTENS):
        y = (i - 2.5) * 0.026
        band = mat(f"Pita_{code}", hexc(col), roughness=0.45)
        parts = [cyl("b", r, L, loc=(L / 2, y, 0), rot=(0, PI / 2, 0), material=tung, verts=24),
                 cyl("band", r * 1.02, 0.012, loc=(0.006, y, 0), rot=(0, PI / 2, 0), material=band, verts=24)]
        if tip == "point":
            parts.append(cyl("tp", r, r * 2.5 * 2, loc=(L + r * 2.5, y, 0), rot=(0, PI / 2, 0), material=tung, verts=24,
                             r2=r * 0.12))
        else:
            from lib import sphere
            parts.append(sphere("bl", r * 1.15, loc=(L + r * 0.4, y, 0), material=tung, seg=24, rings=12))
        o = join(f"W_{code}", parts, root)
        empty(f"HS_{code}", (0.04, y, r + 0.006), root, size=0.003)
    export("tungsten.glb")


def build():
    build_torch()
    build_tungsten()


if __name__ == "__main__":
    build()
