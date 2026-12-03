"""Bengkel las untuk game "Hazard Hunt" (modul K3).

Node bahaya (diklik di web): H1_KabelTerkelupas, H2_TabungRebah, H3_BahanMudahTerbakar, H4_GenanganAir,
H5_TiraiTerbuka, H6_AparTerhalang, H7_GerindaTanpaPelindung, H8_PintuTerhalang
Benda aman (pengecoh): Aman_* . Titik label: HS_H1..HS_H8
"""
import math
import random

from mathutils import Vector

from lib import (bezier_pts, box, cyl, empty, export, extrude_profile, hexc, join, mat, reset, sphere, text_mesh,
                 torus, tube_along)
from palette import M

PI = math.pi


def cylinder(name, m, body, cap, h=1.25, r=0.11):
    parts = [cyl("c", r, h - r, loc=(0, 0, (h - r) / 2), material=body, verts=32),
             sphere("s", r, loc=(0, 0, h - r), scale=(1, 1, 0.8), material=cap, seg=32, rings=12),
             cyl("v", 0.025, 0.07, loc=(0, 0, h + 0.0), material=m["brass"], verts=16),
             cyl("vh", 0.035, 0.012, loc=(0, 0, h + 0.04), material=m["plastic"], verts=16)]
    return join(name, parts)


def build():
    reset()
    random.seed(4)
    m = M()
    concrete = mat("Beton", hexc("#6b6f75"), roughness=0.9)
    wall = mat("Dinding", hexc("#3b4652"), roughness=0.85)
    stripe = mat("GarisKuning", hexc("#facc15"), roughness=0.6)
    curtain = mat("TiraiLas", hexc("#b91c1c"), roughness=0.7, alpha=0.75)
    cardboard = mat("Kardus", hexc("#a47148"), roughness=0.9)
    paint = mat("KalengCat", hexc("#2563eb"), metallic=0.6, roughness=0.4)
    rag = mat("Majun", hexc("#d6d3d1"), roughness=1.0)
    water = mat("Air", hexc("#60a5fa"), metallic=0.2, roughness=0.05, alpha=0.6)
    red = mat("MerahAPAR", hexc("#dc2626"), metallic=0.3, roughness=0.35)
    green = mat("HijauExit", hexc("#16a34a"), emission=hexc("#22c55e"), strength=2.5)
    o2 = mat("TabungO2", hexc("#1f2937"), metallic=0.5, roughness=0.4)
    co2 = mat("TabungCO2", hexc("#6b7280"), metallic=0.5, roughness=0.4)
    shoulder = mat("BahuHijau", hexc("#22a06b"), metallic=0.4, roughness=0.4)
    drum = mat("Drum", hexc("#1d4ed8"), metallic=0.5, roughness=0.5)
    white = m["white"]

    # ---------------- ruangan ----------------
    box("Lantai", (5, 3.6, 0.04), loc=(0, 0, -0.02), material=concrete)
    box("DindingBelakang", (5, 0.1, 2.4), loc=(0, 1.85, 1.2), material=wall)
    box("DindingKiri", (0.1, 3.6, 2.4), loc=(-2.55, 0.05, 1.2), material=wall)
    for i, (x, y, sx, sy) in enumerate([(0, -1.2, 5, 0.06), (1.0, 0.3, 0.06, 3.0)]):
        box(f"GarisLantai{i}", (sx, sy, 0.004), loc=(x, y, 0.002), material=stripe)

    # ---------------- area las: meja, mesin, hood ----------------
    t = [box("top", (1.2, 0.7, 0.03), loc=(0, 1.2, 0.85), material=m["table"], bevel=0.004)]
    for sx in (-0.55, 0.55):
        for sy in (0.9, 1.5):
            t.append(box(f"leg{sx}{sy}", (0.05, 0.05, 0.84), loc=(sx, sy, 0.42), material=m["steel_dark"]))
    t.append(box("work", (0.3, 0.15, 0.01), loc=(0.1, 1.15, 0.87), material=m["mill"]))
    join("Aman_MejaLas", t)
    mach = [box("mb", (0.22, 0.42, 0.3), loc=(-0.95, 1.4, 0.15), material=m["paint"], bevel=0.02),
            box("fp", (0.2, 0.005, 0.24), loc=(-0.95, 1.188, 0.16), material=m["paint_dark"])]
    join("Aman_MesinLas", mach)
    hood = [box("hd", (0.6, 0.5, 0.05), loc=(0, 1.35, 1.75), material=m["steel"], bevel=0.01),
            cyl("dc", 0.1, 0.6, loc=(0, 1.55, 2.08), material=m["steel"], verts=24)]
    join("Aman_PenghisapAsap", hood)

    # tirai las: rangka + tirai tergulung di satu ujung (H5)
    frame = []
    for x in (-0.75, 0.75):
        frame.append(cyl(f"p{x}", 0.015, 1.9, loc=(x, 0.6, 0.95), material=m["steel_dark"], verts=12))
    frame.append(cyl("bar", 0.012, 1.5, loc=(0, 0.6, 1.9), rot=(0, PI / 2, 0), material=m["steel_dark"], verts=12))
    join("Aman_RangkaTirai", frame)
    folds = []
    for i in range(5):
        folds.append(box(f"f{i}", (0.05, 0.03, 1.7), loc=(0.68 - i * 0.035, 0.6 + (0.02 if i % 2 else -0.02), 1.02),
                         material=curtain))
    join("H5_TiraiTerbuka", folds)

    # ---------------- H1 kabel terkelupas ----------------
    pts = bezier_pts([(-0.95, 1.18, 0.12), (-1.0, 1.0, 0.01), (-0.7, 0.4, 0.012), (-0.2, 0.1, 0.012), (0.3, 0.2, 0.012),
                      (0.4, 0.9, 0.012), (0.2, 1.1, 0.88)], n=90)
    n = len(pts)
    a, b = int(n * 0.42), int(n * 0.47)
    tube_along("Aman_KabelLas1", pts[: a + 1], 0.011, m["rubber"], sides=14)
    tube_along("Aman_KabelLas2", pts[b:], 0.011, m["rubber"], sides=14)
    strands = []
    for k in range(7):
        off = Vector(((k % 3 - 1) * 0.004, (k // 3 - 1) * 0.004, 0.0))
        strands.append(tube_along(f"st{k}", [Vector(p) + off for p in pts[a:b + 1]], 0.0025, m["copper"], sides=6))
    strands.append(tube_along("tape", pts[a - 2:a + 1], 0.0125, m["insul_yellow"], sides=14))
    join("H1_KabelTerkelupas", strands)

    # ---------------- tabung gas ----------------
    ok = cylinder("Aman_TabungDirantai", m, co2, shoulder)
    ok.location = (-2.3, 1.6, 0)
    chain = [torus(f"ch{i}", 0.13, 0.006, loc=(-2.3, 1.6, h), material=m["chrome"], seg=32, sseg=6) for i, h in enumerate((0.7, 1.0))]
    chain.append(box("brk", (0.08, 0.06, 0.4), loc=(-2.3, 1.78, 0.85), material=m["steel_dark"]))
    join("Aman_RantaiTabung", chain)
    lying = cylinder("H2_TabungRebah", m, o2, shoulder)
    lying.rotation_euler = (0, PI / 2, 0.3)
    lying.location = (-1.9, -0.6, 0.11)

    # ---------------- H3 bahan mudah terbakar di dekat meja las ----------------
    fl = [box("kd1", (0.4, 0.3, 0.3), loc=(0.85, 0.95, 0.15), material=cardboard, bevel=0.005),
          box("kd2", (0.3, 0.25, 0.25), loc=(0.85, 0.95, 0.425), material=cardboard, bevel=0.005)]
    for i in range(3):
        fl.append(cyl(f"cat{i}", 0.08, 0.2, loc=(0.75 + i * 0.13, 1.35, 0.1), material=paint, verts=24))
    for i in range(8):
        fl.append(sphere(f"rg{i}", 0.07, loc=(0.6 + random.uniform(0, 0.25), 1.55 + random.uniform(-0.08, 0.08), 0.04),
                         scale=(1.2, 1, 0.45), material=rag, seg=10, rings=6))
    join("H3_BahanMudahTerbakar", fl)

    # ---------------- H4 genangan air di dekat mesin ----------------
    pud = sphere("pd", 0.45, loc=(-0.85, 0.75, 0.002), scale=(1.1, 0.8, 0.008), material=water, seg=32, rings=8)
    pud.name = "H4_GenanganAir"

    # ---------------- H6 APAR terhalang ----------------
    apar = [cyl("ab", 0.08, 0.5, loc=(-2.42, -0.3, 0.55), material=red, verts=24),
            sphere("at", 0.08, loc=(-2.42, -0.3, 0.8), material=red, seg=16, rings=8),
            box("ah", (0.04, 0.12, 0.05), loc=(-2.42, -0.3, 0.9), material=m["plastic"]),
            box("sg", (0.01, 0.25, 0.25), loc=(-2.49, -0.3, 1.25), material=red)]
    blocks = [box(f"bx{i}", (0.45, 0.5, 0.35), loc=(-2.15, -0.3 + (i % 2) * 0.05, 0.175 + i * 0.35), material=cardboard,
                  bevel=0.005) for i in range(3)]
    join("H6_AparTerhalang", apar + blocks)

    # ---------------- H7 gerinda tanpa pelindung di meja ----------------
    gr = [cyl("gb", 0.035, 0.26, loc=(-0.3, 1.25, 0.905), rot=(0, PI / 2, 0.3), material=m["plastic"], verts=20),
          cyl("gh", 0.045, 0.06, loc=(-0.17, 1.29, 0.905), rot=(0, PI / 2, 0.3), material=m["steel_dark"], verts=20),
          cyl("disc", 0.06, 0.004, loc=(-0.12, 1.31, 0.93), material=m["steel"], verts=40)]
    cord = bezier_pts([(-0.43, 1.21, 0.9), (-0.55, 1.3, 0.88), (-0.6, 1.55, 0.6), (-0.6, 1.6, 0.2)], n=20)
    gr.append(tube_along("cd", cord, 0.006, m["rubber"], sides=8))
    join("H7_GerindaTanpaPelindung", gr)

    # ---------------- H8 pintu darurat terhalang ----------------
    door = [box("dr", (0.9, 0.05, 2.0), loc=(1.6, 1.79, 1.0), material=m["steel_dark"], bevel=0.01),
            box("ex", (0.35, 0.02, 0.15), loc=(1.6, 1.76, 2.15), material=green)]
    join("Aman_PintuDarurat", door)
    dr = [cyl(f"drum{i}", 0.29, 0.88, loc=(1.35 + i * 0.55, 1.4, 0.44), material=drum, verts=32) for i in range(2)]
    join("H8_PintuTerhalang", dr)
    text_mesh("TeksExit", "EXIT", 0.09, loc=(1.6, 1.745, 2.15), rot=(PI / 2, 0, 0), material=white)

    # ---------------- pengecoh aman lain ----------------
    fa = [box("fa", (0.3, 0.12, 0.25), loc=(-1.5, 1.78, 1.4), material=white, bevel=0.01),
          box("fx1", (0.12, 0.01, 0.035), loc=(-1.5, 1.715, 1.4), material=red),
          box("fx2", (0.035, 0.01, 0.12), loc=(-1.5, 1.715, 1.4), material=red)]
    join("Aman_KotakP3K", fa)
    rack = [box("rk", (0.6, 0.3, 0.04), loc=(-1.6, 1.65, 0.9), material=m["steel_dark"])]
    rack.append(box("hm", (0.22, 0.22, 0.2), loc=(-1.75, 1.65, 1.02), material=m["plastic"], bevel=0.04))
    rack.append(box("gl", (0.18, 0.1, 0.04), loc=(-1.45, 1.65, 0.94), material=mat("SarungTangan", hexc("#b45309"), roughness=0.9)))
    join("Aman_RakAPD", rack)

    for k, loc in {
        "HS_H1": (-0.5, 0.25, 0.08), "HS_H2": (-1.9, -0.6, 0.35), "HS_H3": (0.85, 0.95, 0.7), "HS_H4": (-0.85, 0.75, 0.08),
        "HS_H5": (0.62, 0.55, 1.5), "HS_H6": (-2.2, -0.3, 1.2), "HS_H7": (-0.2, 1.25, 1.05), "HS_H8": (1.6, 1.3, 1.0),
    }.items():
        empty(k, loc, size=0.05)
    export("bengkel_k3.glb")


if __name__ == "__main__":
    build()
