"""Electrode holder (stang las) + elektroda, dengan animasi 'bongkar' (exploded view).

Bagian (nama node di glTF):
  Gagang, Badan, Tuas, Pegas, Pin, Elektroda, Kabel
Titik label (empty): HS_Gagang, HS_Tuas, HS_Pegas, HS_Rahang, HS_Pin, HS_Elektroda, HS_Kabel
"""
import math

from lib import (bead, box, cyl, empty, export, extrude_profile, helix, join, key_loc_rot,
                 lathe, reset, torus, tube_along, bezier_pts, sphere)
from palette import M


def electrode(m, parent=None, length=0.30, d_core=0.0032, d_flux=0.0052, bare=0.025):
    """Elektroda vertikal; origin di ujung pegangan (atas), memanjang ke -Z."""
    rc, rf = d_core / 2, d_flux / 2
    core = cyl("e_core", rc, length, loc=(0, 0, -length / 2), material=m["core"], verts=16)
    flux = cyl("e_flux", rf, length - bare - 0.002, loc=(0, 0, -bare - (length - bare - 0.002) / 2 - 0.001),
               material=m["flux"], verts=24)
    # ujung busur: fluks sedikit menjorok & menghitam
    tip = cyl("e_tip", rf * 0.98, 0.004, loc=(0, 0, -length + 0.003), material=m["flux_tip"], verts=24,
              r2=rf * 0.8)
    # cincin cetak kode di dekat pegangan
    band = cyl("e_band", rf * 1.01, 0.006, loc=(0, 0, -bare - 0.01), material=m["paint_dark"], verts=24)
    return join("Elektroda", [core, flux, tip, band], parent)


def make_holder(m, root, with_cable=True, with_hotspots=True):

    # ---------------- gagang berinsulasi (lathe sepanjang X) ----------------
    prof = [(0.0, 0.0), (0.0, 0.0125), (0.004, 0.0165), (0.02, 0.0185), (0.07, 0.0195),
            (0.11, 0.0185), (0.125, 0.0175), (0.13, 0.0155), (0.13, 0.0)]
    g = lathe("g_body", prof, m["rubber"])
    rings = [torus(f"g_ring{i}", 0.0193 - 0.0006 * abs(i - 3), 0.0016, loc=(0.03 + i * 0.013, 0, 0),
                   rot=(0, math.pi / 2, 0), material=m["insul_red"], seg=40, sseg=10) for i in range(6)]
    gagang = join("Gagang", [g] + rings, root)

    # ---------------- badan depan + rahang bawah ----------------
    prof2 = [(0.0, 0.0), (0.0, 0.0155), (0.03, 0.0145), (0.07, 0.0125), (0.085, 0.011), (0.085, 0.0)]
    b = lathe("b_body", prof2, m["insul_red"])
    b.location = (0.13, 0, 0)
    jaw_lo = box("b_jaw", (0.032, 0.022, 0.012), loc=(0.226, 0, 0.002), material=m["copper"], bevel=0.0015)
    groove = box("b_groove", (0.003, 0.024, 0.0025), loc=(0.222, 0, 0.0085), material=m["steel_dark"])
    shield_lo = box("b_shield", (0.05, 0.03, 0.012), loc=(0.222, 0, -0.008), material=m["insul_red"],
                    bevel=0.004)
    badan = join("Badan", [b, jaw_lo, groove, shield_lo], root)

    # ---------------- tuas + rahang atas ----------------
    lever_prof = [(0.075, 0.030), (0.085, 0.040), (0.15, 0.036), (0.215, 0.026), (0.252, 0.022),
                  (0.252, 0.012), (0.215, 0.015), (0.15, 0.024), (0.09, 0.027)]
    lever = extrude_profile("t_lever", lever_prof, 0.026, m["insul_red"], bevel=0.0035)
    jaw_up = box("t_jaw", (0.032, 0.02, 0.006), loc=(0.226, 0, 0.0145), material=m["copper"], bevel=0.001)
    grip = box("t_grip", (0.05, 0.028, 0.004), loc=(0.11, 0, 0.0385), material=m["rubber"], bevel=0.0018,
               rot=(0, math.radians(4), 0))
    tuas = join("Tuas", [lever, jaw_up, grip], root)
    # pivot tuas di pin agar rotasi realistis
    pivot = (0.165, 0, 0.022)
    for v in tuas.data.vertices:
        v.co.x -= pivot[0]
        v.co.z -= pivot[2]
    tuas.location = pivot

    # ---------------- pegas ----------------
    pegas = helix("Pegas", 0.0045, 0.0009, 0.016, 7, m["chrome"], root)
    pegas.location = (0.095, 0, 0.0145)

    # ---------------- pin engsel ----------------
    pin = cyl("p_pin", 0.0025, 0.034, rot=(math.pi / 2, 0, 0), material=m["chrome"], verts=20)
    caps = [cyl(f"p_cap{i}", 0.004, 0.002, loc=(0, s * 0.017, 0), rot=(math.pi / 2, 0, 0),
                material=m["chrome"], verts=20, bevel=0.0006) for i, s in enumerate((-1, 1))]
    pin_obj = join("Pin", [pin] + caps, root)
    pin_obj.location = pivot

    # ---------------- elektroda ----------------
    el = electrode(m, root)
    el.location = (0.222, 0, 0.0115)

    # ---------------- kabel + sepatu kabel ----------------
    boot = lathe("k_boot", [(0.0, 0.0), (0.0, 0.0145), (-0.035, 0.0105), (-0.035, 0.0)], m["rubber"])
    parts = [boot]
    if with_cable:
        pts = bezier_pts([(-0.03, 0, 0), (-0.09, 0, -0.004), (-0.15, 0.01, -0.03), (-0.2, 0.04, -0.08),
                          (-0.23, 0.07, -0.14)], n=60)
        parts.append(tube_along("k_cable", pts, 0.0085, m["rubber"], sides=18))
    kabel = join("Kabel", parts, root)
    out = dict(gagang=gagang, badan=badan, tuas=tuas, pegas=pegas, pin=pin_obj, el=el, kabel=kabel,
               pivot=pivot)
    if not with_hotspots:
        return out

    # ---------------- titik label ----------------
    hs = {
        "HS_Gagang": ((0.06, 0, -0.022), gagang),
        "HS_Tuas": ((0.12 - pivot[0], 0, 0.045 - pivot[2]), tuas),
        "HS_Pegas": ((0, 0, 0.018), pegas),
        "HS_Rahang": ((0.245, 0, 0.004), badan),
        "HS_Pin": ((0, 0.02, 0), pin_obj),
        "HS_Elektroda": ((0.006, 0, -0.18), el),
        "HS_Kabel": ((-0.12, 0.01, -0.02), kabel),
    }
    for name, (loc, parent) in hs.items():
        empty(name, loc, parent, size=0.005)
    return out


def build():
    reset()
    m = M()
    root = empty("ElectrodeHolder", size=0.05)
    p = make_holder(m, root)
    gagang, badan, tuas, pegas, pin_obj, el, kabel = (p[k] for k in
                                                      ("gagang", "badan", "tuas", "pegas", "pin", "el", "kabel"))

    # ---------------- animasi bongkar (frame 1 -> 60) ----------------
    import bpy
    sc = bpy.context.scene
    sc.name = "Bongkar"
    sc.render.fps = 30
    sc.frame_start, sc.frame_end = 1, 60
    moves = {
        gagang: (-0.1, 0, 0),
        tuas: (0.0, 0, 0.09),
        pegas: (0.0, 0, 0.055),
        pin_obj: (0.0, 0.08, 0.0),
        el: (0.04, 0, -0.1),
        kabel: (-0.22, 0, 0),
        badan: (0.0, 0, -0.025),
    }
    for obj, d in moves.items():
        start = tuple(obj.location)
        key_loc_rot(obj, 1, loc=start, rot=tuple(obj.rotation_euler))
        end = (start[0] + d[0], start[1] + d[1], start[2] + d[2])
        rot_end = (0, math.radians(-14), 0) if obj is tuas else tuple(obj.rotation_euler)
        key_loc_rot(obj, 60, loc=end, rot=rot_end)
    export("electrode_holder.glb", animations=True)


if __name__ == "__main__":
    build()
