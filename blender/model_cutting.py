"""Peralatan pemotongan logam.

oxyfuel_set.glb   : troli dengan tabung oksigen & asetilen, regulator + manometer, flashback arrestor, selang kembar
cutting_torch.glb : torch potong oxy-fuel (diperbesar) dengan tip berlubang preheat & oksigen potong
plasma_torch.glb  : torch plasma dengan animasi "Bongkar" (elektroda, swirl ring, nozzle, retaining cap, shield)
"""
import math

import bpy
from mathutils import Vector

from lib import (bezier_pts, box, boolean, cyl, empty, export, hexc, join, key_loc_rot, lathe, mat, reset, sphere,
                 text_mesh, torus, tube_along)
from model_tig import zlathe
from palette import M

PI = math.pi


def mats():
    m = M()
    m.update(
        o2=mat("TabungOksigen", hexc("#1f2937"), metallic=0.5, roughness=0.38),
        c2h2=mat("TabungAsetilen", hexc("#7f1d1d"), metallic=0.5, roughness=0.38),
        hose_o2=mat("SelangOksigen", hexc("#1d4ed8"), roughness=0.6),
        hose_f=mat("SelangBahanBakar", hexc("#b91c1c"), roughness=0.6),
        face=mat("MukaManometer", hexc("#f5f5f4"), roughness=0.4),
        knob_b=mat("KenopBiru", hexc("#2563eb"), roughness=0.4),
        knob_r=mat("KenopMerah", hexc("#dc2626"), roughness=0.4),
    )
    return m


def regulator(m, name, at, knob, hose_mat, flip=1):
    """Regulator dua manometer, menghadap -Y. Mengembalikan titik keluar selang."""
    at = Vector(at)
    p = [cyl("rb", 0.03, 0.06, loc=tuple(at + Vector((0, -0.04, 0))), rot=(PI / 2, 0, 0), material=m["chrome"], verts=24, bevel=0.004),
         cyl("adj", 0.012, 0.05, loc=tuple(at + Vector((0, -0.09, 0))), rot=(PI / 2, 0, 0), material=m["chrome"], verts=12),
         cyl("kn", 0.022, 0.02, loc=tuple(at + Vector((0, -0.12, 0))), rot=(PI / 2, 0, 0), material=knob, verts=20, bevel=0.003)]
    for i, dx in enumerate((-0.05, 0.05)):
        c = at + Vector((dx * flip, -0.04, 0.05))
        p += [cyl(f"g{i}", 0.033, 0.018, loc=tuple(c), rot=(PI / 2, 0, 0), material=m["chrome"], verts=28, bevel=0.003),
              cyl(f"gf{i}", 0.028, 0.002, loc=tuple(c + Vector((0, -0.0095, 0))), rot=(PI / 2, 0, 0), material=m["face"], verts=28),
              box(f"nd{i}", (0.002, 0.001, 0.022), loc=tuple(c + Vector((0.004, -0.011, 0.004))), rot=(0, 0.5 + i, 0), material=m["insul_red"])]
    # flashback arrestor
    fa = at + Vector((0, -0.04, -0.08))
    p += [cyl("fa", 0.016, 0.07, loc=tuple(fa), material=m["brass"], verts=20, bevel=0.002)]
    join(name, p)
    return fa + Vector((0, 0, -0.04))


def build_set():
    reset()
    m = mats()
    # troli
    tr = [box("base", (0.55, 0.35, 0.03), loc=(0, 0, 0.12), material=m["steel_dark"], bevel=0.005),
          box("back", (0.04, 0.04, 1.2), loc=(-0.25, 0.15, 0.7), material=m["steel_dark"]),
          box("back2", (0.04, 0.04, 1.2), loc=(0.25, 0.15, 0.7), material=m["steel_dark"]),
          box("bar", (0.54, 0.04, 0.04), loc=(0, 0.15, 1.28), material=m["steel_dark"]),
          box("chain", (0.54, 0.01, 0.03), loc=(0, -0.02, 0.95), material=m["chrome"])]
    for s in (-1, 1):
        tr += [cyl(f"wh{s}", 0.11, 0.05, loc=(s * 0.3, 0.12, 0.11), rot=(0, PI / 2, 0), material=m["rubber"], verts=28, bevel=0.01)]
    join("Troli", tr)
    # tabung
    for name, x, body, h, r, lbl in (("TabungOksigen", -0.13, m["o2"], 1.3, 0.1, "O2"), ("TabungAsetilen", 0.14, m["c2h2"], 1.05, 0.125, "C2H2")):
        p = [cyl("c", r, h - r, loc=(x, 0, 0.135 + (h - r) / 2), material=body, verts=36),
             sphere("s", r, loc=(x, 0, 0.135 + h - r), scale=(1, 1, 0.8), material=body, seg=36, rings=14),
             cyl("v", 0.022, 0.06, loc=(x, 0, 0.135 + h), material=m["brass"], verts=16)]
        p.append(text_mesh("lb", lbl, 0.06, loc=(x, -r - 0.001, 0.135 + h * 0.55), rot=(PI / 2, 0, 0), material=m["white"],
                           extrude=0.001))
        join(name, p)
    o_out = regulator(m, "RegulatorO2", (-0.13, -0.0, 0.135 + 1.3 + 0.02), m["knob_b"], m["hose_o2"])
    f_out = regulator(m, "RegulatorAsetilen", (0.14, -0.0, 0.135 + 1.05 + 0.02), m["knob_r"], m["hose_f"], flip=-1)
    # selang kembar ke torch yang digantung di kait
    hook = Vector((0.33, -0.12, 0.85))
    box("Kait", (0.02, 0.1, 0.02), loc=(0.3, -0.08, 0.88), material=m["steel_dark"])
    for nm, start, mt, off in (("SelangO2", o_out, m["hose_o2"], -0.008), ("SelangAsetilen", f_out, m["hose_f"], 0.008)):
        pts = bezier_pts([start, start + Vector((0, -0.02, -0.15)), Vector((start.x, -0.25, 0.5)), Vector((0.1, -0.35, 0.2)),
                          Vector((0.35, -0.3, 0.3)), hook + Vector((off, -0.02, -0.05))], n=60)
        tube_along(nm, pts, 0.0065, mt, sides=12)
    tc = [cyl("tb", 0.012, 0.3, loc=(0.33 + 0, -0.14, 0.7), material=m["chrome"], verts=16),
          cyl("hd", 0.008, 0.08, loc=(0.33, -0.17, 0.53), rot=(0.5, 0, 0), material=m["copper"], verts=12)]
    join("TorchPotong", tc)
    for k, loc in {"HS_O2": (-0.13, -0.12, 0.9), "HS_C2H2": (0.14, -0.14, 0.7), "HS_RegO2": (-0.18, -0.08, 1.52),
                   "HS_RegC2H2": (0.2, -0.08, 1.27), "HS_Flashback": (-0.13, -0.08, 1.36), "HS_Selang": (0.05, -0.36, 0.25),
                   "HS_Troli": (0.3, 0.1, 0.25), "HS_Torch": (0.38, -0.16, 0.72)}.items():
        empty(k, loc, size=0.01)
    export("oxyfuel_set.glb")


def build_torch():
    reset()
    m = mats()
    root = empty("TorchPotong", size=0.02)
    # gagang (sepanjang X): x 0..0.22
    h = lathe("hdl", [(0.0, 0.0), (0.0, 0.014), (0.02, 0.016), (0.2, 0.016), (0.22, 0.012), (0.22, 0.0)], m["chrome"], seg=28)
    ribs = [torus(f"r{i}", 0.0162, 0.0012, loc=(0.04 + i * 0.012, 0, 0), rot=(0, PI / 2, 0), material=m["steel_dark"], seg=28, sseg=6) for i in range(10)]
    join("Gagang", [h] + ribs, root)
    # katup (belakang) & nipel selang
    for nm, y, kn in (("KatupO2", 0.016, m["knob_b"]), ("KatupAsetilen", -0.016, m["knob_r"])):
        v = [cyl("st", 0.005, 0.03, loc=(0.005, y * 1.6, 0), rot=(PI / 2, 0, 0), material=m["brass"], verts=12),
             cyl("kn", 0.012, 0.012, loc=(0.005, y * 2.4, 0), rot=(PI / 2, 0, 0), material=kn, verts=20, bevel=0.002),
             cyl("np", 0.004, 0.04, loc=(-0.02, y * 0.6, 0), rot=(0, PI / 2, 0), material=m["brass"], verts=12)]
        join(nm, v, root)
    # pengatur oksigen pemanasan awal di attachment
    join("KatupPreheat", [cyl("kp", 0.004, 0.026, loc=(0.24, 0.015, 0), rot=(PI / 2, 0, 0), material=m["brass"], verts=12),
                          cyl("kpk", 0.011, 0.01, loc=(0.24, 0.03, 0), rot=(PI / 2, 0, 0), material=m["knob_b"], verts=20, bevel=0.002)], root)
    # pipa (2 pipa preheat + 1 pipa oksigen potong) ke kepala
    tubes = [tube_along("t1", [(0.22, 0, 0.004), (0.42, 0, 0.004)], 0.0045, m["chrome"], sides=12),
             tube_along("t2", [(0.22, 0, -0.006), (0.42, 0, -0.006)], 0.0045, m["chrome"], sides=12),
             tube_along("t3", [(0.22, 0, 0.022), (0.4, 0, 0.022), (0.42, 0, 0.014)], 0.005, m["chrome"], sides=12)]
    join("PipaCampuran", tubes, root)
    # tuas oksigen potong
    lv = [box("lv", (0.16, 0.012, 0.006), loc=(0.29, 0, 0.034), rot=(0, 0.08, 0), material=m["chrome"], bevel=0.002),
          cyl("lp", 0.003, 0.02, loc=(0.22, 0, 0.028), rot=(PI / 2, 0, 0), material=m["brass"], verts=10)]
    join("TuasOksigen", lv, root)
    # kepala 90° + tip
    hd = cyl("head", 0.014, 0.04, loc=(0.43, 0, 0.0), material=m["brass"], verts=24, bevel=0.003)
    join("Kepala", [hd], root)
    tip = cyl("tip", 0.0085, 0.05, loc=(0.43, 0, -0.045), material=m["copper"], verts=32, r2=0.0065)
    # lubang: 1 pusat (oksigen potong) + 6 preheat
    cutters = [cyl("ch", 0.0016, 0.03, loc=(0.43, 0, -0.07), verts=12)]
    for k in range(6):
        a = 2 * PI * k / 6
        cutters.append(cyl(f"ph{k}", 0.0007, 0.03, loc=(0.43 + 0.0042 * math.cos(a), 0.0042 * math.sin(a), -0.07), verts=8))
    for c in cutters:
        boolean(tip, c)
    tip.name = "Tip"
    tip.parent = root
    for k, loc in {"HS_Gagang": (0.11, 0, 0.03), "HS_KatupO2": (0.005, 0.05, 0.01), "HS_KatupAsetilen": (0.005, -0.05, 0.01),
                   "HS_KatupPreheat": (0.24, 0.045, 0.0), "HS_TuasOksigen": (0.3, 0, 0.05), "HS_PipaCampuran": (0.34, 0, -0.02),
                   "HS_Tip": (0.445, 0, -0.06), "HS_LubangPotong": (0.43, 0.0, -0.078)}.items():
        empty(k, loc, root, size=0.004)
    export("cutting_torch.glb")


def build_plasma():
    reset()
    m = mats()
    root = empty("TorchPlasma", size=0.02)
    # badan + gagang
    body = cyl("bd", 0.016, 0.05, loc=(0, 0, 0.025), material=m["plastic"], verts=32, bevel=0.003)
    hp = bezier_pts([(0, 0, 0.045), (0.02, 0, 0.06), (0.05, 0, 0.09), (0.07, 0, 0.14)], n=16)
    neck = tube_along("nk", hp, 0.013, m["plastic"], sides=20)
    grip = tube_along("gp", bezier_pts([(0.07, 0, 0.14), (0.09, 0, 0.2), (0.1, 0, 0.26)], n=12), 0.017, m["rubber"], sides=20)
    trig = box("tr", (0.012, 0.012, 0.04), loc=(0.07, 0, 0.19), rot=(0, -0.4, 0), material=m["insul_red"], bevel=0.003)
    join("BadanTorch", [body, neck, grip, trig], root)
    # elektroda (tembaga + sisipan hafnium)
    el = [cyl("e", 0.0045, 0.03, loc=(0, 0, -0.012), material=m["copper"], verts=20),
          cyl("hf", 0.0012, 0.001, loc=(0, 0, -0.0275), material=m["steel_dark"], verts=12)]
    join("Elektroda", el, root)
    sw = zlathe("sw", [(0.0, 0.0075), (-0.012, 0.0075), (-0.012, 0.0062), (0.0, 0.0062)], m["white"])
    join("SwirlRing", [sw], root)
    nz = zlathe("nz", [(0.002, 0.0085), (-0.022, 0.0085), (-0.03, 0.004), (-0.033, 0.0012), (-0.033, 0.0009),
                      (-0.029, 0.003), (-0.022, 0.0068), (0.002, 0.0068)], m["copper"])
    join("Nozzle", [nz], root)
    rc = zlathe("rc", [(0.008, 0.0165), (-0.026, 0.014), (-0.032, 0.0095), (-0.032, 0.008), (-0.026, 0.0115), (0.008, 0.0145)],
                m["plastic"])
    join("RetainingCap", [rc], root)
    sh = zlathe("shd", [(-0.024, 0.0125), (-0.036, 0.0105), (-0.038, 0.004), (-0.036, 0.0035), (-0.034, 0.0095), (-0.024, 0.011)],
                m["chrome"])
    join("Shield", [sh], root)
    hs = {"BadanTorch": (0.06, 0, 0.12), "Elektroda": (0.006, 0, -0.02), "SwirlRing": (0.009, 0, -0.006),
          "Nozzle": (0.01, 0, -0.03), "RetainingCap": (0.018, 0, -0.01), "Shield": (0.014, 0, -0.035)}
    for k, loc in hs.items():
        o = bpy.data.objects[k]
        empty(f"HS_{k}", tuple(o.matrix_basis.inverted() @ Vector(loc)), o, size=0.003)
    sc = bpy.context.scene
    sc.name = "BongkarPlasma"
    sc.frame_start, sc.frame_end = 1, 60
    for name, dz in {"Elektroda": -0.05, "SwirlRing": -0.09, "Nozzle": -0.135, "RetainingCap": -0.185, "Shield": -0.235}.items():
        o = bpy.data.objects[name]
        s = tuple(o.location)
        key_loc_rot(o, 1, loc=s)
        key_loc_rot(o, 60, loc=(s[0], s[1], s[2] + dz))
    export("plasma_torch.glb", animations=True)


def build():
    build_set()
    build_torch()
    build_plasma()


if __name__ == "__main__":
    build()
