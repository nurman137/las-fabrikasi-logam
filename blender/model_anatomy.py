"""Potongan melintang (makro) las untuk mempelajari bagian-bagian las.

Anatomi_Fillet : las sudut pada sambungan T, berwarna: logam las, HAZ, logam induk.
Anatomi_Butt   : las tumpul V-groove 60° dengan reinforcement & penetrasi akar.
Skala diperbesar (tebal pelat 20 mm) agar mudah dilihat.
"""
import math

from lib import empty, export, extrude_profile, hexc, mat, reset
from palette import M


def arc_pts(c, r, a0, a1, n=10, sx=1.0, sz=1.0):
    return [(c[0] + r * sx * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             c[1] + r * sz * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def build():
    reset()
    m = M()
    base = mat("LogamInduk", hexc("#9aa1a9"), metallic=0.85, roughness=0.45)
    haz = mat("HAZ", hexc("#5b8def"), metallic=0.5, roughness=0.45)
    weld = mat("LogamLasMakro", hexc("#f59e0b"), metallic=0.6, roughness=0.35)
    D = 0.06  # panjang ekstrusi

    # ===================== FILLET (sambungan T) =====================
    g = empty("Anatomi_Fillet")
    T, Wb, Hw, leg = 0.02, 0.18, 0.12, 0.022
    # logam induk
    extrude_profile("F_Dasar", [(-Wb / 2, 0), (Wb / 2, 0), (Wb / 2, T), (-Wb / 2, T)], D, base, parent=g)
    extrude_profile("F_Badan", [(-T / 2, T), (T / 2, T), (T / 2, T + Hw), (-T / 2, T + Hw)], D, base, parent=g)
    for s in (-1, 1):
        x0 = s * T / 2
        # HAZ: pita di sekitar garis fusi (sedikit menonjol di muka potongan)
        h = 0.0055
        pts_haz = [(x0, T), (x0 + s * (leg + h), T), (x0 + s * (leg + h), T - 0.0001), (x0 + s * (leg + h * 1.2), T - h),
                   (x0, T - h * 1.1), (x0 - s * h * 0.9, T), (x0 - s * h, T + leg + h), (x0, T + leg + h)]
        pts_haz = [(x0, T - h), (x0 + s * (leg + h), T - h), (x0 + s * (leg + h), T), (x0, T),
                   (x0, T + leg + h), (x0 - s * h, T + leg + h), (x0 - s * h, T - h)]
        if s < 0:
            pts_haz = pts_haz[::-1]
        extrude_profile(f"F_HAZ{s}", pts_haz, D + 0.0006, haz, parent=g)
        # logam las: segitiga dengan muka cembung + sedikit penetrasi
        face = [(x0 + s * leg * (1 - t) + s * 0.0022 * math.sin(math.pi * t),
                 T + leg * t + 0.0022 * math.sin(math.pi * t)) for t in [i / 12 for i in range(13)]]
        pen = [(x0 - s * 0.002, T + leg), (x0 - s * 0.0025, T - 0.0025), (x0 + s * leg, T - 0.0015)]
        pts_w = [(x0 + s * leg, T - 0.0015)] + face[1:-1] + [pen[0], pen[1]]
        if s < 0:
            pts_w = pts_w[::-1]
        extrude_profile(f"F_Las{s}", pts_w, D + 0.0012, weld, parent=g)
    # titik label (sisi kanan, s=+1)
    x0 = T / 2
    lbl = {
        "HS_F_Muka": (x0 + leg * 0.5 + 0.004, T + leg * 0.5 + 0.004),
        "HS_F_Kaki": (x0 + leg + 0.003, T + 0.001),
        "HS_F_Kaki2": (x0 + 0.001, T + leg + 0.004),
        "HS_F_Akar": (x0 - 0.001, T - 0.002),
        "HS_F_Leher": (x0 + leg * 0.32, T + leg * 0.32),
        "HS_F_HAZ": (x0 + leg + 0.006, T - 0.004),
        "HS_F_Induk": (0.07, T * 0.45),
    }
    for k, (x, z) in lbl.items():
        empty(k, (x, -D / 2 - 0.001, z), g, size=0.002)

    # ===================== BUTT (V-groove) =====================
    g = empty("Anatomi_Butt")
    T, W = 0.02, 0.09
    gap, rf = 0.003, 0.003
    off = (T - rf) * math.tan(math.radians(30))
    hz = 0.005
    for s in (-1, 1):
        pts = [(s * gap / 2, 0), (s * W, 0), (s * W, T), (s * (gap / 2 + off), T), (s * gap / 2, rf)]
        if s < 0:
            pts = pts[::-1]
        extrude_profile(f"B_Pelat{s}", pts, D, base, parent=g)
        ph = [(s * gap / 2, -0.0), (s * (gap / 2 + hz), 0), (s * (gap / 2 + hz), rf), (s * (gap / 2 + off + hz * 1.15), T),
              (s * (gap / 2 + off + 0.004), T), (s * (gap / 2 + off), T), (s * gap / 2, rf)]
        if s < 0:
            ph = ph[::-1]
        extrude_profile(f"B_HAZ{s}", ph, D + 0.0006, haz, parent=g)
    wc = gap / 2 + off + 0.0025
    cap = [(-wc + 2 * wc * i / 16, T + 0.0035 * math.sin(math.pi * i / 16)) for i in range(17)]
    rootb = [(gap / 2 + 0.0015 - (gap + 0.003) * i / 10, -0.0022 * math.sin(math.pi * i / 10)) for i in range(11)]
    # keliling logam las (berlawanan jarum jam dilihat dari depan): akar kanan -> muka kanan -> cap -> kiri -> akar
    pts = ([(gap / 2 + 0.0015, 0.0), (gap / 2 + 0.0004, rf), (gap / 2 + off, T)]
           + cap[::-1]
           + [(-gap / 2 - off, T), (-gap / 2 - 0.0004, rf), (-gap / 2 - 0.0015, 0.0)]
           + rootb[::-1][1:-1])
    extrude_profile("B_Las", pts, D + 0.0012, weld, parent=g)
    lbl = {
        "HS_B_Penguat": (0.0, T + 0.004),
        "HS_B_Muka": (-wc * 0.7, T + 0.0025),
        "HS_B_Kaki": (wc + 0.001, T + 0.0003),
        "HS_B_Akar": (0.0, -0.0025),
        "HS_B_Sudut": (gap / 2 + off * 0.75, T * 0.82),
        "HS_B_MukaAkar": (gap / 2 + 0.0005, rf * 0.5),
        "HS_B_HAZ": (-(gap / 2 + off * 0.5 + hz * 1.1), T * 0.5),
        "HS_B_Induk": (0.06, T * 0.5),
    }
    for k, (x, z) in lbl.items():
        empty(k, (x, -D / 2 - 0.001, z), g, size=0.002)
    export("anatomy.glb")


if __name__ == "__main__":
    build()
