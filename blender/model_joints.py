"""Lima jenis sambungan dasar (AWS A3.0 / ISO 17659): butt, tee, lap, corner, edge.

Setiap sambungan adalah node anak terpisah (Joint_Butt, Joint_Tee, ...) yang berpusat di titik asal
sehingga web cukup menampilkan salah satunya.
"""
import math

from lib import bead, box, empty, export, extrude_profile, reset
from palette import M

T = 0.01      # tebal pelat
L = 0.16      # panjang las (sumbu Y)
Wp = 0.08     # lebar pelat


def build():
    reset()
    m = M()
    plate, weld = m["mill"], m["weld"]

    # ---- BUTT (V-groove 60°, diisi) ----
    g = empty("Joint_Butt")
    gap, rf = 0.0015, 0.0015
    off = T * math.tan(math.radians(30))
    for s in (-1, 1):
        pts = [(s * gap / 2, 0), (s * (gap / 2 + Wp), 0), (s * (gap / 2 + Wp), T), (s * (gap / 2 + off), T),
               (s * gap / 2, rf)]
        if s < 0:
            pts = pts[::-1]
        o = extrude_profile(f"Butt_Pelat{s}", pts, L, plate, parent=g, bevel=0.0004)
    bead("Butt_Las", (0, -L / 2 + 0.004, T), (0, L / 2 - 0.004, T), 0.0145, 0.0026, weld, parent=g, embed=0.15)
    extrude_profile("Butt_Isi", [(-gap / 2, 0.0003), (gap / 2, 0.0003), (gap / 2 + off, T), (-gap / 2 - off, T)],
                    L - 0.008, weld, parent=g)
    empty("HS_Butt", (0, 0, T + 0.02), g)

    # ---- TEE (fillet dua sisi) ----
    g = empty("Joint_Tee")
    box("Tee_Dasar", (Wp * 2, L, T), loc=(0, 0, T / 2), material=plate, parent=g, bevel=0.0004, segs=1)
    box("Tee_Badan", (T, L, Wp), loc=(0, 0, T + Wp / 2), material=plate, parent=g, bevel=0.0004, segs=1)
    for s in (-1, 1):
        c = (s * T / 2, 0, T)
        bead(f"Tee_Las{s}", (c[0], -L / 2 + 0.004, T), (c[0], L / 2 - 0.004, T), 0.016, 0.0075, weld, parent=g,
             up=(s, 0, 1), embed=0.45)
    empty("HS_Tee", (0, 0, T + Wp + 0.02), g)

    # ---- LAP (tumpang) ----
    g = empty("Joint_Lap")
    ov = 0.03
    box("Lap_Bawah", (Wp, L, T), loc=(-Wp / 2 + ov / 2, 0, T / 2), material=plate, parent=g, bevel=0.0004, segs=1)
    box("Lap_Atas", (Wp, L, T), loc=(Wp / 2 - ov / 2, 0, T * 1.5), material=plate, parent=g, bevel=0.0004, segs=1)
    x_e = -ov / 2
    bead("Lap_Las", (x_e, -L / 2 + 0.004, T), (x_e, L / 2 - 0.004, T), 0.016, 0.0075, weld, parent=g,
         up=(-1, 0, 1), embed=0.45)
    empty("HS_Lap", (0, 0, 2 * T + 0.02), g)

    # ---- CORNER (sudut luar, terbuka) ----
    g = empty("Joint_Corner")
    box("Corner_Datar", (Wp, L, T), loc=(-Wp / 2 + T / 2, 0, Wp - T / 2), material=plate, parent=g, bevel=0.0004,
        segs=1)
    box("Corner_Tegak", (T, L, Wp - T), loc=(T / 2 + 0.0, 0, (Wp - T) / 2), material=plate, parent=g, bevel=0.0004,
        segs=1)
    bead("Corner_Las", (T, -L / 2 + 0.004, Wp - T), (T, L / 2 - 0.004, Wp - T), 0.016, 0.0072, weld, parent=g,
         up=(1, 0, 1), embed=0.55)
    empty("HS_Corner", (0, 0, Wp + 0.02), g)

    # ---- EDGE (tepi) ----
    g = empty("Joint_Edge")
    for s in (-1, 1):
        box(f"Edge_Pelat{s}", (T, L, Wp), loc=(s * T / 2, 0, Wp / 2), material=plate, parent=g, bevel=0.0004, segs=1)
    bead("Edge_Las", (0, -L / 2 + 0.004, Wp), (0, L / 2 - 0.004, Wp), 0.019, 0.004, weld, parent=g, embed=0.3)
    empty("HS_Edge", (0, 0, Wp + 0.02), g)

    export("joints.glb")


if __name__ == "__main__":
    build()
