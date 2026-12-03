"""Peralatan GMAW / FCAW (MIG/MAG).

mig_setup.glb : mesin MIG dengan kompartemen wire feeder terbuka (Spool, RollAtas, RollBawah),
                tabung gas + regulator/flowmeter, selang gas, kabel torch, torch MIG, klem massa,
                benda kerja di meja las.  + mig_paths.json (lintasan kawat & gas untuk animasi)
mig_gun.glb   : torch MIG dengan animasi "Bongkar" (nozzle, contact tip, diffuser, leher, gagang, liner)
wires.glb     : potongan kawat solid (GMAW) vs kawat berinti fluks (FCAW)
"""
import json
import math
import os

import bpy
from mathutils import Euler, Vector

from lib import (OUT_DIR, bead, bezier_pts, box, boolean, cyl, empty, export, hexc, join, key_loc_rot, lathe, mat,
                 reset, sphere, text_mesh, to_yup, torus, tube_along)
from model_machine import ground_clamp
from palette import M

PI = math.pi


def mats(m):
    m.update(
        blue=mat("CatMIG", hexc("#1d5fbf"), metallic=0.35, roughness=0.32, coat=0.6),
        wirecu=mat("KawatTembaga", hexc("#c98a4b"), metallic=1.0, roughness=0.3),
        spoolp=mat("SpoolPlastik", hexc("#2b2f36"), metallic=0.1, roughness=0.5),
        cyl=mat("TabungGas", hexc("#3f4a56"), metallic=0.6, roughness=0.4),
        cylshoulder=mat("BahuTabung", hexc("#22a06b"), metallic=0.4, roughness=0.4),
        hose=mat("SelangGas", hexc("#1f7a4d"), metallic=0.0, roughness=0.6),
        glass=mat("Kaca", hexc("#dbeafe"), metallic=0.0, roughness=0.05, alpha=0.35),
        gaugeface=mat("MukaManometer", hexc("#f5f5f4"), roughness=0.4),
        led_cyan=mat("AngkaBiru", hexc("#38bdf8"), emission=hexc("#38bdf8"), strength=6.0),
        flux_core=mat("IntiFluks", hexc("#7a6a52"), metallic=0.1, roughness=0.95),
    )
    return m


# ------------------------------------------------------------------ torch ----
def make_gun(m, root, straight=False):
    """Torch MIG. Lokal: gagang sepanjang +X mulai x=0 (masuk kabel).
    straight=True -> semua bagian sebaris di sumbu X (untuk animasi bongkar)."""
    parts = {}
    prof = [(0.0, 0.0), (0.0, 0.016), (0.03, 0.019), (0.09, 0.02), (0.14, 0.017), (0.16, 0.012), (0.16, 0.0)]
    g = lathe("g", prof, m["plastic"], seg=36)
    grip = [torus(f"gr{i}", 0.0196, 0.0015, loc=(0.04 + i * 0.016, 0, 0), rot=(0, PI / 2, 0), material=m["rubber"],
                  seg=36, sseg=8) for i in range(5)]
    parts["Gagang"] = join("Gagang", [g] + grip, root)
    trig = box("Pelatuk", (0.03, 0.01, 0.014), loc=(0.07, 0, -0.022), material=m["insul_red"], bevel=0.003)
    trig.parent = root
    parts["Pelatuk"] = trig
    if straight:
        neck_pts = [(0.16, 0, 0), (0.27, 0, 0)]
        tip_end = Vector((0.27, 0, 0))
        d = Vector((1, 0, 0))
    else:
        neck_pts = bezier_pts([(0.16, 0, 0), (0.2, 0, -0.004), (0.24, 0, -0.035), (0.262, 0, -0.075)], n=24)
        tip_end = Vector(neck_pts[-1])
        d = (Vector(neck_pts[-1]) - Vector(neck_pts[-2])).normalized()
    parts["Leher"] = tube_along("Leher", neck_pts, 0.0085, m["plastic"], root, sides=20)

    q = Vector((0, 0, 1)).rotation_difference(d)

    def along(name, obj_list, offset):
        o = join(name, obj_list, root)
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = q
        o.location = tip_end + d * offset
        return o

    # komponen ujung, dibuat sepanjang sumbu Z lokal lalu diputar ke arah d
    dif = [cyl("d1", 0.0075, 0.022, loc=(0, 0, 0.011), material=m["brass"], verts=24),
           cyl("d2", 0.0082, 0.004, loc=(0, 0, 0.004), material=m["brass"], verts=24)]
    for k in range(6):
        a = 2 * PI * k / 6
        dif.append(cyl(f"dh{k}", 0.0012, 0.003, loc=(0.0075 * math.cos(a), 0.0075 * math.sin(a), 0.014),
                       rot=(0, PI / 2, a), material=m["steel_dark"], verts=8))
    parts["Diffuser"] = along("Diffuser", dif, 0.0)
    tip = [cyl("t1", 0.0035, 0.03, loc=(0, 0, 0.033), material=m["copper"], verts=20, r2=0.0028),
           cyl("t2", 0.0045, 0.008, loc=(0, 0, 0.022), material=m["copper"], verts=6)]
    parts["ContactTip"] = along("ContactTip", tip, 0.0)
    noz = lathe("nz", [(0.0, 0.0105), (0.04, 0.0105), (0.052, 0.008), (0.052, 0.0068), (0.04, 0.0092), (0.0, 0.0092)],
                m["copper"], seg=36)
    # lathe sumbu X -> putar ke Z
    noz.rotation_euler = (0, -PI / 2, 0)
    noz.location = (0, 0, 0.004)
    parts["Nozzle"] = along("Nozzle", [noz], 0.0)
    wire = cyl("w", 0.0006, 0.06, loc=(0, 0, 0.04), material=m["wirecu"], verts=8)
    parts["Kawat"] = along("Kawat", [wire], 0.0)
    return parts, tip_end, d


# ------------------------------------------------------------------ mesin ----
def machine(m):
    root = empty("MesinMIG", (-0.3, 0.06, 0.0), size=0.05)
    W, D, H, z0 = 0.26, 0.55, 0.42, 0.014
    body = box("mb", (W, D, H), loc=(0, 0, z0 + H / 2), material=m["blue"], bevel=0.012, segs=3)
    cav = box("cav", (0.14, 0.4, 0.27), loc=(W / 2 - 0.05, 0.03, z0 + 0.26))
    cav.data.materials.append(m["paint_dark"])
    mod = body.modifiers.new("b", "BOOLEAN")
    mod.object = cav
    mod.solver = "EXACT"
    try:
        mod.material_mode = "TRANSFER"
    except Exception:
        pass
    from lib import apply_mods
    apply_mods(body)
    bpy.data.objects.remove(cav)
    parts = [body]
    fy = -D / 2 - 0.001
    parts.append(box("fp", (W - 0.03, 0.004, H - 0.05), loc=(0, fy, z0 + H / 2), material=m["paint_dark"], bevel=0.003))
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(cyl(f"ft{sx}{sy}", 0.015, z0, loc=(sx * 0.09, sy * 0.22, z0 / 2), material=m["rubber"]))
    # layar & teks
    for i, (val, unit, x) in enumerate((("22.5", "V", -0.06), ("8.0", "m/min", 0.06))):
        parts.append(box(f"lcd{i}", (0.085, 0.004, 0.035), loc=(x, fy - 0.002, z0 + 0.35), material=m["lcd"], bevel=0.002))
        parts.append(text_mesh(f"dg{i}", val, 0.022, loc=(x - 0.006, fy - 0.0043, z0 + 0.349), rot=(PI / 2, 0, 0),
                               material=m["led_cyan"], extrude=0.0003))
        parts.append(text_mesh(f"un{i}", unit, 0.008, loc=(x + 0.03, fy - 0.0043, z0 + 0.342), rot=(PI / 2, 0, 0),
                               material=m["led_cyan"], extrude=0.0002))
        parts.append(text_mesh(f"lb{i}", "VOLT" if i == 0 else "KAWAT", 0.0075, loc=(x, fy - 0.0035, z0 + 0.31),
                               rot=(PI / 2, 0, 0), material=m["white"], extrude=0.0002))
    parts.append(text_mesh("brand", "MIG/MAG 250", 0.018, loc=(0, fy - 0.0035, z0 + 0.395), rot=(PI / 2, 0, 0),
                           material=m["white"], extrude=0.0003))
    parts.append(text_mesh("proc", "GMAW 135  •  FCAW 136 / 114", 0.0065, loc=(0, fy - 0.0035, z0 + 0.155),
                           rot=(PI / 2, 0, 0), material=m["white"], extrude=0.0002))
    # soket euro + soket polaritas
    ex, ez = -0.06, z0 + 0.09
    parts.append(cyl("eu1", 0.022, 0.014, loc=(ex, fy - 0.006, ez), rot=(PI / 2, 0, 0), material=m["plastic"], bevel=0.003))
    parts.append(torus("eu2", 0.016, 0.003, loc=(ex, fy - 0.013, ez), rot=(PI / 2, 0, 0), material=m["brass"]))
    socks = {}
    for nm, sx, sym in (("P", 0.05, "+"), ("N", 0.1, "-")):
        parts.append(cyl(f"s{nm}", 0.015, 0.012, loc=(sx, fy - 0.005, ez), rot=(PI / 2, 0, 0), material=m["plastic"], bevel=0.002))
        parts.append(cyl(f"sb{nm}", 0.006, 0.004, loc=(sx, fy - 0.01, ez), rot=(PI / 2, 0, 0), material=m["brass"]))
        parts.append(box(f"sym{nm}h", (0.01, 0.001, 0.002), loc=(sx, fy - 0.0025, ez + 0.026), material=m["white"]))
        if sym == "+":
            parts.append(box(f"sym{nm}v", (0.002, 0.001, 0.01), loc=(sx, fy - 0.0025, ez + 0.026), material=m["white"]))
        socks[nm] = Vector((sx, fy - 0.01, ez))
    # kabel jumper polaritas (dari terminal torch ke soket +)
    jt = Vector((0.0, fy - 0.01, ez + 0.035))
    parts.append(cyl("jt", 0.007, 0.012, loc=tuple(jt), rot=(PI / 2, 0, 0), material=m["plastic"]))
    jp = bezier_pts([jt + Vector((0, -0.01, 0)), jt + Vector((0.02, -0.05, 0.005)), socks["P"] + Vector((0, -0.05, 0.0)),
                     socks["P"] + Vector((0, -0.012, 0))], n=24)
    parts.append(tube_along("jumper", jp, 0.0055, m["rubber_red"], sides=12))
    # gagang atas
    hp = bezier_pts([(0, -0.15, z0 + H), (0, -0.14, z0 + H + 0.04), (0, 0.14, z0 + H + 0.04), (0, 0.15, z0 + H)], n=30)
    parts.append(tube_along("hdl", hp, 0.011, m["rubber"], sides=16))
    join("MesinBody", parts, root)

    # spool & drive roll (di dalam rongga, sumbu X)
    sx = W / 2 - 0.06
    sp_c = Vector((sx, 0.09, z0 + 0.26))
    sp = [cyl("f1", 0.1, 0.004, loc=(-0.032, 0, 0), rot=(0, PI / 2, 0), material=m["spoolp"], verts=48),
          cyl("f2", 0.1, 0.004, loc=(0.032, 0, 0), rot=(0, PI / 2, 0), material=m["spoolp"], verts=48),
          cyl("wd", 0.085, 0.06, rot=(0, PI / 2, 0), material=m["wirecu"], verts=48),
          cyl("hb", 0.026, 0.07, rot=(0, PI / 2, 0), material=m["steel_dark"], verts=24)]
    for k in range(4):
        a = PI / 2 * k
        sp.append(box(f"sk{k}", (0.004, 0.012, 0.05), loc=(0.0345, 0.05 * math.cos(a), 0.05 * math.sin(a)),
                      rot=(a, 0, 0), material=m["white"]))
    spool = join("Spool", sp, root)
    spool.location = sp_c

    rz = z0 + 0.26
    ry = -0.12
    rb = join("RollBawah", [cyl("r", 0.016, 0.012, rot=(0, PI / 2, 0), material=m["steel"], verts=32, bevel=0.0015),
                            torus("rg", 0.016, 0.0012, rot=(0, PI / 2, 0), material=m["steel_dark"], seg=32, sseg=6)], root)
    rb.location = (sx, ry, rz - 0.0162)
    ra = join("RollAtas", [cyl("r", 0.016, 0.012, rot=(0, PI / 2, 0), material=m["steel"], verts=32, bevel=0.0015)], root)
    ra.location = (sx, ry, rz + 0.0162)
    drive = [box("plate", (0.006, 0.12, 0.09), loc=(sx - 0.012, ry, rz), material=m["steel_dark"], bevel=0.002),
             box("arm", (0.012, 0.07, 0.012), loc=(sx, ry + 0.01, rz + 0.04), material=m["insul_yellow"], bevel=0.002),
             cyl("knob", 0.008, 0.03, loc=(sx, ry + 0.035, rz + 0.055), material=m["insul_red"], verts=16, bevel=0.002),
             cyl("inlet", 0.003, 0.05, loc=(sx, ry + 0.05, rz), rot=(PI / 2, 0, 0), material=m["brass"], verts=12),
             cyl("outlet", 0.0035, 0.06, loc=(sx, ry - 0.05, rz), rot=(PI / 2, 0, 0), material=m["brass"], verts=12)]
    join("DriveUnit", drive, root)
    # kawat dari spool ke roll
    wpath = [(sx, sp_c.y - 0.06, sp_c.z + 0.06), (sx, ry + 0.08, rz + 0.01), (sx, ry + 0.03, rz), (sx, ry - 0.08, rz)]
    tube_along("KawatSpool", bezier_pts(wpath, n=20), 0.0009, m["wirecu"], root, sides=8)

    base = Vector(root.location)
    for name, loc in {
        "HS_Mesin": (0, 0.0, z0 + H + 0.08), "HS_Volt": (-0.06, fy - 0.02, z0 + 0.25),
        "HS_WFS": (0.06, fy - 0.02, z0 + 0.25), "HS_Spool": (W / 2 + 0.01, 0.09, z0 + 0.37),
        "HS_Roll": (W / 2 + 0.01, ry, rz + 0.04), "HS_Euro": (ex, fy - 0.04, ez - 0.03),
        "HS_Polaritas": (0.075, fy - 0.05, ez + 0.05),
    }.items():
        empty(name, loc, root, size=0.01)
    # knob
    for name, x in (("KnobVolt", -0.06), ("KnobWFS", 0.06)):
        k = join(name, [cyl("kb", 0.02, 0.018, rot=(PI / 2, 0, 0), material=m["plastic"], verts=24, bevel=0.003),
                        box("kp", (0.003, 0.003, 0.012), loc=(0, -0.0095, 0.007), material=m["insul_yellow"])], root)
        k.location = (x, fy - 0.011, z0 + 0.25)
    return {
        "euro": base + Vector((ex, fy - 0.014, ez)), "neg": base + socks["N"], "spool": base + sp_c,
        "roll": base + Vector((sx, ry, rz)), "back": base + Vector((0.05, D / 2, z0 + 0.12)), "W": W, "D": D,
    }


def gas_cylinder(m, at):
    root = empty("TabungGas", at, size=0.05)
    Hc, R = 0.72, 0.1
    parts = [cyl("c", R, Hc - R, loc=(0, 0, (Hc - R) / 2), material=m["cyl"], verts=40),
             sphere("s", R, loc=(0, 0, Hc - R), scale=(1, 1, 0.8), material=m["cylshoulder"], seg=40, rings=16),
             cyl("neck", 0.025, 0.04, loc=(0, 0, Hc - R + 0.09), material=m["cylshoulder"], verts=24)]
    join("Tabung", parts, root)
    vz = Hc - R + 0.12
    reg = [cyl("v", 0.018, 0.05, loc=(0, 0, vz), material=m["brass"], verts=20),
           cyl("vh", 0.022, 0.008, loc=(0, 0, vz + 0.03), material=m["insul_red"], verts=20, bevel=0.002),
           cyl("rb", 0.024, 0.05, loc=(0, -0.035, vz), rot=(PI / 2, 0, 0), material=m["chrome"], verts=24, bevel=0.003),
           cyl("gd", 0.026, 0.012, loc=(0.0, -0.065, vz + 0.035), rot=(PI / 2, 0, 0), material=m["chrome"], verts=24, bevel=0.002),
           cyl("gf", 0.022, 0.002, loc=(0.0, -0.0715, vz + 0.035), rot=(PI / 2, 0, 0), material=m["gaugeface"], verts=24),
           box("nd", (0.002, 0.001, 0.016), loc=(0.004, -0.073, vz + 0.04), rot=(0, 0.6, 0), material=m["insul_red"])]
    # flowmeter tabung kaca + bola
    fz = vz + 0.01
    reg += [cyl("fm", 0.009, 0.09, loc=(0.04, -0.06, fz + 0.03), material=m["glass"], verts=20),
            cyl("fmb", 0.011, 0.012, loc=(0.04, -0.06, fz - 0.018), material=m["chrome"], verts=20),
            cyl("fmt", 0.011, 0.012, loc=(0.04, -0.06, fz + 0.078), material=m["chrome"], verts=20),
            sphere("ball", 0.005, loc=(0.04, -0.06, fz + 0.03), material=m["insul_red"], seg=12, rings=8),
            box("arm", (0.04, 0.012, 0.012), loc=(0.02, -0.055, fz - 0.018), material=m["chrome"], bevel=0.002)]
    join("Regulator", reg, root)
    empty("HS_Tabung", (0, -R - 0.01, 0.35), root, 0.01)
    empty("HS_Regulator", (0.02, -0.09, vz + 0.06), root, 0.01)
    return Vector(at) + Vector((0.04, -0.06, fz - 0.03))


def build_setup():
    reset()
    m = mats(M())
    table = [box("t_top", (1.15, 0.7, 0.03), loc=(0, 0.04, -0.015), material=m["table"], bevel=0.004)]
    for i in range(8):
        table.append(box(f"t_slot{i}", (0.012, 0.64, 0.002), loc=(-0.05 + i * 0.075, 0.04, 0.0005), material=m["steel_dark"]))
    join("MejaLas", table)
    mach = machine(m)
    gas_out = gas_cylinder(m, (-0.6, 0.02, 0.0))
    # selang gas: regulator -> belakang mesin
    hose = bezier_pts([gas_out, gas_out + Vector((0.0, 0.0, -0.08)), Vector((-0.58, 0.2, 0.3)),
                       Vector((-0.42, 0.4, 0.14)), mach["back"] + Vector((0, 0.05, 0)), mach["back"]], n=60)
    tube_along("SelangGas", hose, 0.004, m["hose"], sides=10)
    empty("HS_Selang", tuple(hose[len(hose) // 2] + Vector((0, 0, 0.02))), size=0.01)

    # benda kerja + manik (las GMAW bersih, tanpa terak)
    pz0, pt = 0.03, 0.006
    pc = Vector((0.2, -0.05, pz0 + pt / 2))
    wp = [box("w_plate", (0.3, 0.15, pt), loc=tuple(pc), material=m["mill"], bevel=0.0008, segs=1)]
    for sx in (-0.09, 0.07):
        wp.append(box(f"w_sup{sx}", (0.04, 0.16, pz0), loc=(pc.x + sx, pc.y, pz0 / 2), material=m["steel_dark"], bevel=0.002))
    join("BendaKerja", wp)
    top = pz0 + pt
    x0, x1 = 0.08, 0.19
    bead("ManikLas", (x0, pc.y, top), (x1, pc.y, top), 0.009, 0.0024, m["weld"], ripple=0.45)
    sphere("KawahPanas", 0.0045, loc=(x1 + 0.003, pc.y, top + 0.0004), scale=(1, 1, 0.35),
           material=mat("LogamCairMIG", hexc("#ffb347"), emission=hexc("#ff7a00"), strength=8.0))
    empty("HS_Benda", (0.3, pc.y + 0.05, top + 0.01), size=0.01)

    # torch di atas ujung manik, mendorong (push) 10°
    groot = empty("TorchMIG", size=0.03)
    parts, tip_end, d = make_gun(m, groot)
    R = Euler((0, math.radians(-8), math.radians(-30)), "XYZ").to_matrix()
    nozzle_local = tip_end + d * 0.052
    wire_tip_world = Vector((x1 + 0.004, pc.y, top + 0.0))
    target = wire_tip_world - (R @ (d * 0.06)) * 0.25
    loc = target - R @ nozzle_local
    groot.location = loc
    groot.rotation_euler = Euler((0, math.radians(-8), math.radians(-30)), "XYZ")
    back = loc + R @ Vector((-0.0, 0, 0))
    bdir = (R @ Vector((-1, 0, 0))).normalized()
    empty("HS_Torch", tuple(loc + R @ Vector((0.08, 0, 0.04))), size=0.01)
    nz_w = loc + R @ (tip_end + d * 0.03)
    empty("HS_Nozzle", tuple(nz_w + Vector((0.0, -0.02, 0.01))), size=0.01)

    # kabel torch: euro -> torch
    e = mach["euro"]
    ctrl = [e, e + Vector((0, -0.05, -0.02)), Vector((e.x, e.y - 0.12, 0.012)), Vector((-0.12, -0.3, 0.012)),
            Vector((-0.06, -0.16, 0.014)), back + bdir * 0.2 + Vector((0, 0, -0.08)), back + bdir * 0.06, back]
    tc = bezier_pts(ctrl, n=140)
    tube_along("KabelTorch", tc, 0.011, m["rubber"], sides=18)
    empty("HS_KabelTorch", tuple(tc[len(tc) // 2] + Vector((0, 0, 0.025))), size=0.01)

    # klem massa + kabel ke soket "-"
    clamp_at = (0.35, pc.y, top - pt / 2)
    gout = ground_clamp(m, clamp_at)
    n = mach["neg"]
    g = bezier_pts([n, n + Vector((0, -0.05, -0.03)), Vector((n.x + 0.02, n.y - 0.1, 0.009)), Vector((0.1, -0.36, 0.009)),
                    Vector((0.45, -0.25, 0.009)), Vector((0.52, -0.06, 0.012)), gout + Vector((0.04, 0, -0.01)), gout], n=120)
    tube_along("KabelMassa", g, 0.0085, m["rubber"], sides=16)

    # lintasan animasi
    sp = mach["spool"]
    roll = mach["roll"]
    wire_path = [sp + Vector((0, -0.06, 0.06)), roll + Vector((0, 0.04, 0)), roll, roll + Vector((0, -0.08, 0)),
                 e + Vector((0.1, 0.05, 0.1)), e] + tc[::4] + [back, loc + R @ (tip_end), wire_tip_world]
    gas_path = hose[::3] + [mach["back"] + Vector((0, -0.2, 0.05)), e] + tc[::4] + [back, loc + R @ (tip_end + d * 0.05)]
    with open(os.path.join(OUT_DIR, "mig_paths.json"), "w") as f:
        json.dump({"kawat": [to_yup(p) for p in wire_path], "gas": [to_yup(p) for p in gas_path],
                   "busur": to_yup(wire_tip_world)}, f)
    export("mig_setup.glb")


def build_gun():
    reset()
    m = mats(M())
    root = empty("TorchMIG", size=0.03)
    parts, tip_end, d = make_gun(m, root, straight=True)
    liner = tube_along("Liner", [(-0.12, 0, 0), (0.0, 0, 0)], 0.0035, m["steel_dark"], root, sides=12)
    cable = tube_along("KabelTorch", bezier_pts([(0.0, 0, 0), (-0.06, 0, -0.005), (-0.14, 0, -0.03)], n=20), 0.011,
                       m["rubber"], root, sides=18)
    parts["Liner"] = liner
    parts["KabelTorch"] = cable
    hs = {"Gagang": (0.08, 0, 0.03), "Pelatuk": (0.07, 0, -0.04), "Leher": (0.22, 0, 0.02), "Diffuser": (0.285, 0, 0.018),
          "ContactTip": (0.305, 0, -0.012), "Nozzle": (0.31, 0, 0.02), "Kawat": (0.335, 0, -0.008), "Liner": (-0.06, 0, 0.012)}
    for k, loc in hs.items():
        o = bpy.data.objects[k]
        empty(f"HS_{k}", tuple(o.matrix_basis.inverted() @ Vector(loc)), o, size=0.004)
    sc = bpy.context.scene
    sc.name = "BongkarTorch"
    sc.frame_start, sc.frame_end = 1, 60
    moves = {"Nozzle": (0.16, 0, 0), "ContactTip": (0.11, 0, 0.0), "Diffuser": (0.06, 0, 0), "Kawat": (0.2, 0, -0.03),
             "Pelatuk": (0, 0, -0.04), "Liner": (-0.09, 0, -0.04), "KabelTorch": (-0.12, 0, 0), "Gagang": (-0.04, 0, 0)}
    for name, dv in moves.items():
        o = bpy.data.objects[name]
        start = tuple(o.location)
        key_loc_rot(o, 1, loc=start)
        key_loc_rot(o, 60, loc=(start[0] + dv[0], start[1] + dv[1], start[2] + dv[2]))
    export("mig_gun.glb", animations=True)


def build_wires():
    reset()
    m = mats(M())
    root = empty("Kawat", size=0.01)
    # skala 10x agar terlihat: kawat Ø1,2 mm -> 12 mm
    L = 0.12
    # solid (GMAW)
    s = cyl("Kawat_Solid", 0.006, L, loc=(L / 2, 0.03, 0), rot=(0, PI / 2, 0), material=m["wirecu"], verts=40)
    s.parent = root
    # tubular (FCAW): selubung + inti fluks, dengan potongan
    sheath = cyl("sh", 0.006, L, loc=(L / 2, -0.03, 0), rot=(0, PI / 2, 0), material=m["steel"], verts=40)
    inner = cyl("in", 0.0043, L + 0.01, loc=(L / 2, -0.03, 0), rot=(0, PI / 2, 0), verts=40)
    boolean(sheath, inner)
    cut = box("cut", (0.05, 0.02, 0.02), loc=(L - 0.025, -0.03 - 0.01, 0.01))
    boolean(sheath, cut)
    core = cyl("cr", 0.0043, L, loc=(L / 2, -0.03, 0), rot=(0, PI / 2, 0), material=m["flux_core"], verts=32)
    cut2 = box("cut2", (0.05, 0.02, 0.02), loc=(L - 0.025, -0.03 - 0.01, 0.0106))
    boolean(core, cut2)
    grains = []
    import random
    random.seed(3)
    for i in range(90):
        x = L - random.uniform(0.003, 0.047)
        if i % 2:
            loc = (x, -0.0302 - random.uniform(0, 0.004), 0.0102 - 0.01 + random.uniform(0.0, 0.0004))
        else:
            loc = (x, -0.0302, random.uniform(0.0004, 0.004))
        grains.append(sphere("gr", random.uniform(0.0003, 0.0007), loc=loc,
                             material=random.choice([m["flux_core"], m["white"], m["steel_dark"]]), seg=6, rings=4))
    join("Kawat_Fluks", [sheath, core] + grains, root)
    for k, loc in {"HS_Solid": (0.06, 0.03, 0.009), "HS_Selubung": (0.03, -0.03, 0.009),
                   "HS_Inti": (L - 0.02, -0.035, 0.004)}.items():
        empty(k, loc, root, size=0.003)
    export("wires.glb")


def build():
    build_setup()
    build_gun()
    build_wires()


if __name__ == "__main__":
    build()
