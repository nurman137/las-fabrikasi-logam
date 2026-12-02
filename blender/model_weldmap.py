"""Welding map: panel geladak kapal dengan penegar (stiffened panel).

Komponen (satuan mm, root diskalakan 0,001 -> meter):
  Pelat geladak A & B (tebal 12) disambung butt di x = 150
  Penegar FB1 & FB2 (flat bar 150 x 12) memanjang, dengan scallop di sambungan butt
  Web frame (T-bar 300 x 12 + flens 100 x 12) melintang di x = -300, dengan slot untuk penegar
  Padeye (pelat angkat) pada pelat B

Las (node terpisah, masing-masing bermaterial sendiri agar bisa disorot di web):
  W1 butt X-groove pelat A–B        W2 fillet ganda menerus FB1
  W3 fillet terputus (chain) FB2     W4 fillet ganda web–geladak
  W5 fillet ganda flens–web          W6 fillet keliling padeye (las lapangan)
"""
import math

from lib import (box, boolean, cyl, empty, export, extrude_profile, fillet_profile, hexc, join, mat, reset,
                 sweep_profile)

X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
NX, NY, NZ = (-1, 0, 0), (0, -1, 0), (0, 0, -1)


def build():
    reset()
    root = empty("PanelGeladak", size=0.1)
    root.scale = (0.001, 0.001, 0.001)

    deck = mat("PelatGeladak", hexc("#7b8794"), metallic=0.75, roughness=0.5)
    stiff = mat("Penegar", hexc("#8f9aa8"), metallic=0.75, roughness=0.45)
    frame = mat("WebFrame", hexc("#6c7a8c"), metallic=0.75, roughness=0.5)
    lugm = mat("Padeye", hexc("#a08f6d"), metallic=0.7, roughness=0.45)
    wcol = ["#f59e0b", "#fb923c", "#facc15", "#f97316", "#fbbf24", "#ef4444"]
    W = [mat(f"Las_W{i + 1}", hexc(c), metallic=0.55, roughness=0.32) for i, c in enumerate(wcol)]

    # ---------------- pelat geladak ----------------
    box("PelatA", (750, 800, 12), loc=(-225, 0, -6), material=deck, parent=root, bevel=0.6, segs=1)
    box("PelatB", (450, 800, 12), loc=(375, 0, -6), material=deck, parent=root, bevel=0.6, segs=1)

    # ---------------- penegar flat bar dengan scallop ----------------
    for name, y in (("PenegarFB1", -200), ("PenegarFB2", 200)):
        fb = box(name, (1200, 12, 150), loc=(0, y, 75), material=stiff, bevel=0.6, segs=1)
        cut = cyl("scallop", 35, 40, loc=(150, y, 0), rot=(math.pi / 2, 0, 0), verts=32)
        boolean(fb, cut)
        fb.parent = root

    # ---------------- web frame (T-bar) dengan slot ----------------
    web = box("WebFrame", (12, 800, 300), loc=(-300, 0, 150), material=frame, bevel=0.6, segs=1)
    for y in (-200, 200):
        slot = box("slot", (40, 30, 170), loc=(-300, y, 85))
        boolean(web, slot)
        top = cyl("slotr", 15, 40, loc=(-300, y, 170), rot=(0, math.pi / 2, 0), verts=24)
        boolean(web, top)
    web.parent = root
    box("Flens", (100, 800, 12), loc=(-300, 0, 306), material=frame, parent=root, bevel=0.6, segs=1)

    # ---------------- padeye ----------------
    prof = [(350, 0), (490, 0), (490, 100)]
    for i in range(1, 16):
        a = math.pi * i / 16
        prof.append((420 + 70 * math.cos(a), 100 + 70 * math.sin(a)))
    prof.append((350, 100))
    lug = extrude_profile("Padeye", prof, 20, lugm)
    hole = cyl("hole", 26, 40, loc=(420, 0, 110), rot=(math.pi / 2, 0, 0), verts=32)
    boolean(lug, hole)
    lug.parent = root

    # ---------------- LAS ----------------
    def fil(name, p0, p1, U, V, leg, m):
        return sweep_profile(name, fillet_profile(leg), p0, p1, U, V, m, parent=root)

    # W1 butt X-groove: manik atas & bawah (lensa) + isi
    cap = [(-10, -0.3)] + [(-10 + 20 * i / 12, 2.6 * math.sin(math.pi * i / 12)) for i in range(1, 12)] + [(10, -0.3)]
    capb = [(u, -v) for u, v in cap][::-1]
    w1 = [sweep_profile("w1a", cap, (150, -400, 0), (150, 400, 0), X, Z, W[0]),
          sweep_profile("w1b", capb, (150, -400, -12), (150, 400, -12), X, Z, W[0])]
    join("W1", w1, root)

    # W2: fillet ganda menerus pada FB1 (terputus di scallop)
    parts = []
    for side, U in ((-206, NY), (-194, Y)):
        for xa, xb in ((-600, 112), (188, 600)):
            parts.append(fil("w2", (xa, side, 0), (xb, side, 0), U, Z, 6, W[1]))
    join("W2", parts, root)

    # W3: fillet terputus (chain) pada FB2: panjang 75, pitch 200
    parts = []
    for k in range(6):
        x0 = -580 + 200 * k
        for side, U in ((194, NY), (206, Y)):
            parts.append(fil("w3", (x0, side, 0), (x0 + 75, side, 0), U, Z, 5, W[2]))
    join("W3", parts, root)

    # W4: web frame ke geladak, dua sisi, terputus di slot
    parts = []
    for xs, U in ((-306, NX), (-294, X)):
        for ya, yb in ((-400, -215), (-185, 185), (215, 400)):
            parts.append(fil("w4", (xs, ya, 0), (xs, yb, 0), U, Z, 6, W[3]))
    join("W4", parts, root)

    # W5: flens ke web, dua sisi (di bawah flens)
    parts = []
    for xs, U in ((-306, NX), (-294, X)):
        parts.append(fil("w5", (xs, -400, 300), (xs, 400, 300), U, NZ, 5, W[4]))
    join("W5", parts, root)

    # W6: padeye, fillet keliling
    parts = [fil("w6", (342, -10, 0), (498, -10, 0), NY, Z, 8, W[5]),
             fil("w6", (342, 10, 0), (498, 10, 0), Y, Z, 8, W[5]),
             fil("w6", (350, -18, 0), (350, 18, 0), NX, Z, 8, W[5]),
             fil("w6", (490, -18, 0), (490, 18, 0), X, Z, 8, W[5])]
    join("W6", parts, root)

    # ---------------- titik label ----------------
    for name, loc in {
        "HS_W1": (150, -330, 6),
        "HS_W2": (-450, -212, 10),
        "HS_W3": (-540, 212, 10),
        "HS_W4": (-312, -300, 10),
        "HS_W5": (-312, 330, 290),
        "HS_W6": (420, -22, 10),
    }.items():
        empty(name, loc, root, size=10)
    export("weld_map.glb")


if __name__ == "__main__":
    build()
