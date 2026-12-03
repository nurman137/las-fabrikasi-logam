"""Elektroda terbungkus (covered electrode) E7018 Ø3,2 mm dengan potongan (cutaway).

Diperbesar 1:1 (meter). Sumbu panjang = X.
Hotspot: HS_Pegangan, HS_Kode, HS_Fluks, HS_Inti, HS_Ujung
"""
import math

import bmesh  # noqa: F401
from lib import box, boolean, cyl, empty, export, hexc, join, mat, reset, text_mesh
from palette import M


def bend_to_cylinder(obj, r):
    """Tekuk mesh teks (bidang XY, tebal ke +Z) agar menempel pada silinder sumbu X."""
    for v in obj.data.vertices:
        y, z = v.co.y, v.co.z
        a = y / r
        rr = r + z
        v.co.y = rr * math.sin(a)
        v.co.z = rr * math.cos(a)


def build():
    reset()
    m = M()
    ink = mat("TintaKode", hexc("#1e3a8a"), roughness=0.6)
    root = empty("Elektroda_E7018", size=0.02)
    L, rc, rf, bare = 0.35, 0.0016, 0.0027, 0.03
    rot = (0, math.pi / 2, 0)  # silinder bawaan sumbu Z -> X

    core = cyl("Inti", rc, L, loc=(L / 2, 0, 0), rot=rot, material=m["core"], verts=24, parent=root)

    flux_len = L - bare - 0.0015
    flux = cyl("Fluks", rf, flux_len, loc=(bare + flux_len / 2, 0, 0), rot=rot, material=m["flux"], verts=40)
    # potongan seperempat untuk memperlihatkan kawat inti
    cut = box("cut", (0.07, 0.01, 0.01), loc=(0.255, -0.005, 0.005))
    boolean(flux, cut)
    # potong melintang di ujung pandang
    flux.parent = root

    # ujung busur: sedikit menghitam & membulat
    tip = cyl("UjungBusur", rf * 0.99, 0.006, loc=(L - 0.0045, 0, 0), rot=rot, material=m["flux_tip"],
              verts=40, r2=rf * 0.78, parent=root)

    # teks kode yang dicetak pada salutan
    t = text_mesh("KodeCetak", "E7018  3.2", 0.0026, loc=(0, 0, 0), material=ink, extrude=0.00008)
    bend_to_cylinder(t, rf + 0.00002)
    t.location = (bare + 0.03, 0, 0)
    t.parent = root

    # titik label
    for name, loc in {
        "HS_Pegangan": (0.012, 0, 0.004),
        "HS_Kode": (bare + 0.03, 0, 0.006),
        "HS_Fluks": (0.15, 0, 0.0065),
        "HS_Inti": (0.255, -0.001, 0.0035),
        "HS_Ujung": (L + 0.004, 0, 0.002),
    }.items():
        empty(name, loc, root, size=0.003)
    export("electrode.glb")


if __name__ == "__main__":
    build()
