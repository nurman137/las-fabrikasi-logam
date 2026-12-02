import { useEffect, useRef, useState } from "react";
import Stage from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { Seg } from "../../components/ui.jsx";

/* ============================================================ torch bongkar */
const TORCH = {
  HS_Tungsten: ["Elektroda tungsten", "Tidak ikut mencair (non-consumable) — hanya menyalakan busur. Titik leburnya ± 3.400 °C. Ujungnya digerinda runcing untuk DC."],
  HS_Cup: ["Nozzle keramik (cup)", "Mengarahkan gas argon. Nomor cup = diameter dalam dalam 1/16 inci (#6 ≈ 9,5 mm). Cup lebih besar → perlindungan lebih luas."],
  HS_ColletBody: ["Collet body", "Mengikat collet dan meratakan aliran gas lewat lubang-lubangnya. Versi gas lens memakai saringan agar aliran gas laminar."],
  HS_Collet: ["Collet", "Selongsong tembaga terbelah yang menjepit tungsten saat back cap dikencangkan. Ukurannya harus sama dengan diameter tungsten."],
  HS_ORing: ["O-ring", "Mencegah udara tersedot masuk dari belakang torch."],
  HS_BackCap: ["Back cap", "Menekan collet sehingga tungsten terjepit. Tersedia pendek & panjang — yang panjang menampung tungsten panjang."],
  HS_BadanTorch: ["Badan torch & gagang", "Torch berpendingin udara untuk arus rendah–menengah (± ≤ 150–200 A); di atas itu dipakai torch berpendingin air."],
  HS_Katup: ["Katup gas", "Pada torch sederhana, gas dibuka-tutup dengan katup di gagang. Mesin modern memakai solenoid + pre-flow & post-flow otomatis."],
};

export function TigTorchExplode() {
  const [t, setT] = useState(0);
  const [a, setA] = useState("HS_Collet");
  const hs = Object.fromEntries(Object.entries(TORCH).map(([k, v]) => [k, v[0].split(" (")[0]]));
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={400} camera={{ position: [0.15, 0.06, 0.28], fov: 34 }} target={[0.04, 0.02, 0]} minDistance={0.1} maxDistance={1} shadowY={-0.15}>
          <GltfModel file="tig_torch.glb" animTime={t} hotspots={hs} active={a} onPick={setA} compact />
        </Stage>
        <div className="stage-tools">
          <button className="btn sm primary" onClick={() => setT(t > 0.5 ? 0 : 1)}>{t > 0.5 ? "🔧 Rakit" : "🔩 Bongkar"}</button>
        </div>
      </div>
      <div>
        <input type="range" min={0} max={1} step={0.01} value={t} onChange={(e) => setT(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--molten)" }} aria-label="Bongkar torch TIG" />
        <div className="chips" style={{ margin: "10px 0" }}>
          {Object.entries(TORCH).map(([k, v]) => (
            <button key={k} className={`chip ${a === k ? "on" : ""}`} onClick={() => setA(k)}>{v[0].split(" (")[0]}</button>
          ))}
        </div>
        <div className="card flat info-panel">
          <h3>{TORCH[a][0]}</h3>
          <p style={{ margin: 0 }}>{TORCH[a][1]}</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================ tungsten */
export const TUNGSTEN = {
  EWP: { color: "#16a34a", aws: "EWP · hijau", iso: "WP · hijau", add: "Murni (≥ 99,5% W)", cur: "AC", tip: "Bola (balled)", note: "Untuk AC (aluminium) pada mesin trafo lama. Mudah membulat; tidak cocok untuk DC baja." },
  EWCe2: { color: "#f97316", aws: "EWCe-2 · oranye", iso: "WC20 · abu-abu", add: "± 2% cerium oksida", cur: "DC & AC", tip: "Runcing (DC)", note: "Penyalaan busur mudah pada arus rendah — baik untuk pelat tipis & baja. Tidak radioaktif. (Perhatikan: warna AWS dan ISO berbeda!)" },
  EWLa15: { color: "#d4a017", aws: "EWLa-1.5 · emas", iso: "WL15 · emas", add: "± 1,5% lanthanum oksida", cur: "DC & AC", tip: "Runcing / sedikit dipapas", note: "Serbaguna, umur pakai panjang — banyak dipakai sebagai pengganti thoriated." },
  EWLa2: { color: "#2563eb", aws: "EWLa-2 · biru", iso: "WL20 · biru", add: "± 2% lanthanum oksida", cur: "DC & AC", tip: "Runcing", note: "Mirip WL15, sangat populer untuk baja & stainless (DC)." },
  EWTh2: { color: "#dc2626", aws: "EWTh-2 · merah", iso: "WT20 · merah", add: "± 2% thorium oksida", cur: "DC", tip: "Runcing", note: "Klasik untuk DC baja. Thorium sedikit RADIOAKTIF: debu gerinda jangan dihirup — gunakan gerinda khusus berpenghisap, atau pilih tungsten Ce/La." },
  EWZr1: { color: "#78350f", aws: "EWZr-1 · cokelat", iso: "WZ8 · putih", add: "± 0,8% zirkonium oksida", cur: "AC", tip: "Bola", note: "Untuk AC aluminium; ujung bola stabil, tahan kontaminasi." },
};

export function TungstenSelector() {
  const [k, setK] = useState("EWLa2");
  const T = TUNGSTEN[k];
  const hs = Object.fromEntries(Object.keys(TUNGSTEN).map((c) => [`HS_${c}`, c]));
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={330} camera={{ position: [0.2, 0.15, 0.23], fov: 34 }} target={[0.1, 0, 0]} minDistance={0.08} maxDistance={0.7} shadowY={-0.006}>
          <GltfModel file="tungsten.glb" hotspots={hs} active={`HS_${k}`} onPick={(h) => setK(h.slice(3))} compact />
        </Stage>
        <span className="stage-hint">Diperbesar 4× · Ø2,4 mm · pita warna di ujung belakang</span>
      </div>
      <div>
        <div className="chips">
          {Object.entries(TUNGSTEN).map(([c, v]) => (
            <button key={c} className={`chip ${k === c ? "on" : ""}`} onClick={() => setK(c)}>
              <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: v.color, marginRight: 6 }} />
              {v.aws.split(" · ")[0]}
            </button>
          ))}
        </div>
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          <h3>{T.aws.split(" · ")[0]}</h3>
          <div className="tbl-wrap">
            <table className="tbl">
              <tbody>
                <tr><td>AWS A5.12</td><td>{T.aws}</td></tr>
                <tr><td>ISO 6848</td><td>{T.iso}</td></tr>
                <tr><td>Paduan</td><td>{T.add}</td></tr>
                <tr><td>Arus</td><td>{T.cur}</td></tr>
                <tr><td>Bentuk ujung</td><td>{T.tip}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small" style={{ margin: "8px 0 0" }}>{T.note}</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================ menggerinda tungsten */
export function GrindTip() {
  const [m, setM] = useState("benar");
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.2fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg viewBox="0 0 320 160" style={{ width: "100%" }} role="img" aria-label="Arah goresan gerinda tungsten">
          <rect x="20" y="62" width="180" height="36" fill="#a3aab3" />
          <path d="M200 62 L 290 78 L 290 82 L 200 98 Z" fill="#a3aab3" />
          {Array.from({ length: 9 }, (_, i) => (m === "benar"
            ? <line key={i} x1={205} y1={66 + i * 3.6} x2={286} y2={79 + i * 0.3} stroke="#6b7280" strokeWidth="1" />
            : <line key={i} x1={210 + i * 9} y1={64 + i * 1.6} x2={210 + i * 9} y2={96 - i * 1.6} stroke="#6b7280" strokeWidth="1.2" />))}
          <path d={m === "benar" ? "M232 40 L 290 40" : "M250 30 L 250 50"} stroke="#ffb057" strokeWidth="3" />
          <text x="160" y="140" textAnchor="middle" fill="#e6ebf1" style={{ font: "600 12px var(--font)" }}>
            {m === "benar" ? "Goresan memanjang → busur fokus & stabil" : "Goresan melingkar → busur bergoyang (wandering)"}
          </text>
          <text x="245" y="120" textAnchor="middle" fill="#93a1b2" style={{ font: "500 11px var(--font)" }}>panjang runcing ≈ 2–2,5 × Ø</text>
        </svg>
      </div>
      <div>
        <Seg options={[{ value: "benar", label: "✔ Memanjang" }, { value: "salah", label: "✖ Melingkar" }]} value={m} onChange={setM} label="Arah gerinda" />
        <ul className="small" style={{ marginTop: 12, paddingLeft: 18 }}>
          <li>Gerinda <b>searah panjang</b> tungsten, pakai batu gerinda khusus tungsten (jangan dipakai untuk baja lain).</li>
          <li>Panjang runcing ± 2–2,5 × diameter. Ujung sedikit dipapas (truncated) untuk arus tinggi.</li>
          <li>Tungsten tercelup ke kawah atau tersentuh batang pengisi? <b>Berhenti, gerinda ulang</b> — kontaminasi menyebabkan busur kotor & inklusi tungsten.</li>
          <li>Stickout tungsten dari cup ± 3–6 mm (lebih panjang untuk sambungan sudut dalam).</li>
        </ul>
      </div>
    </div>
  );
}

/* ============================================================ polaritas */
const POL = {
  DCEN: { heat: [70, 30], txt: "Elektron mengalir dari tungsten ke benda kerja dan menumbuk benda kerja → ± 70% panas di benda kerja: penetrasi dalam, sempit; tungsten tetap dingin & runcing. Dipakai untuk baja karbon, stainless, tembaga, titanium.", use: "✔ Standar untuk baja (praktik ini)" },
  DCEP: { heat: [30, 70], txt: "± 70% panas di tungsten → tungsten cepat panas, membulat, bahkan meleleh; penetrasi dangkal. Hampir tidak pernah dipakai pada GTAW (kebalikan dari SMAW!).", use: "✖ Hindari" },
  AC: { heat: [50, 50], txt: "Bergantian: setengah siklus EN memberi penetrasi, setengah siklus EP memberi efek pembersihan yang memecah lapisan oksida (Al₂O₃). Dipakai untuk aluminium & magnesium.", use: "✔ Aluminium" },
};

export function TigPolarity() {
  const [p, setP] = useState("DCEN");
  const [t, setT] = useState(0);
  const raf = useRef();
  useEffect(() => {
    let last = performance.now();
    const tick = (now) => {
      setT((x) => x + (now - last) / 1000);
      last = now;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);
  const P = POL[p];
  const dir = p === "DCEN" ? 1 : p === "DCEP" ? -1 : Math.sin(t * 3) > 0 ? 1 : -1;
  const [hw, ht] = p === "AC" ? (dir > 0 ? [70, 30] : [30, 70]) : P.heat;
  const ballR = p === "DCEP" ? 9 : p === "AC" ? 5 : 0;
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.2fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg viewBox="0 0 300 300" style={{ width: "100%" }} role="img" aria-label="Polaritas GTAW">
          <rect x="135" y="20" width="30" height="120" fill="#a3aab3" />
          {ballR ? <circle cx="150" cy={140 + ballR * 0.6} r={ballR + 6} fill={p === "DCEP" ? "#ffcf70" : "#d6d3cf"} /> : <path d="M135 140 L 150 165 L 165 140 Z" fill="#a3aab3" />}
          <path d="M150 165 L 110 240 L 190 240 Z" fill="#bfe3ff" opacity="0.55" />
          {Array.from({ length: 6 }, (_, i) => {
            const k = ((t * 1.6 + i / 6) % 1);
            const y = dir > 0 ? 170 + k * 66 : 236 - k * 66;
            return <circle key={i} cx={150 + Math.sin(i * 2) * 14 * (dir > 0 ? k : 1 - k)} cy={y} r="3" fill="#7dd3fc" />;
          })}
          <rect x="20" y="240" width="260" height="40" fill="#64748b" />
          {p === "AC" && dir < 0 && [0, 1, 2, 3, 4].map((i) => <rect key={i} x={95 + i * 22} y="236" width="12" height="4" fill="#e2e8f0" opacity="0.9" />)}
          <ellipse cx="150" cy="244" rx={18 + hw * 0.35} ry={6 + hw * 0.12} fill="#ff9a3d" />
          <text x="200" y="80" fill="#e6ebf1" style={{ font: "700 14px var(--font)" }}>tungsten {ht}%</text>
          <text x="200" y="232" fill="#e6ebf1" style={{ font: "700 14px var(--font)" }}>benda {hw}%</text>
          <text x="20" y="30" fill="#7dd3fc" style={{ font: "600 12px var(--font)" }}>● aliran elektron {dir > 0 ? "↓" : "↑"}</text>
          {p === "AC" && dir < 0 && <text x="20" y="295" fill="#e2e8f0" style={{ font: "600 11px var(--font)" }}>siklus EP: lapisan oksida terpecah (cleaning)</text>}
        </svg>
      </div>
      <div>
        <Seg options={["DCEN", "DCEP", "AC"]} value={p} onChange={setP} label="Polaritas" />
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          <span className={`pill ${P.use.startsWith("✔") ? "ok" : ""}`}>{P.use}</span>
          <p style={{ margin: "8px 0 0" }}>{P.txt}</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================ teknik dabbing */
export function Dabbing() {
  const [t, setT] = useState(0);
  const raf = useRef();
  useEffect(() => {
    let last = performance.now();
    const tick = (now) => {
      setT((x) => x + (now - last) / 1000);
      last = now;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);
  const cycle = 1.4;
  const ph = (t % cycle) / cycle;
  const step = Math.floor((t % 14) / cycle);
  const x = 60 + step * 22 + (ph > 0.55 ? (ph - 0.55) / 0.45 * 22 : 0);
  const dip = ph < 0.25 ? ph / 0.25 : ph < 0.45 ? 1 : ph < 0.55 ? 1 - (ph - 0.45) / 0.1 : 0;
  const coins = step + (ph > 0.45 ? 1 : 0);
  const labels = ["1. Panaskan: buat kawah", "2. Celup pengisi ke tepi DEPAN kawah", "3. Tarik pengisi (tetap di dalam gas)", "4. Gerakkan torch ke depan"];
  const stage = ph < 0.25 ? 0 : ph < 0.45 ? 1 : ph < 0.55 ? 2 : 3;
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg viewBox="0 0 360 200" style={{ width: "100%" }} role="img" aria-label="Teknik celup batang pengisi TIG">
          <rect x="20" y="150" width="320" height="30" fill="#64748b" />
          {Array.from({ length: coins }, (_, i) => (
            <ellipse key={i} cx={60 + i * 22} cy="150" rx="16" ry="6" fill="#cbd5e1" stroke="#94a3b8" />
          ))}
          <ellipse cx={x} cy="150" rx="13" ry="5" fill="#ffb057" />
          {/* torch */}
          <g transform={`translate(${x - 18} 0) rotate(-15 18 140)`}>
            <rect x="11" y="40" width="14" height="70" rx="4" fill="#1f2937" />
            <path d="M8 105 L 28 105 L 24 128 L 12 128 Z" fill="#f0b9a8" />
            <rect x="16.5" y="128" width="3" height="12" fill="#a3aab3" />
          </g>
          <path d={`M${x} 144 L ${x - 6} 152 L ${x + 6} 152 Z`} fill="#dbeafe" opacity="0.8" />
          {/* batang pengisi */}
          <line x1={x + 12 + (1 - dip) * 10} y1={148 - (1 - dip) * 12} x2={x + 120} y2={86 - (1 - dip) * 12} stroke="#c98a4b" strokeWidth="4" strokeLinecap="round" />
          <text x="20" y="24" fill="#ffb057" style={{ font: "700 13px var(--font)" }}>{labels[stage]}</text>
          <text x="20" y="196" fill="#93a1b2" style={{ font: "500 11px var(--font)" }}>Ritme tetap → riak seperti “tumpukan koin” (stack of dimes)</text>
        </svg>
      </div>
      <div className="steps" style={{ gap: 8 }}>
        {labels.map((l, i) => (
          <div key={l} className="step" style={{ padding: 10, borderColor: i === stage ? "var(--molten)" : undefined }}>
            <div className="n" style={{ width: 34, height: 34 }}>{i + 1}</div>
            <div><p style={{ margin: 0 }}>{l.slice(3)}</p></div>
          </div>
        ))}
        <p className="small muted" style={{ margin: 0 }}>Sudut torch ± 10–20° dari tegak (dorong), batang pengisi ± 10–20° dari permukaan. Ujung pengisi panas tidak boleh keluar dari payung gas argon.</p>
      </div>
    </div>
  );
}
