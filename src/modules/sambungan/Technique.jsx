import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import Stage from "../../three/Stage.jsx";
import { Seg, Slider } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";

/* ============================================================ pola ayunan */
const WEAVES = {
  lurus: {
    name: "Lurus (stringer)",
    path: "M20 60 L 440 60",
    use: "Root pass, fillet 1 pass, posisi atas kepala, dan semua pass E7018 di daerah kritis. Masukan panas paling rendah.",
  },
  zigzag: {
    name: "Zig-zag",
    path: "M20 60 " + Array.from({ length: 14 }, (_, i) => `L ${40 + i * 30} ${i % 2 ? 42 : 78}`).join(" "),
    use: "Filler & capping posisi datar. Tahan sejenak di kedua tepi agar dinding alur melebur.",
  },
  sabit: {
    name: "Sabit (crescent)",
    path: "M20 42 " + Array.from({ length: 7 }, (_, i) => `Q ${50 + i * 60} 96 ${80 + i * 60} 42`).join(" "),
    use: "Capping alur lebar: sabit melengkung ke arah logam cair sehingga tepi terisi dan tidak undercut.",
  },
  segitiga: {
    name: "Segitiga (vertikal naik)",
    path: "M20 78 " + Array.from({ length: 9 }, (_, i) => `L ${40 + i * 46} 42 L ${63 + i * 46} 78 L ${40 + i * 46} 78`).join(" "),
    use: "Posisi vertikal naik (3G/3F): membentuk “rak” bagi logam cair sehingga tidak meleleh turun.",
  },
  lingkar: {
    name: "Melingkar",
    path: "M20 60 " + Array.from({ length: 10 }, (_, i) => `a 14 14 0 1 1 ${28} 0 a 14 14 0 0 1 ${14} 0`).join(" "),
    use: "Filler alur yang dalam & menyambung manik (restart). Hati-hati: masukan panas lebih tinggi.",
  },
};

export function Weaving() {
  const [w, setW] = useState("zigzag");
  const W = WEAVES[w];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg viewBox="0 0 460 120" style={{ width: "100%", display: "block" }} key={w} role="img" aria-label={`Pola ayunan ${W.name}`}>
          <rect x="0" y="30" width="460" height="60" rx="8" fill="#1e293b" />
          <path d={W.path} fill="none" stroke="#ffb057" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.25" />
          <path d={W.path} fill="none" stroke="#ffb057" strokeWidth="2.5" strokeDasharray="2000" strokeDashoffset="2000">
            <animate attributeName="stroke-dashoffset" from="2000" to="0" dur="6s" repeatCount="indefinite" />
          </path>
          <circle r="7" fill="#fff7d6">
            <animateMotion dur="6s" repeatCount="indefinite" path={W.path} />
          </circle>
          <text x="440" y="112" textAnchor="end" fill="#93a1b2" style={{ font: "500 11px var(--font)" }}>arah pengelasan →</text>
        </svg>
      </div>
      <div>
        <div className="chips">
          {Object.entries(WEAVES).map(([k, v]) => (
            <button key={k} className={`chip ${w === k ? "on" : ""}`} onClick={() => setW(k)}>{v.name}</button>
          ))}
        </div>
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          <h3>{W.name}</h3>
          <p style={{ margin: 0 }}>{W.use}</p>
        </div>
        <p className="small muted">Lebar ayunan umumnya dibatasi ±2,5–3 × diameter elektroda (lihat WPS), terutama untuk elektroda hidrogen rendah.</p>
      </div>
    </div>
  );
}

/* ============================================================ distorsi */
const METHODS = {
  v1: { name: "V satu sisi", dist: 4.0, note: "Logam las lebih banyak di sisi atas → menyusut lebih besar → pelat terangkat (distorsi sudut)." },
  vclamp: { name: "V satu sisi + strongback", dist: 1.6, note: "Penahan (strongback/klem) mengurangi distorsi, tapi menimbulkan tegangan sisa." },
  x: { name: "X, dua sisi bergantian", dist: 0.4, note: "Penyusutan atas & bawah saling mengimbangi — hampir tanpa distorsi sudut." },
};

function Plates({ angle }) {
  const l = useRef();
  const r = useRef();
  const cur = useRef(angle);
  useFrame((_, dt) => {
    cur.current += (angle - cur.current) * Math.min(1, dt * 2.5);
    const a = ((cur.current / 2) * Math.PI) / 180;
    l.current.rotation.x = -a;
    r.current.rotation.x = a;
  });
  const steel = <meshStandardMaterial color="#8a939e" metalness={0.8} roughness={0.42} />;
  return (
    <group>
      <group ref={l}>
        <mesh position={[0, 0.0045, 0.0385]} castShadow>
          <boxGeometry args={[0.2, 0.009, 0.075]} />
          {steel}
        </mesh>
      </group>
      <group ref={r}>
        <mesh position={[0, 0.0045, -0.0385]} castShadow>
          <boxGeometry args={[0.2, 0.009, 0.075]} />
          {steel}
        </mesh>
      </group>
      <mesh position={[0, 0.009, 0]}>
        <boxGeometry args={[0.2, 0.003, 0.008]} />
        <meshStandardMaterial color="#ffb057" emissive="#ff7a18" emissiveIntensity={0.3} />
      </mesh>
      {/* mistar lurus acuan */}
      <mesh position={[0, -0.002, 0]}>
        <boxGeometry args={[0.22, 0.001, 0.17]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

export function Distortion() {
  const [preset, setPreset] = useState(0);
  const [m, setM] = useState("v1");
  const [welded, setWelded] = useState(false);
  useEffect(() => setWelded(false), [preset, m]);
  const final = preset + METHODS[m].dist;
  // sudut tampilan: sebelum dilas = -preset (sayap diturunkan), sesudah = hasil akhir
  const shown = welded ? final : preset;
  const ok = welded && Math.abs(final) <= 0.5;
  useEffect(() => {
    if (ok) progress.award("sambungan.distorsi", 15, "Pelat lurus setelah dilas!", 15);
  }, [ok]);
  return (
    <div className="sim">
      <div style={{ position: "relative" }}>
        <Stage height={330} camera={{ position: [0.2, 0.065, 0.09], fov: 34 }} target={[0, 0.004, 0]} minDistance={0.1} maxDistance={0.6} shadowY={-0.012}>
          <Plates angle={shown} />
        </Stage>
        <span className="stage-hint">Dilihat dari ujung sambungan · bidang biru = acuan lurus</span>
      </div>
      <div className="card flat">
        <label className="small muted">Metode pengelasan</label>
        <div style={{ margin: "6px 0 10px" }}>
          <Seg options={Object.entries(METHODS).map(([k, v]) => ({ value: k, label: v.name }))} value={m} onChange={setM} label="Metode" />
        </div>
        <p className="small" style={{ margin: 0 }}>{METHODS[m].note}</p>
        <Slider label="Presetting (pelat diturunkan sebelum dilas)" unit="°" value={preset} min={-6} max={0} step={0.5} onChange={setPreset} scale={["−6°", "", "0°"]} />
        <button className="btn primary" onClick={() => setWelded(true)}>🔥 Las!</button>
        {welded && (
          <div className={`diag-item ${ok ? "good" : "warn"}`} style={{ marginTop: 12 }}>
            <div>{ok ? "✅" : "📐"}</div>
            <div>
              Sudut akhir: <b>{final > 0 ? "+" : ""}{final.toFixed(1)}°</b>.{" "}
              {ok ? "Pelat lurus! Presetting tepat (+15 XP)." : final > 0 ? "Masih terangkat — tambah presetting." : "Terlalu banyak presetting — pelat melengkung ke bawah."}
            </div>
          </div>
        )}
        <p className="small muted" style={{ marginTop: 10 }}>Angka distorsi di sini ilustrasi untuk pelat 9 mm. Besar distorsi nyata bergantung masukan panas, jumlah pass, dan kekakuan benda kerja.</p>
      </div>
    </div>
  );
}
