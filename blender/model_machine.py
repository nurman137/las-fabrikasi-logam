"""Rangkaian las SMAW lengkap di atas meja las:
mesin las inverter, kabel elektroda + stang las, kabel massa + klem massa, benda kerja.

Node penting: Mesin, Knob, Holder, Elektroda, KlemMassa, BendaKerja, KabelElektroda, KabelMassa
Hotspot: HS_Mesin, HS_Knob, HS_Layar, HS_SoketA, HS_SoketB, HS_KabelElektroda, HS_KabelMassa,
         HS_Holder, HS_Elektroda, HS_Massa, HS_BendaKerja, HS_Busur
Juga menulis smaw_setup_paths.json: lintasan arus untuk animasi aliran listrik.
"""
import json
import math
import os

from mathutils import Euler, Vector

from lib import (OUT_DIR, bead, bezier_pts, box, cyl, empty, export, extrude_profile, helix, join, lathe,
                 reset, sphere, text_mesh, to_yup, torus, tube_along, hexc, mat)
from model_holder import make_holder
from palette import M

PI = math.pi


def machine(m):
    root = empty("Mesin", (-0.3, 0.06, 0.0), size=0.05)
    W, D, H = 0.2, 0.4, 0.28
    z0 = 0.012  # tinggi kaki
    parts = []
    parts.append(box("m_shell", (W, D - 0.05, H), loc=(0, 0, z0 + H / 2), material=m["paint"], bevel=0.014, segs=4))
    for s in (-1, 1):  # bezel depan & belakang
        parts.append(box(f"m_bezel{s}", (W + 0.012, 0.035, H + 0.012), loc=(0, s * (D / 2 - 0.0175), z0 + H / 2),
                         material=m["plastic"], bevel=0.012, segs=4))
    # panel depan (inset)
    fy = -D / 2 - 0.001
    parts.append(box("m_panel", (W - 0.03, 0.004, H - 0.04), loc=(0, fy, z0 + H / 2), material=m["paint_dark"],
                     bevel=0.004))
    # kisi ventilasi samping
    for sx in (-1, 1):
        for i in range(9):
            parts.append(box(f"m_vent{sx}_{i}", (0.004, 0.22, 0.006),
                             loc=(sx * (W / 2 + 0.0005), 0.0, z0 + 0.07 + i * 0.016), material=m["plastic"],
                             bevel=0.0015, segs=2))
    # kaki
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(cyl(f"m_foot{sx}{sy}", 0.014, z0, loc=(sx * 0.07, sy * 0.15, z0 / 2), material=m["rubber"],
                             bevel=0.003))
    # pegangan atas
    hp = bezier_pts([(0, -0.09, z0 + H), (0, -0.085, z0 + H + 0.035), (0, 0.0, z0 + H + 0.045),
                     (0, 0.085, z0 + H + 0.035), (0, 0.09, z0 + H)], n=40)
    parts.append(tube_along("m_handle", hp, 0.011, m["rubber"], sides=20))
    for sy in (-1, 1):
        parts.append(box(f"m_hbase{sy}", (0.04, 0.035, 0.012), loc=(0, sy * 0.09, z0 + H + 0.003),
                         material=m["plastic"], bevel=0.004))
    # layar + LED + teks
    parts.append(box("m_lcd", (0.075, 0.004, 0.036), loc=(0, fy - 0.002, z0 + 0.225), material=m["lcd"], bevel=0.002))
    parts.append(text_mesh("m_digits", "120", 0.026, loc=(-0.004, fy - 0.0043, z0 + 0.224), rot=(PI / 2, 0, 0),
                           material=m["led_red"], extrude=0.0003))
    parts.append(text_mesh("m_unitA", "A", 0.011, loc=(0.03, fy - 0.0043, z0 + 0.218), rot=(PI / 2, 0, 0),
                           material=m["led_red"], extrude=0.0003))
    parts.append(sphere("m_led1", 0.0035, loc=(-0.062, fy - 0.002, z0 + 0.232), material=m["led_green"], seg=12, rings=8))
    parts.append(sphere("m_led2", 0.0035, loc=(-0.062, fy - 0.002, z0 + 0.216), material=m["led_amber"], seg=12, rings=8))
    parts.append(text_mesh("m_brand", "ARC 200i", 0.016, loc=(0, fy - 0.0035, z0 + 0.262), rot=(PI / 2, 0, 0),
                           material=m["white"], extrude=0.0003))
    parts.append(text_mesh("m_mma", "SMAW / MMA  •  ISO 4063-111", 0.0062, loc=(0, fy - 0.0035, z0 + 0.195),
                           rot=(PI / 2, 0, 0), material=m["white"], extrude=0.0002))
    # skala amper di sekitar knob
    kz = z0 + 0.135
    for i in range(11):
        a = math.radians(-135 + 27 * i)
        r = 0.034
        parts.append(box(f"m_tick{i}", (0.0012, 0.001, 0.006 if i % 5 == 0 else 0.0035),
                         loc=(r * math.sin(a), fy - 0.0025, kz + r * math.cos(a)), rot=(0, a, 0), material=m["white"]))
    for i, lbl in ((0, "20"), (5, "110"), (10, "200")):
        a = math.radians(-135 + 27 * i)
        parts.append(text_mesh(f"m_tl{i}", lbl, 0.0055, loc=(0.045 * math.sin(a), fy - 0.0025, kz + 0.045 * math.cos(a)),
                               rot=(PI / 2, 0, 0), material=m["white"], extrude=0.0002))
    # soket DINSE
    sock = {}
    for name, sx, sym in (("A", -0.045, "+"), ("B", 0.045, "−")):
        sz = z0 + 0.06
        parts.append(cyl(f"m_sock{name}", 0.019, 0.012, loc=(sx, fy - 0.004, sz), rot=(PI / 2, 0, 0),
                         material=m["plastic"], bevel=0.003))
        parts.append(torus(f"m_sring{name}", 0.016, 0.0022, loc=(sx, fy - 0.0105, sz), rot=(PI / 2, 0, 0),
                           material=m["insul_red"] if sym == "+" else m["rubber"]))
        parts.append(cyl(f"m_sbrass{name}", 0.0075, 0.004, loc=(sx, fy - 0.009, sz), rot=(PI / 2, 0, 0),
                         material=m["brass"]))
        parts.append(box(f"m_symh{name}", (0.011, 0.001, 0.0024), loc=(sx, fy - 0.0025, sz + 0.032),
                         material=m["white"]))
        if sym == "+":
            parts.append(box(f"m_symv{name}", (0.0024, 0.001, 0.011), loc=(sx, fy - 0.0025, sz + 0.032),
                             material=m["white"]))
        sock[name] = Vector((sx, fy - 0.01, sz))
    body = join("MesinBody", parts, root)

    knob_parts = [cyl("k_base", 0.022, 0.02, rot=(PI / 2, 0, 0), material=m["plastic"], verts=28, bevel=0.003),
                  cyl("k_cap", 0.017, 0.004, loc=(0, -0.011, 0), rot=(PI / 2, 0, 0), material=m["steel_dark"],
                      verts=28, bevel=0.0012),
                  box("k_ptr", (0.003, 0.003, 0.014), loc=(0, -0.0125, 0.008), material=m["insul_yellow"])]
    for i in range(18):
        a = 2 * PI * i / 18
        knob_parts.append(box(f"k_rib{i}", (0.003, 0.016, 0.004), loc=(0.0215 * math.cos(a), 0, 0.0215 * math.sin(a)),
                              rot=(0, -a, 0), material=m["plastic"], bevel=0.001, segs=1))
    knob = join("Knob", knob_parts, root)
    knob.location = (0, fy - 0.012, kz)

    base = Vector(root.location)
    empty("HS_Mesin", (0.0, 0.0, z0 + H + 0.06), root, 0.01)
    empty("HS_Knob", (0.0, fy - 0.03, kz), root, 0.01)
    empty("HS_Layar", (0.0, fy - 0.01, z0 + 0.245), root, 0.01)
    empty("HS_SoketA", (sock["A"].x, fy - 0.03, sock["A"].z - 0.03), root, 0.01)
    empty("HS_SoketB", (sock["B"].x, fy - 0.03, sock["B"].z - 0.03), root, 0.01)
    # power cable ke belakang meja
    pc = bezier_pts([(0.0, D / 2 + 0.02, z0 + 0.08), (0.0, D / 2 + 0.07, z0 + 0.05), (0.03, D / 2 + 0.11, -0.02),
                     (0.05, D / 2 + 0.14, -0.25)], n=30)
    tube_along("m_power", pc, 0.0065, m["rubber"], parent=root)
    return {k: base + v for k, v in sock.items()}


def plug(name, at, m, color):
    """Konektor DINSE yang menancap ke soket, menghadap -Y. Mengembalikan titik keluar kabel."""
    p = cyl(name, 0.0125, 0.05, loc=(at.x, at.y - 0.025, at.z), rot=(PI / 2, 0, 0), material=m["rubber"], bevel=0.003)
    b = cyl(name + "_band", 0.0128, 0.01, loc=(at.x, at.y - 0.012, at.z), rot=(PI / 2, 0, 0), material=color, bevel=0.002)
    join(name, [p, b])
    return Vector((at.x, at.y - 0.05, at.z))


def ground_clamp(m, at):
    """Klem massa menggigit tepi benda kerja; badan menjulur ke +X."""
    root = empty("KlemMassa", at, size=0.02)
    parts = []
    up = [(0.0, 0.006), (0.012, 0.01), (0.04, 0.022), (0.11, 0.04), (0.115, 0.032), (0.04, 0.012), (0.012, 0.004)]
    lo = [(0.0, -0.006), (0.012, -0.01), (0.04, -0.022), (0.11, -0.03), (0.113, -0.022), (0.04, -0.012), (0.012, -0.004)]
    a = extrude_profile("c_up", up, 0.026, m["copper"], bevel=0.0018)
    b = extrude_profile("c_lo", lo, 0.026, m["copper"], bevel=0.0018)
    parts += [a, b]
    hu = lathe("c_hu", [(0.0, 0.0), (0.0, 0.0085), (0.06, 0.0095), (0.065, 0.006), (0.065, 0.0)], m["insul_red"], seg=24)
    hu.location = (0.08, 0, 0.035)
    hu.rotation_euler = (0, math.radians(-14), 0)
    hl = lathe("c_hl", [(0.0, 0.0), (0.0, 0.0085), (0.06, 0.0095), (0.065, 0.006), (0.065, 0.0)], m["rubber"], seg=24)
    hl.location = (0.08, 0, -0.027)
    hl.rotation_euler = (0, math.radians(8), 0)
    parts += [hu, hl]
    sp = helix("c_spring", 0.006, 0.0012, 0.03, 6, m["chrome"])
    sp.location = (0.05, 0, -0.015)
    parts.append(sp)
    parts.append(cyl("c_pin", 0.003, 0.034, loc=(0.045, 0, 0), rot=(PI / 2, 0, 0), material=m["chrome"], verts=16))
    for s in (-1, 1):
        parts.append(box(f"c_teeth{s}", (0.012, 0.024, 0.002), loc=(0.006, 0, s * 0.0045), material=m["steel_dark"]))
    join("KlemMassaBody", parts, root)
    empty("HS_Massa", (0.06, 0.0, 0.06), root, 0.01)
    return Vector(at) + Vector((0.14, 0, -0.004))  # titik keluar kabel


def build():
    reset()
    m = M()
    slag = mat("Terak", hexc("#3a2f25"), metallic=0.1, roughness=0.35)

    # ---------------- meja las ----------------
    table = []
    table.append(box("t_top", (1.05, 0.62, 0.03), loc=(0, 0.02, -0.015), material=m["table"], bevel=0.004))
    for i in range(7):
        table.append(box(f"t_slot{i}", (0.012, 0.56, 0.002), loc=(-0.1 + i * 0.075, 0.02, 0.0005),
                         material=m["steel_dark"]))
    join("MejaLas", table)

    sock = machine(m)

    # ---------------- benda kerja di atas penyangga ----------------
    pz0, pt = 0.03, 0.008
    plate_c = Vector((0.16, -0.03, pz0 + pt / 2))
    wp = [box("w_plate", (0.3, 0.15, pt), loc=tuple(plate_c), material=m["mill"], bevel=0.0008, segs=1)]
    for sx in (-0.09, 0.07):
        wp.append(box(f"w_sup{sx}", (0.04, 0.16, pz0), loc=(plate_c.x + sx, plate_c.y, pz0 / 2), material=m["steel_dark"],
                      bevel=0.002))
    # garis kapur (soapstone) panduan
    wp.append(box("w_chalk", (0.24, 0.0015, 0.0003), loc=(plate_c.x - 0.01, plate_c.y + 0.03, pz0 + pt + 0.00015),
                  material=m["white"]))
    join("BendaKerja", wp)
    top = pz0 + pt
    y_b = plate_c.y
    x0, x1 = 0.04, 0.165
    bead("ManikLas", (x0, y_b, top), (x1, y_b, top), 0.011, 0.0032, m["weld"])
    # terak menutupi bagian akhir manik (belum dibersihkan)
    bead("Terak", (x1 - 0.06, y_b, top + 0.0004), (x1, y_b, top + 0.0004), 0.0115, 0.0033, slag, ripple=1.4, seg=16,
         rings=8)
    # kawah las (masih panas) di ujung
    sphere("KawahPanas", 0.0055, loc=(x1 + 0.003, y_b, top + 0.0005), scale=(1, 1, 0.35),
           material=mat("LogamCair", hexc("#ff8c1a"), emission=hexc("#ff6a00"), strength=8.0))
    empty("HS_BendaKerja", (0.25, y_b + 0.05, top + 0.01), size=0.01)

    # ---------------- stang las memegang elektroda di ujung manik ----------------
    hroot = empty("Holder", size=0.03)
    hp = make_holder(m, hroot, with_cable=False, with_hotspots=False)
    R = Euler((0, math.radians(-18), math.radians(-60)), "XYZ").to_matrix()
    tip_local = Vector((0.222, 0, 0.0115 - 0.30))
    tip_world = Vector((x1 + 0.006, y_b, top + 0.003))
    loc = tip_world - R @ tip_local
    hroot.location = loc
    hroot.rotation_euler = Euler((0, math.radians(-18), math.radians(-60)), "XYZ")
    hp["el"].name = "Elektroda"
    back = loc + R @ Vector((-0.035, 0, 0))
    back_dir = (R @ Vector((-1, 0, 0))).normalized()
    empty("HS_Holder", tuple(loc + R @ Vector((0.06, 0, 0.04))), size=0.01)
    empty("HS_Elektroda", tuple(loc + R @ Vector((0.222, 0, -0.17)) + Vector((0.0, -0.01, 0))), size=0.01)
    empty("HS_Busur", tuple(tip_world + Vector((0.0, -0.012, 0.004))), size=0.01)

    # ---------------- kabel ----------------
    r_cab = 0.0085
    ea = plug("Steker_A", sock["A"], m, m["insul_red"])
    eb = plug("Steker_B", sock["B"], m, m["rubber"])
    cz = r_cab  # kabel tergeletak di meja
    ctrl_e = [ea, ea + Vector((0, -0.04, -0.03)), Vector((ea.x - 0.01, ea.y - 0.1, cz)),
              Vector((-0.24, -0.27, cz)), Vector((-0.12, -0.2, cz)), Vector((-0.1, 0.02, cz)),
              Vector((-0.08, 0.24, cz)), Vector((-0.095, 0.34, 0.07)), back + back_dir * 0.12,
              back + back_dir * 0.04, back]
    pe = bezier_pts(ctrl_e, n=140)
    tube_along("KabelElektroda", pe, r_cab, m["rubber"], sides=18)
    clamp_at = (0.31, -0.03, top - pt / 2)
    gout = ground_clamp(m, clamp_at)
    ctrl_g = [eb, eb + Vector((0, -0.04, -0.035)), Vector((eb.x + 0.02, eb.y - 0.08, cz)),
              Vector((-0.05, -0.2, cz)), Vector((0.25, -0.235, cz)), Vector((0.42, -0.12, cz)),
              Vector((0.48, -0.03, cz + 0.004)), gout + Vector((0.04, 0, -0.01)), gout]
    pg = bezier_pts(ctrl_g, n=140)
    tube_along("KabelMassa", pg, r_cab, m["rubber"], sides=18)
    empty("HS_KabelElektroda", tuple(pe[len(pe) // 2] + Vector((0, 0, 0.02))), size=0.01)
    empty("HS_KabelMassa", tuple(pg[int(len(pg) * 0.62)] + Vector((0, 0, 0.02))), size=0.01)

    # ---------------- lintasan arus untuk animasi ----------------
    el_top = loc + R @ Vector((0.222, 0, 0.0115))
    path_el = [p for p in pe] + [loc, el_top, tip_world]
    path_work = [tip_world, Vector((tip_world.x, y_b, top)), Vector((0.3, y_b, top)), Vector(clamp_at),
                 gout] + [p for p in reversed(pg)]
    data = {
        "note": "Koordinat glTF (Y-atas). 'kabelA' = soket A (kiri) -> ujung elektroda; 'kabelB' = ujung elektroda -> benda kerja -> soket B.",
        "kabelA": [to_yup(p) for p in path_el[::2]] + [to_yup(tip_world)],
        "kabelB": [to_yup(p) for p in path_work[:5]] + [to_yup(p) for p in path_work[5::2]],
        "busur": to_yup(tip_world),
    }
    with open(os.path.join(OUT_DIR, "smaw_setup_paths.json"), "w") as f:
        json.dump(data, f)
    export("smaw_setup.glb")


if __name__ == "__main__":
    build()
