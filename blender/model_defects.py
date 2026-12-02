"""Spesimen inspeksi visual: butt joint V 9 mm (panjang 400 mm) berisi 9 cacat las.

Setiap cacat punya titik label HS_D1..HS_D9 (dipakai juga untuk game "Temukan cacatnya").
Satuan mm, root diskalakan 0,001.

  D1 Retak memanjang (100)        D2 Porositas permukaan (2017)   D3 Undercut (5011)
  D4 Overlap (506)                D5 Spatter (602)                 D6 Arc strike (601)
  D7 Penguat berlebih (502)       D8 Alur tidak terisi (511)       D9 Kawah ujung tak diisi (2025 / 104)
"""
import math
import random

import bpy
from mathutils import Vector

from lib import bead, box, boolean, empty, export, hexc, join, mat, reset, sphere, sweep_profile

X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


def build():
    reset()
    random.seed(7)
    root = empty("SpesimenVT", size=20)
    root.scale = (0.001, 0.001, 0.001)
    plate = mat("PelatVT", hexc("#8a939e"), metallic=0.8, roughness=0.45)
    weld = mat("LogamLasVT", hexc("#b8b4ad"), metallic=0.95, roughness=0.3)
    dark = mat("CacatGelap", hexc("#0b0b0c"), metallic=0.2, roughness=0.9)
    burn = mat("BekasBusur", hexc("#2a2420"), metallic=0.4, roughness=0.6)
    tint = mat("WarnaPanas", hexc("#55505e"), metallic=0.8, roughness=0.4)

    L, t, rf, g = 400.0, 9.0, 1.5, 2.0
    tan = math.tan(math.radians(30))
    w = lambda v: g / 2 + max(0.0, v - rf) * tan
    W = 70.0
    wt = w(t)  # setengah lebar alur di permukaan (≈5,3)

    # ---------------- pelat dengan alur V ----------------
    plates = {}
    for s, name in ((1, "PelatKanan"), (-1, "PelatKiri")):
        prof = [(g / 2, 0), (g / 2 + W, 0), (g / 2 + W, t), (wt, t), (g / 2, rf)]
        prof = [(s * u, v) for u, v in prof]
        if s < 0:
            prof = prof[::-1]
        plates[s] = sweep_profile(name, prof, (-L / 2, 0, 0), (L / 2, 0, 0), Y, Z, plate, smooth_angle=5)

    # D3 undercut: takik di kaki las kanan, x -100..-75
    cut = sweep_profile("cut", [(wt + 0.6, t + 1), (wt + 2.6, t + 1), (wt + 2.2, t - 0.5), (wt + 1.0, t - 1.1)],
                        (-100, 0, 0), (-75, 0, 0), Y, Z)
    cut.data.materials.append(dark)
    m = plates[1].modifiers.new("b", "BOOLEAN")
    m.object = cut
    m.solver = "EXACT"
    try:
        m.material_mode = "TRANSFER"
    except Exception:
        pass
    from lib import apply_mods
    apply_mods(plates[1])
    bpy.data.objects.remove(cut)
    for o in plates.values():
        o.parent = root

    # ---------------- isi alur ----------------
    def fill(v_top, x0, x1, name):
        vs = [i * v_top / 6 for i in range(7)]
        prof = [(w(v), v) for v in vs] + [(-w(v), v) for v in reversed(vs)]
        prof += [(-(g / 2 + 0.7) + (g + 1.4) * i / 8, -1.0 * math.sin(math.pi * i / 8)) for i in range(1, 8)]
        return sweep_profile(name, prof, (x0, 0, 0), (x1, 0, 0), Y, Z, weld, smooth_angle=40)

    parts = [fill(t, -L / 2 + 2, 120, "f1"), fill(7.6, 120, 165, "f2"), fill(t, 165, L / 2 - 2, "f3")]

    # ---------------- capping (riak) per segmen ----------------
    cw = 2 * wt + 3.2
    segs = [(-L / 2 + 4, 55, 1.9), (55, 92, 4.6), (92, 120, 1.9), (165, 176, 1.9)]
    for i, (a, b, h) in enumerate(segs):
        parts.append(bead(f"cap{i}", (a, 0, t), (b, 0, t), cw if h < 3 else cw + 1.5, h, weld, embed=0.3))
    # D9: kawah di ujung (manik menipis & cekung)
    parts.append(bead("capend", (176, 0, t), (188, 0, t), cw * 0.9, 1.0, weld, embed=0.55))
    join("Las", parts, root)

    top = t + 1.9 * 0.7  # tinggi puncak capping normal

    # ---------------- D1 retak memanjang ----------------
    crack = []
    x = -175.0
    y = 0.0
    while x < -150:
        nx, ny = x + random.uniform(2.0, 3.5), max(-1.2, min(1.2, y + random.uniform(-0.8, 0.8)))
        d = Vector((nx - x, ny - y, 0))
        c = box("cr", (d.length + 0.3, 0.38, 0.5), loc=((x + nx) / 2, (y + ny) / 2, top - 0.1), material=dark)
        c.rotation_euler = (0, 0, math.atan2(d.y, d.x))
        crack.append(c)
        x, y = nx, ny
    join("D1_Retak", crack, root)

    # ---------------- D2 porositas ----------------
    pores = []
    for i in range(7):
        r = random.uniform(0.5, 1.1)
        pores.append(sphere("po", r, loc=(-138 + random.uniform(-9, 9), random.uniform(-3.5, 3.5), top - 0.25),
                            scale=(1, 1, 0.6), material=dark, seg=12, rings=8))
    join("D2_Porositas", pores, root)

    # ---------------- D4 overlap (logam las meluber di kaki kiri) ----------------
    lip = []
    for i in range(9):
        lip.append(sphere("lp", 3.2, loc=(-62 + i * 2.6, -(wt + 2.4), t + 0.35), scale=(1.0, 1.25, 0.32), material=weld,
                          seg=16, rings=8))
    lip.append(box("lpline", (24, 0.3, 0.25), loc=(-51.5, -(wt + 6.2), t + 0.1), material=dark))
    join("D4_Overlap", lip, root)

    # ---------------- D5 spatter ----------------
    sp = []
    for i in range(34):
        side = random.choice((-1, 1))
        r = random.uniform(0.35, 1.0)
        sp.append(sphere("sp", r, loc=(-12 + random.uniform(-16, 16), side * random.uniform(wt + 4, wt + 26), t + r * 0.45),
                         material=weld, seg=10, rings=6))
    join("D5_Spatter", sp, root)

    # ---------------- D6 arc strike ----------------
    a1 = sphere("as1", 5.5, loc=(28, 32, t + 0.02), scale=(1.2, 1, 0.02), material=burn, seg=24, rings=6)
    a2 = sphere("as2", 1.3, loc=(28, 32, t + 0.05), scale=(1, 1, 0.25), material=dark, seg=12, rings=6)
    a3 = sphere("as3", 9, loc=(28, 32, t + 0.01), scale=(1.4, 1.1, 0.01), material=tint, seg=24, rings=6)
    join("D6_ArcStrike", [a3, a1, a2], root)

    # ---------------- D9 kawah: lubang + retak bintang ----------------
    cr = [sphere("kw", 2.4, loc=(184, 0, t + 0.45), scale=(1.3, 1, 0.3), material=dark, seg=16, rings=8)]
    for k in range(3):
        a = math.radians(30 + 120 * k)
        c = box("kc", (3.2, 0.3, 0.3), loc=(184 + 2.2 * math.cos(a), 2.2 * math.sin(a), t + 0.55), material=dark)
        c.rotation_euler = (0, 0, a)
        cr.append(c)
    join("D9_Kawah", cr, root)

    # ---------------- titik label ----------------
    for k, loc in {
        "HS_D1": (-162, 0, top + 2), "HS_D2": (-138, 0, top + 2), "HS_D3": (-87, wt + 2, t + 1),
        "HS_D4": (-51, -(wt + 3), t + 1.5), "HS_D5": (-12, 18, t + 1.5), "HS_D6": (28, 32, t + 1),
        "HS_D7": (73, 0, t + 5.5), "HS_D8": (142, 0, t + 0.5), "HS_D9": (184, 0, t + 1.5),
    }.items():
        empty(k, loc, root, size=3)
    export("vt_specimen.glb")


if __name__ == "__main__":
    build()
