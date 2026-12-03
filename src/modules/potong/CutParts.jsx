import { useEffect, useMemo, useRef, useState } from "react";
import { Seg, Slider } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";

function useTime() {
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
  return t;
}

/* ======================================================= jenis nyala */
export function FlameSim() {
  const [r, setR] = useState(0.8);
  const t = useTime();
  const kind = r < 0.92 ? "karburasi" : r <= 1.1 ? "netral" : "oksidasi";
  const flick = Math.sin(t * 17) * 2 + Math.sin(t * 31) * 1.2;
  const coneL = kind === "oksidasi" ? 26 - (r - 1.1) * 30 : 40;
  const feather = kind === "karburasi" ? 40 + (0.92 - r) * 200 : 0;
  const outerL = 170 - (r - 1) * 60 + flick;
  const info = {
    karburasi: ["Nyala karburasi (reduksi)", "Asetilen berlebih: ada “bulu” (feather) putih di sekitar kerucut dalam. Menambah karbon ke baja — untuk pemotongan tidak dipakai; kadang dipakai untuk hardfacing/brazing tertentu.", "#facc15"],
    netral: ["Nyala netral", "Perbandingan oksigen : asetilen ≈ 1 : 1. Kerucut dalam tajam & jelas, tanpa feather. Dipakai untuk pemanasan awal (preheat) pemotongan dan pengelasan baja.", "#22c55e"],
    oksidasi: ["Nyala oksidasi", "Oksigen berlebih: kerucut dalam pendek & runcing, nyala berdesis. Mengoksidasi logam cair — hindari untuk baja.", "#f87171"],
  }[kind];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)" }}>
      <div className="card flat" style={{ padding: 10, background: "#05070a" }}>
        <svg viewBox="0 0 420 180" style={{ width: "100%", display: "block" }} role="img" aria-label="Nyala oksi-asetilen">
          <defs>
            <radialGradient id="outer" cx="0" cy="0.5" r="1">
              <stop offset="0" stopColor="#93c5fd" stopOpacity="0.9" />
              <stop offset="0.6" stopColor="#60a5fa" stopOpacity="0.35" />
              <stop offset="1" stopColor="#1e3a8a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="0" y="78" width="60" height="24" rx="4" fill="#c87533" />
          <path d={`M60 82 Q ${60 + outerL * 0.5} ${66 - flick} ${60 + outerL} 90 Q ${60 + outerL * 0.5} ${114 + flick} 60 98 Z`} fill="url(#outer)" />
          {feather > 0 && <path d={`M60 84 Q ${60 + feather * 0.6} 74 ${60 + coneL + feather} 90 Q ${60 + feather * 0.6} 106 60 96 Z`} fill="#f8fafc" opacity="0.55" />}
          <path d={`M60 85 Q ${60 + coneL * 0.6} 82 ${60 + coneL} 90 Q ${60 + coneL * 0.6} 98 60 95 Z`} fill="#e0f2fe" />
          <text x="70" y="160" fill={info[2]} style={{ font: "700 15px var(--font)" }}>{info[0]}</text>
          <text x="70" y="40" fill="#93a1b2" style={{ font: "500 12px var(--font)" }}>O₂ : C₂H₂ = {r.toFixed(2)} : 1</text>
          {kind === "netral" && <text x={60 + coneL + 6} y="70" fill="#e2e8f0" style={{ font: "600 11px var(--font)" }}>kerucut dalam ≈ 3.100 °C di ujungnya</text>}
        </svg>
      </div>
      <div>
        <Slider label="Buka katup oksigen →" value={r} min={0.6} max={1.5} step={0.01} onChange={setR} scale={["asetilen berlebih", "netral", "oksigen berlebih"]} />
        <div className="card flat info-panel" style={{ borderColor: info[2] }}>
          <h3 style={{ color: info[2] }}>{info[0]}</h3>
          <p style={{ margin: 0 }}>{info[1]}</p>
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>Cara menyetel: nyalakan asetilen → tambah oksigen perlahan sampai “bulu” putih tepat hilang = netral.</p>
      </div>
    </div>
  );
}

/* ======================================================= urutan menyalakan */
const STEPS = [
  "Periksa selang, sambungan & flashback arrestor; tabung tegak & diikat",
  "Buka katup tabung perlahan (oksigen penuh, asetilen ± ¼–½ putaran)",
  "Setel regulator: asetilen ± 0,3–0,7 bar (JANGAN > 1 bar), oksigen sesuai tabel tip",
  "Purge: buka & tutup masing-masing katup torch sebentar",
  "Buka sedikit katup asetilen torch, nyalakan dengan pemantik (bukan korek api!)",
  "Buka katup oksigen torch, setel nyala netral",
  "Tekan tuas oksigen potong, setel ulang nyala preheat ke netral",
];
export function LightingOrder() {
  const shuffled = useMemo(() => STEPS.map((s, i) => ({ s, i })).sort(() => Math.random() - 0.5), []);
  const [seq, setSeq] = useState([]);
  const [err, setErr] = useState(null);
  const pick = (it) => {
    if (seq.includes(it.i)) return;
    if (it.i === seq.length) {
      const n = [...seq, it.i];
      setSeq(n);
      setErr(null);
      if (n.length === STEPS.length) progress.award("potong.urutan", 20, "Urutan menyalakan torch benar", 20);
    } else setErr(`“${it.s}” belum saatnya.`);
  };
  return (
    <div className="grid2">
      <div>
        <b>Klik langkah sesuai urutan yang benar:</b>
        <div className="steps" style={{ gap: 6, marginTop: 8 }}>
          {shuffled.map((it) => (
            <button key={it.i} className={`chip ${seq.includes(it.i) ? "on" : ""}`} style={{ textAlign: "left", borderRadius: 12 }} disabled={seq.includes(it.i)} onClick={() => pick(it)}>
              {it.s}
            </button>
          ))}
        </div>
        {err && <div className="diag-item warn" style={{ marginTop: 8 }}><div>⚠️</div><div className="small">{err}</div></div>}
      </div>
      <div className="card flat">
        <b>Urutanmu</b>
        <ol className="small" style={{ paddingLeft: 18 }}>
          {seq.map((i) => <li key={i}>{STEPS[i]}</li>)}
        </ol>
        {seq.length === STEPS.length && <span className="pill ok">✔ Benar! (+20 XP)</span>}
        <div className="callout warn" style={{ marginBottom: 0 }}>
          <div className="ic">⛔</div>
          <div className="small">
            <b>Flashback</b> (nyala masuk ke torch/selang, bunyi mendesis/mencicit): segera tutup katup oksigen torch lalu asetilen,
            tutup katup tabung, biarkan dingin, cari penyebab. Urutan mematikan & menyalakan ikuti SOP bengkel/pabrikan torch.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================= simulator potong */
const D = { t: 12, speed: 450, standoff: 6, flame: 2, press: 3 };
export function simulateCut(p) {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const vOpt = 650 - p.t * 14; // mm/menit kira-kira
  const vR = p.speed / vOpt;
  const pOpt = 2 + p.t / 12;
  const d = {
    lambat: clamp((0.75 - vR) * 3, 0, 1),
    cepat: clamp((vR - 1.25) * 2.5, 0, 1),
    jauh: clamp((p.standoff - 9) / 4, 0, 1),
    dekat: clamp((4 - p.standoff) / 2.5, 0, 1),
    panas: p.flame === 3 ? 0.7 : 0,
    dingin: p.flame === 1 && p.t > 10 ? 0.7 : 0,
    tekanan: clamp(Math.abs(p.press - pOpt) / 2.5 - 0.2, 0, 1),
  };
  let score = 100;
  const W = { lambat: 25, cepat: 35, jauh: 20, dekat: 20, panas: 20, dingin: 30, tekanan: 20 };
  for (const k in d) score -= d[k] * W[k];
  return { d, vR, vOpt, pOpt, score: Math.round(clamp(score, 0, 100)), lag: clamp(vR * 8, 2, 25) };
}
function CutEdge({ r }) {
  const lines = [];
  for (let i = 0; i < 14; i++) {
    const x = 30 + i * 26;
    const lag = r.lag;
    lines.push(<path key={i} d={`M${x} 40 Q ${x + lag * 0.3} 100 ${x + lag} 160`} stroke="#334155" strokeWidth={r.d.cepat > 0.3 ? 2.2 : 1.2} fill="none" />);
  }
  const round = r.d.panas > 0.3 || r.d.dekat > 0.3 || r.d.lambat > 0.3;
  return (
    <svg viewBox="0 0 420 220" style={{ width: "100%", display: "block", background: "#0d1218", borderRadius: 12 }} role="img" aria-label="Permukaan tepi potong">
      <rect x="20" y="40" width="380" height="120" fill="#7b8794" />
      {lines}
      {round && <path d="M20 40 Q 210 30 400 40 L 400 48 Q 210 40 20 48 Z" fill="#475569" />}
      {(r.d.lambat > 0.3 || r.d.tekanan > 0.3 || r.d.cepat > 0.3) &&
        Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={30 + i * 24} cy={164 + (i % 3)} rx={8 + (i % 4) * 2} ry={5} fill="#3f3a35" />)}
      {r.d.jauh > 0.3 && <path d="M20 60 Q 210 80 400 60" stroke="#94a3b8" strokeWidth="2" fill="none" strokeDasharray="4 4" />}
      {r.d.cepat > 0.6 && <text x="210" y="110" textAnchor="middle" fill="#fca5a5" style={{ font: "700 14px var(--font)" }}>potongan tidak tembus!</text>}
      <text x="20" y="28" fill="#93a1b2" style={{ font: "600 11px var(--font)" }}>atas (sisi torch)</text>
      <text x="20" y="200" fill="#93a1b2" style={{ font: "600 11px var(--font)" }}>bawah · drag line condong {r.lag.toFixed(0)} px</text>
    </svg>
  );
}
export function CutSim() {
  const [p, setP] = useState(D);
  const r = simulateCut(p);
  const set = (k) => (v) => setP((o) => ({ ...o, [k]: v }));
  const msgs = [];
  if (r.d.cepat > 0.3) msgs.push(["bad", "Terlalu cepat", "Drag line sangat condong & kasar, potongan bisa tidak tembus (lost cut). Perlambat."]);
  if (r.d.lambat > 0.3) msgs.push(["warn", "Terlalu lambat", "Tepi atas membulat/meleleh, dross (terak) menempel tebal di bawah, permukaan bergelombang."]);
  if (r.d.jauh > 0.3) msgs.push(["warn", "Jarak tip terlalu jauh", "Preheat kurang efektif, tepi atas membulat & potongan melebar."]);
  if (r.d.dekat > 0.3) msgs.push(["warn", "Jarak tip terlalu dekat", "Tip mudah tersumbat percikan & backfire; tepi atas meleleh. Ujung kerucut dalam ± 1,5–3 mm di atas pelat."]);
  if (r.d.panas > 0.3) msgs.push(["warn", "Nyala preheat terlalu besar", "Tepi atas membulat & berbutir (manik leleh)."]);
  if (r.d.dingin > 0.3) msgs.push(["bad", "Nyala preheat terlalu kecil untuk pelat ini", "Sulit memulai potongan, potongan terputus."]);
  if (r.d.tekanan > 0.3) msgs.push(["warn", "Tekanan oksigen potong tidak sesuai", `Ikuti tabel tip — kira-kira ± ${r.pOpt.toFixed(1)} bar untuk pelat ${p.t} mm. Terlalu tinggi: alur bergelombang; terlalu rendah: dross.`]);
  if (!msgs.length) msgs.push(["good", "Potongan bagus!", "Drag line hampir tegak & halus, tepi atas tajam, dross sedikit dan mudah lepas."]);
  const color = r.score >= 85 ? "var(--ok)" : r.score >= 60 ? "var(--warn)" : "var(--bad)";
  useEffect(() => {
    if (r.score >= 85 && p.t >= 9) progress.award("potong.sim", 20, "Potongan oxy-fuel bagus", 20);
  }, [r.score, p.t]);
  return (
    <div className="sim">
      <div>
        <CutEdge r={r} />
        <div className="diag">
          {msgs.map(([lvl, t, f]) => (
            <div key={t} className={`diag-item ${lvl}`}>
              <div>{lvl === "good" ? "✅" : lvl === "bad" ? "⛔" : "⚠️"}</div>
              <div><b>{t}</b><div className="small muted">{f}</div></div>
            </div>
          ))}
        </div>
      </div>
      <div className="card flat">
        <div className="gauge">
          <div className="gauge-num" style={{ color }}>{r.score}</div>
          <div><b>Mutu potongan</b><div className="small muted">Kecepatan ideal ± {Math.round(r.vOpt)} mm/menit</div></div>
        </div>
        <Slider label="Tebal pelat" unit=" mm" value={p.t} min={6} max={30} onChange={set("t")} scale={["6", "9 / 12 (praktik)", "30"]} />
        <Slider label="Kecepatan potong" unit=" mm/menit" value={p.speed} min={100} max={900} step={10} onChange={set("speed")} />
        <Slider label="Jarak ujung tip ke pelat" unit=" mm" value={p.standoff} min={1} max={15} step={0.5} onChange={set("standoff")} />
        <div className="small muted" style={{ margin: "10px 0 4px" }}>Nyala preheat</div>
        <Seg options={[{ value: 1, label: "Kecil" }, { value: 2, label: "Sedang" }, { value: 3, label: "Besar" }]} value={p.flame} onChange={set("flame")} label="Nyala preheat" />
        <Slider label="Tekanan oksigen potong" unit=" bar" value={p.press} min={1} max={8} step={0.1} onChange={set("press")} />
        <p className="small muted">Model kualitatif — tekanan & kecepatan nyata mengikuti tabel tip pabrikan.</p>
      </div>
    </div>
  );
}

/* ======================================================= prinsip plasma */
export function PlasmaPrinciple() {
  const t = useTime();
  const [phase, setPhase] = useState("potong");
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.2fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg viewBox="0 0 260 300" style={{ width: "100%" }} role="img" aria-label="Prinsip plasma cutting">
          <path d="M80 20 L 180 20 L 180 150 L 150 190 L 110 190 L 80 150 Z" fill="#c87533" opacity="0.9" />
          <path d="M98 20 L 162 20 L 162 140 L 142 175 L 118 175 L 98 140 Z" fill="#0d1218" />
          <rect x="120" y="30" width="20" height="110" rx="4" fill="#d08a4a" />
          <circle cx="130" cy="140" r="4" fill="#475569" />
          {Array.from({ length: 10 }, (_, i) => {
            const k = (t * 0.8 + i / 10) % 1;
            const a = k * 18 + i;
            return <circle key={i} cx={130 + Math.sin(a) * (24 - k * 14)} cy={40 + k * 130} r="2.5" fill="#7dd3fc" opacity="0.8" />;
          })}
          {phase === "pilot" ? (
            <path d={`M130 145 Q ${140 + Math.sin(t * 40) * 4} 160 150 ${175}`} stroke="#e0f2fe" strokeWidth="3" fill="none" />
          ) : (
            <path d="M126 144 L 122 260 L 138 260 L 134 144 Z" fill="#e0f2fe" opacity={0.75 + Math.sin(t * 50) * 0.2} />
          )}
          <rect x="20" y="230" width="220" height="30" fill="#64748b" />
          {phase === "potong" && <rect x="122" y="230" width="16" height="30" fill="#0d1218" />}
          {phase === "potong" && Array.from({ length: 6 }, (_, i) => <circle key={i} cx={130 + Math.sin(i + t * 9) * 6} cy={262 + ((t * 120 + i * 10) % 36)} r="2.5" fill="#ffb057" />)}
          <text x="190" y="80" fill="#93a1b2" style={{ font: "500 10px var(--font)" }}>gas berputar</text>
          <text x="190" y="150" fill="#93a1b2" style={{ font: "500 10px var(--font)" }}>nozzle (+)</text>
          <text x="20" y="150" fill="#93a1b2" style={{ font: "500 10px var(--font)" }}>elektroda (−)</text>
        </svg>
      </div>
      <div>
        <Seg options={[{ value: "pilot", label: "1. Busur pilot" }, { value: "potong", label: "2. Busur dipindah (potong)" }]} value={phase} onChange={setPhase} label="Tahap" />
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          {phase === "pilot" ? (
            <p style={{ margin: 0 }}>Busur kecil menyala di antara elektroda (−) dan nozzle (+) di dalam torch. Gas (udara tekan) yang berputar oleh swirl ring diionisasi menjadi <b>plasma</b>.</p>
          ) : (
            <p style={{ margin: 0 }}>Saat torch didekatkan ke benda kerja (terhubung ke klem +), busur berpindah ke benda kerja. Lubang nozzle yang kecil menyempitkan plasma menjadi pancaran ± 20.000 °C berkecepatan tinggi yang <b>melelehkan dan meniup</b> logam keluar dari alur potong. Bisa memotong semua logam konduktif — termasuk stainless & aluminium yang tidak bisa dipotong oxy-fuel.</p>
          )}
        </div>
        <div className="tbl-wrap" style={{ marginTop: 12 }}>
          <table className="tbl">
            <thead><tr><th></th><th>Oxy-fuel</th><th>Plasma</th></tr></thead>
            <tbody>
              <tr><td>Prinsip</td><td>Oksidasi (pembakaran) besi</td><td>Pelelehan + tiupan gas</td></tr>
              <tr><td>Material</td><td>Baja karbon & paduan rendah saja</td><td>Semua logam konduktif</td></tr>
              <tr><td>Tebal efektif</td><td>Tebal sekali (ratusan mm)</td><td>Tipis–sedang, sangat cepat</td></tr>
              <tr><td>Daerah panas (HAZ)</td><td>Lebar</td><td>Sempit</td></tr>
              <tr><td>Kebutuhan</td><td>Tabung O₂ & bahan bakar</td><td>Listrik + udara tekan</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
