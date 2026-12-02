"""Palet material bersama (PBR) untuk seluruh model."""
from lib import hexc, mat


def M():
    return dict(
        paint=mat("CatMesin", hexc("#e8590c"), metallic=0.35, roughness=0.32, coat=0.6),
        paint_dark=mat("PanelGelap", hexc("#1d232b"), metallic=0.2, roughness=0.45),
        plastic=mat("PlastikHitam", hexc("#15181c"), metallic=0.0, roughness=0.55),
        rubber=mat("Karet", hexc("#101214"), metallic=0.0, roughness=0.85),
        rubber_red=mat("KaretMerah", hexc("#b3141b"), metallic=0.0, roughness=0.6),
        insul_red=mat("IsolatorMerah", hexc("#c4161c"), metallic=0.05, roughness=0.42, coat=0.3),
        insul_yellow=mat("IsolatorKuning", hexc("#f2b705"), metallic=0.05, roughness=0.45),
        copper=mat("Tembaga", hexc("#c87533"), metallic=1.0, roughness=0.28),
        brass=mat("Kuningan", hexc("#c9a227"), metallic=1.0, roughness=0.3),
        chrome=mat("Krom", hexc("#d9dde2"), metallic=1.0, roughness=0.12),
        steel=mat("Baja", hexc("#8b9097"), metallic=0.95, roughness=0.42),
        steel_dark=mat("BajaGelap", hexc("#4a4f56"), metallic=0.9, roughness=0.55),
        mill=mat("BajaMillScale", hexc("#5d6168"), metallic=0.75, roughness=0.6),
        weld=mat("LogamLas", hexc("#a7a29a"), metallic=1.0, roughness=0.3),
        weld_hi=mat("LogamLasSorot", hexc("#ff8a3d"), metallic=0.4, roughness=0.35),
        haz=mat("DaerahHAZ", hexc("#3b82f6"), metallic=0.3, roughness=0.5),
        flux=mat("Fluks", hexc("#b9b2a3"), metallic=0.0, roughness=0.9),
        flux_tip=mat("FluksUjung", hexc("#3d3a35"), metallic=0.1, roughness=0.8),
        core=mat("KawatInti", hexc("#c3c7cc"), metallic=1.0, roughness=0.25),
        lcd=mat("Layar", hexc("#050607"), metallic=0.0, roughness=0.2),
        led_red=mat("AngkaLayar", hexc("#ff3b1f"), emission=hexc("#ff3b1f"), strength=6.0),
        led_green=mat("LedHijau", hexc("#22c55e"), emission=hexc("#22c55e"), strength=5.0),
        led_amber=mat("LedKuning", hexc("#f59e0b"), emission=hexc("#f59e0b"), strength=3.0),
        white=mat("CetakPutih", hexc("#e8e8e8"), roughness=0.5),
        table=mat("MejaLas", hexc("#2b2f35"), metallic=0.85, roughness=0.5),
    )
