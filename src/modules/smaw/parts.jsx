import { useEffect, useRef, useState } from "react";
import { progress } from "../../lib/progress.js";
import { Seg } from "../../components/ui.jsx";

/** Bagian modul: ditandai "selesai dibaca" setelah terlihat ±4 detik. */
export function Section({ id, num, title, lead, steps, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    let timer;
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.isIntersecting) timer = setTimeout(() => progress.visit(`smaw.${id}`, title), 4000);
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [id, title]);
  return (
    <section id={id} className="section" ref={ref}>
      {steps && (
        <div className="stepbar">
          {["Lihat", "Bedah 3D", "Simulasi", "Kode & Standar", "Siap Praktik", "Uji"].map((s) => (
            <span key={s} className={steps.includes(s) ? "on" : ""}>{s}</span>
          ))}
        </div>
      )}
      <div className="section-head">
        <div className="section-num">{num}</div>
        <div>
          <h2>{title}</h2>
          {lead && <p>{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/** Welding vs brazing vs soldering berdasarkan suhu (AWS A3.0: batas 450 °C). */
export function ProcessTemp() {
  const [t, setT] = useState(300);
  const pct = (v) => `${(v / 1700) * 100}%`;
  let res;
  if (t < 450)
    res = { k: "Soldering (menyolder)", c: "#7dd3fc", d: "Logam pengisi (timah solder) mencair di bawah 450 °C. Logam induk tetap padat. Contoh: komponen elektronik, pipa tembaga kecil." };
  else if (t < 1450)
    res = { k: "Brazing (mematri keras)", c: "#fbbf24", d: "Logam pengisi (kuningan/perak) mencair di atas 450 °C tetapi di bawah titik lebur logam induk. Pengisi mengalir ke celah karena gaya kapiler." };
  else
    res = { k: "Welding (pengelasan)", c: "#ff7a18", d: "Logam induk ikut mencair dan menyatu dengan logam pengisi (atau tanpa pengisi). Baja karbon mulai mencair di sekitar 1.450–1.530 °C." };
  return (
    <div className="card flat">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <b>Geser suhu logam pengisi / sambungan</b>
        <span className="mono" style={{ fontSize: "1.6rem", fontWeight: 800, color: res.c }}>{t} °C</span>
      </div>
      <div style={{ position: "relative", height: 26, margin: "14px 0 4px", borderRadius: 8, overflow: "hidden", background: "linear-gradient(90deg,#1e3a5f 0%,#7dd3fc 22%,#fbbf24 50%,#ff7a18 85%,#fff1c4 100%)" }}>
        <div style={{ position: "absolute", left: pct(450), top: 0, bottom: 0, width: 2, background: "#0b0f14" }} />
        <div style={{ position: "absolute", left: pct(1450), top: 0, bottom: 0, width: 2, background: "#0b0f14" }} />
        <div style={{ position: "absolute", left: pct(t), top: -2, bottom: -2, width: 4, marginLeft: -2, background: "#fff", boxShadow: "0 0 10px #fff" }} />
      </div>
      <input type="range" min={100} max={1650} step={10} value={t} onChange={(e) => setT(Number(e.target.value))} style={{ width: "100%", accentColor: res.c }} aria-label="Suhu" />
      <div className="slider-scale">
        <span>100 °C</span>
        <span>450 °C (batas AWS)</span>
        <span>± lebur baja</span>
      </div>
      <h3 style={{ color: res.c, marginTop: 12 }}>{res.k}</h3>
      <p style={{ margin: 0 }}>{res.d}</p>
    </div>
  );
}

/** Animasi teknik menyalakan busur: gores (scratch) & ketuk (tap). */
export function StrikeAnim() {
  const [m, setM] = useState("gores");
  const path = m === "gores" ? "M60 40 Q 110 92 160 92 Q 190 92 200 70 L 200 62" : "M130 40 L 130 92 L 130 62 L 130 92 L 130 62";
  return (
    <div className="card flat">
      <Seg options={[{ value: "gores", label: "Gores (scratch)" }, { value: "ketuk", label: "Ketuk (tap)" }]} value={m} onChange={setM} label="Teknik menyalakan busur" />
      <svg viewBox="0 0 260 130" style={{ width: "100%", marginTop: 10 }} key={m} role="img" aria-label="Animasi menyalakan busur">
        <rect x="10" y="100" width="240" height="22" rx="3" fill="#64748b" />
        <g>
          <animateMotion dur="2.4s" repeatCount="indefinite" path={path} />
          <rect x="-4" y="-80" width="8" height="80" rx="2" fill="#d6cfbf" />
          <circle cx="0" cy="2" r="9" fill="#bfe3ff" opacity="0.8">
            <animate attributeName="opacity" values="0;0;0;1;0.7;1" dur="2.4s" repeatCount="indefinite" />
          </circle>
        </g>
      </svg>
      <p className="small" style={{ margin: 0 }}>
        {m === "gores"
          ? "Seperti menyalakan korek api: gores ujung elektroda ±20–30 mm di permukaan, lalu angkat sampai panjang busur ≈ diameter elektroda. Mudah untuk pemula; jangan menggores di luar area las (meninggalkan bekas arc strike)."
          : "Ketukkan ujung elektroda tegak lurus lalu angkat cepat. Lebih rapi (tanpa bekas goresan) dan cocok untuk E7018 — tetapi elektroda lebih mudah lengket bila terlambat diangkat. Jika lengket: lepas rahang holder, jangan menarik paksa sambil busur menyala."}
      </p>
    </div>
  );
}
