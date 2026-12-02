"""Animasi prosedur pengelasan sambungan (sesuai bahan praktikum RPS: pelat strip 9 mm & 6 mm x 3").

butt_procedure.glb : butt joint single-V 60°, t = 9 mm, rf = 1,5 mm, celah 2,5 mm
                     bevel -> fit-up -> las ikat -> root -> hot pass -> filler -> capping
tee_procedure.glb  : tee joint 2F pelat 6 mm, fillet 3 pass (kaki ±8 mm)
                     susun -> las ikat -> pass 1 -> pass 2 -> pass 3
procedure_steps.json : frame awal/akhir setiap langkah (dipakai web untuk memutar per langkah)

Satuan mm; root diskalakan 0,001. Manik "tumbuh" sepanjang sambungan lewat animasi skala X.
"""
import json
import math
import os

import bpy
from mathutils import Vector

from lib import (OUT_DIR, box, cyl, empty, export, fillet_profile, hexc, join, mat, reset, sphere, sweep_profile)

X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
NY = (0, -1, 0)
FPS = 30
L = 200  # panjang benda uji (mm)


def set_origin(obj, p):
    p = Vector(p)
    for v in obj.data.vertices:
        v.co -= p
    obj.location = obj.location + p


def hide_until(obj, f_show, f_grow_end=None, axis="x"):
    """Objek tak terlihat sampai f_show, lalu tumbuh (skala sumbu X, atau seragam) hingga f_grow_end."""
    tiny = 0.001
    obj.scale = (tiny, tiny, tiny)
    obj.keyframe_insert("scale", frame=1)
    obj.keyframe_insert("scale", frame=f_show - 1)
    obj.scale = (tiny, 1, 1) if axis == "x" else (tiny, tiny, tiny)
    obj.keyframe_insert("scale", frame=f_show)
    obj.scale = (1, 1, 1)
    obj.keyframe_insert("scale", frame=f_grow_end or f_show + 1)


def mats():
    return dict(
        plate=mat("PelatUji", hexc("#8a939e"), metallic=0.8, roughness=0.42),
        bevel=mat("MukaBevel", hexc("#c3cad2"), metallic=0.95, roughness=0.25),
        tack=mat("LasIkat", hexc("#a855f7"), metallic=0.5, roughness=0.35),
        p1=mat("PassRoot", hexc("#ef4444"), metallic=0.5, roughness=0.35),
        p2=mat("PassHot", hexc("#f97316"), metallic=0.5, roughness=0.35),
        p3=mat("PassFill", hexc("#facc15"), metallic=0.5, roughness=0.35),
        p4=mat("PassCap", hexc("#cbd5e1"), metallic=0.95, roughness=0.28),
        flux=mat("FluksE", hexc("#cfc8b8"), roughness=0.85),
        core=mat("IntiE", hexc("#c3c7cc"), metallic=1.0, roughness=0.3),
        arc=mat("BusurE", hexc("#dbeafe"), emission=hexc("#bfdbfe"), strength=25.0),
    )


def electrode(m, root, direction):
    """Elektroda Ø2,6 dengan origin di ujung busur. direction = arah dari ujung ke pegangan."""
    d = Vector(direction).normalized()
    length = 140
    c = cyl("e_flux", 2.1, length, material=m["flux"], verts=16)
    core = cyl("e_core", 1.3, length + 4, material=m["core"], verts=12)
    for o in (c, core):
        o.location = (0, 0, length / 2 + 1.5)
    glow = sphere("e_arc", 2.6, loc=(0, 0, 0), material=m["arc"], seg=12, rings=8)
    e = join("Elektroda", [c, core, glow], root)
    # putar sumbu Z ke arah d
    e.rotation_mode = "QUATERNION"
    e.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    return e


def run_electrode(e, passes):
    """passes: [(f0, f1, p0, p1)] — elektroda terlihat & bergerak hanya selama pass."""
    tiny = (0.001, 0.001, 0.001)
    e.scale = tiny
    e.location = passes[0][2]
    e.keyframe_insert("scale", frame=1)
    e.keyframe_insert("location", frame=1)
    for f0, f1, p0, p1 in passes:
        e.scale = tiny
        e.location = p0
        e.keyframe_insert("scale", frame=f0 - 1)
        e.keyframe_insert("location", frame=f0 - 1)
        e.scale = (1, 1, 1)
        e.keyframe_insert("scale", frame=f0)
        e.keyframe_insert("location", frame=f0)
        e.location = p1
        e.keyframe_insert("location", frame=f1)
        e.keyframe_insert("scale", frame=f1)
        e.scale = tiny
        e.keyframe_insert("scale", frame=f1 + 1)


def prep_scene(end, name):
    sc = bpy.context.scene
    sc.name = name
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, end
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"


# ============================================================== BUTT JOINT ====
def build_butt():
    reset()
    m = mats()
    root = empty("ButtJoint", size=20)
    root.scale = (0.001, 0.001, 0.001)
    t, rf, g, W = 9.0, 1.5, 2.5, 75.0
    tan = math.tan(math.radians(30))
    w = lambda v: g / 2 + max(0.0, v - rf) * tan  # setengah lebar alur pada tinggi v

    steps = {"bevel": (1, 20), "fitup": (20, 45), "tack": (45, 65), "root": (70, 120), "hot": (125, 165),
             "fill": (170, 215), "cap": (220, 275)}
    END = 285
    prep_scene(END, "ProsedurButt")

    # pelat (profil u = Y melintang, v = Z ke atas), panjang sepanjang X
    for s, name in ((1, "PelatKanan"), (-1, "PelatKiri")):
        prof = [(g / 2, 0), (g / 2 + W, 0), (g / 2 + W, t), (w(t), t), (g / 2, rf)]
        prof = [(s * u, v) for u, v in prof]
        if s < 0:
            prof = prof[::-1]
        p = sweep_profile(name, prof, (-L / 2, 0, 0), (L / 2, 0, 0), Y, Z, m["plate"], parent=root, smooth_angle=5)
        # fit-up: pelat datang dari jauh
        p.location = (0, s * 28, 0)
        p.keyframe_insert("location", frame=steps["fitup"][0])
        p.location = (0, 0, 0)
        p.keyframe_insert("location", frame=steps["fitup"][1])

    def layer(v0, v1, bottom_bulge=0.0, cap=0.0, n=4):
        vs = [v0 + (v1 - v0) * i / n for i in range(n + 1)]
        right = [(w(v), v) for v in vs]
        top = []
        if cap:
            hw = w(v1) + 1.6
            top = [(hw - 2 * hw * i / 14, v1 + cap * math.sin(math.pi * i / 14)) for i in range(15)]
        left = [(-w(v), v) for v in reversed(vs)]
        bottom = []
        if bottom_bulge:
            hb = g / 2 + 0.8
            bottom = [(-hb + 2 * hb * i / 10, -bottom_bulge * math.sin(math.pi * i / 10)) for i in range(1, 10)]
        return right + top + left + bottom

    passes = [
        ("Pass1_Root", layer(0, 2.6, bottom_bulge=1.2), m["p1"], "root", 2.6),
        ("Pass2_Hot", layer(2.6, 4.6), m["p2"], "hot", 4.6),
        ("Pass3_Fill", layer(4.6, 7.0), m["p3"], "fill", 7.0),
        ("Pass4_Cap", layer(7.0, t, cap=1.6), m["p4"], "cap", t + 1.6),
    ]
    e_passes = []
    for name, prof, mm, key, top in passes:
        o = sweep_profile(name, prof, (-L / 2 + 1, 0, 0), (L / 2 - 1, 0, 0), Y, Z, mm, parent=root, smooth_angle=40)
        set_origin(o, (-L / 2 + 1, 0, 0))
        f0, f1 = steps[key]
        hide_until(o, f0, f1)
        e_passes.append((f0, f1, Vector((-L / 2 + 2, 0, top + 2.5)), Vector((L / 2 - 2, 0, top + 2.5))))

    # las ikat di kedua ujung (bagian dari root)
    for i, xc in enumerate((-L / 2 + 14, L / 2 - 14)):
        tk = sweep_profile(f"LasIkat{i + 1}", layer(0, 2.4, bottom_bulge=0.8), (xc - 8, 0, 0), (xc + 8, 0, 0), Y, Z,
                           m["tack"], parent=root)
        set_origin(tk, (xc, 0, 1))
        hide_until(tk, steps["tack"][0] + 6 * i, steps["tack"][0] + 6 * i + 8, axis="all")

    el = electrode(m, root, (math.sin(math.radians(15)), 0, math.cos(math.radians(15))))
    run_electrode(el, e_passes)
    for name, loc in {"HS_Bevel": (60, 7, 7), "HS_Root": (-60, 0, -2), "HS_Cap": (40, 0, 11.5),
                      "HS_Celah": (-L / 2 - 2, 0, 1)}.items():
        empty(name, loc, root, size=3)
    export("butt_procedure.glb", animations=True)
    return {"end": END, "steps": steps}


# ============================================================== TEE JOINT ====
def build_tee():
    reset()
    m = mats()
    root = empty("TeeJoint", size=20)
    root.scale = (0.001, 0.001, 0.001)
    t = 6.0
    steps = {"susun": (1, 40), "tack": (42, 62), "p1": (70, 120), "p2": (128, 173), "p3": (181, 226)}
    END = 236
    prep_scene(END, "ProsedurTee")

    box("PelatDasar", (L, 75, t), loc=(0, 0, -t / 2), material=m["plate"], parent=root, bevel=0.3, segs=1)
    web = box("PelatBadan", (L, t, 75), loc=(0, 0, 37.5), material=m["plate"], parent=root, bevel=0.3, segs=1)
    web.location = (0, 0, 37.5 + 45)
    web.keyframe_insert("location", frame=10)
    web.location = (0, 0, 37.5)
    web.keyframe_insert("location", frame=steps["susun"][1])

    c = t / 2  # sudut las di y = +3, z = 0 ; u = +Y, v = +Z
    p1 = fillet_profile(5.0)
    b = 0.12 * 5 * 0.707
    mid1 = (2.5 + b, 2.5 + b)
    p2 = [(4.6, 0), (9.0, 0)] + [(9.0 - 4.2 * s + 0.6 * math.sin(math.pi * s), 4.6 * s + 0.6 * math.sin(math.pi * s))
                                 for s in [i / 8 for i in range(1, 9)]] + [mid1]
    p3 = [mid1, (4.8 + 0.6, 4.6 + 0.4)] + [(4.8 * (1 - s) + 0.7 * math.sin(math.pi * s), 4.6 + 4.6 * s + 0.7 * math.sin(math.pi * s))
                                          for s in [i / 8 for i in range(1, 9)]] + [(0, 4.6)]
    defs = [("Pass1", p1, m["p1"], "p1"), ("Pass2", p2, m["p2"], "p2"), ("Pass3", p3, m["p3"], "p3")]
    e_passes = []
    tips = {"p1": (2.4, 2.4), "p2": (6.0, 2.2), "p3": (3.2, 6.6)}
    for name, prof, mm, key in defs:
        o = sweep_profile(name, prof, (-L / 2 + 1, c, 0), (L / 2 - 1, c, 0), Y, Z, mm, parent=root, smooth_angle=40)
        set_origin(o, (-L / 2 + 1, c, 0))
        f0, f1 = steps[key]
        hide_until(o, f0, f1)
        u, v = tips[key]
        d = Vector((0, 0.707, 0.707))
        tip = Vector((0, c + u, v)) + d * 3.0
        e_passes.append((f0, f1, tip + Vector((-L / 2 + 2, 0, 0)), tip + Vector((L / 2 - 2, 0, 0))))

    # las ikat di kedua ujung, di sisi belakang
    for i, xc in enumerate((-L / 2 + 10, L / 2 - 10)):
        tk = sweep_profile(f"LasIkat{i + 1}", fillet_profile(4.0), (xc - 8, -c, 0), (xc + 8, -c, 0), NY, Z, m["tack"],
                           parent=root)
        set_origin(tk, (xc, -c, 1))
        hide_until(tk, steps["tack"][0] + 6 * i, steps["tack"][0] + 6 * i + 8, axis="all")

    dvec = Vector((math.sin(math.radians(12)), 0.69, 0.69))
    el = electrode(m, root, dvec)
    run_electrode(el, e_passes)
    for name, loc in {"HS_Akar": (-70, c + 1, 1), "HS_Kaki": (40, c + 9.5, 0.5), "HS_Badan": (60, 0, 70)}.items():
        empty(name, loc, root, size=3)
    export("tee_procedure.glb", animations=True)
    return {"end": END, "steps": steps}


def build():
    data = {"fps": FPS, "butt": build_butt(), "tee": build_tee()}
    with open(os.path.join(OUT_DIR, "procedure_steps.json"), "w") as f:
        json.dump(data, f)


if __name__ == "__main__":
    build()
