import { useEffect, useRef, useState } from "react";
import { Seg } from "../../components/ui.jsx";

export const MODES = {
  short: {
    name: "Short circuit",
    period: 0.9,
    cond: "Tegangan & WFS rendah (± 16–21 V)",
    gas: "CO₂ atau Ar/CO₂",
    pos: "Semua posisi",
    use: "Pelat tipis, root pass, celah lebar, posisi sulit. Masukan panas rendah.",
    risk: "Pada pelat tebal berisiko kurang fusi (cold lap) — tidak selalu diizinkan untuk las struktur kritis tanpa kualifikasi.",
  },
  globular: {
    name: "Globular",
    period: 1.5,
    cond: "Tegangan menengah, di atas short circuit tetapi di bawah arus transisi",
    gas: "Selalu terjadi dengan 100% CO₂ pada arus tinggi",
    pos: "Datar & horizontal",
    use: "Jarang sengaja dipilih; deposisi cukup tinggi dan murah dengan CO₂.",
    risk: "Tetesan besar & tak beraturan → spatter banyak, manik kasar.",
  },
  spray: {
    name: "Spray",
    period: 0.12,
    cond: "Tegangan & arus tinggi, di atas arus transisi (mis. ± 24–30 V)",
    gas: "Wajib gas kaya argon (≥ ± 80% Ar, mis. M20/M21)",
    pos: "Datar & fillet horizontal saja",
    use: "Pelat tebal, deposisi tinggi, penetrasi dalam, spatter sangat sedikit, busur halus (berdesis).",
    risk: "Kawah besar & cair → tidak bisa di posisi vertikal/atas kepala; panas tinggi.",
  },
  pulse: {
    name: "Pulsa (pulsed spray)",
    period: 0.55,
    cond: "Mesin berpulsa: arus dasar rendah + puncak tinggi (satu tetes per pulsa)",
    gas: "Gas kaya argon",
    pos: "Semua posisi",
    use: "Keunggulan spray (spatter rendah) dengan panas rata-rata rendah. Cocok untuk posisi sulit & pelat sedang.",
    risk: "Butuh mesin sinergik/pulsa & pengaturan lebih rumit.",
  },
};

// geometri (px)
const TIP_Y = 70;
const POOL_Y = 236;
const CX = 160;

function frame(mode, t) {
  const P = MODES[mode].period;
  const p = (t % P) / P;
  const drops = [];
  let wire = 150; // ujung kawat (y)
  let ball = 5;
  let arc = true;
  let neck = 0;
  if (mode === "short") {
    if (p < 0.55) {
      wire = 165 + p * 40;
      ball = 4 + p * 6;
    } else if (p < 0.8) {
      wire = 187 + ((p - 0.55) / 0.25) * (POOL_Y - 8 - 187);
      ball = 7.5;
      arc = p < 0.62;
    } else {
      wire = POOL_Y - 8;
      ball = 7.5;
      arc = false;
      neck = (p - 0.8) / 0.2;
    }
  } else if (mode === "globular") {
    wire = 150;
    ball = 4 + Math.min(1, p / 0.7) * 11;
    if (p > 0.7) {
      const k = (p - 0.7) / 0.3;
      ball = 4;
      drops.push({ x: CX + Math.sin(t * 7) * 10 * k, y: 150 + 14 + k * k * (POOL_Y - 170), r: 13 });
    }
  } else if (mode === "spray") {
    wire = 178;
    ball = 0;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const k = ((t * 9 + i / n) % 1);
      drops.push({ x: CX + Math.sin(i * 2.3) * 2, y: 182 + k * (POOL_Y - 186), r: 2.4 });
    }
  } else {
    wire = 172;
    ball = p < 0.7 ? 3 + p * 4 : 3;
    if (p > 0.62 && p < 0.98) {
      const k = (p - 0.62) / 0.36;
      drops.push({ x: CX, y: 178 + k * (POOL_Y - 182), r: 5 });
    }
  }
  return { wire, ball, arc, neck, drops, p };
}

function current(mode, p) {
  if (mode === "short") return p < 0.62 ? 0.35 - p * 0.15 : p < 0.8 ? 0.35 + ((p - 0.62) / 0.18) * 0.55 : 0.9;
  if (mode === "globular") return 0.55 + Math.sin(p * 40) * 0.05;
  if (mode === "spray") return 0.8 + Math.sin(p * 60) * 0.02;
  return p > 0.55 && p < 0.7 ? 0.95 : 0.22;
}

export default function TransferModes({ initial = "short", compactMode }) {
  const [mode, setMode] = useState(initial);
  const m = compactMode || mode;
  const [t, setT] = useState(0);
  const [slow, setSlow] = useState(true);
  const raf = useRef();
  useEffect(() => {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((x) => x + dt * (slow ? 0.6 : 1.4));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [slow]);
  const f = frame(m, t);
  const M = MODES[m];
  // gelombang arus (riwayat 2 periode)
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const tt = t - (120 - i) * (M.period * 2.2) / 120;
    const pp = ((tt % M.period) + M.period) % M.period / M.period;
    pts.push(`${10 + i * 2.5},${330 - current(m, pp) * 60}`);
  }
  const arcPath = m === "spray"
    ? `M${CX - 6} ${f.wire} L ${CX - 26} ${POOL_Y} L ${CX + 26} ${POOL_Y} L ${CX + 6} ${f.wire} Z`
    : `M${CX - 5} ${f.wire + f.ball} L ${CX - 18} ${POOL_Y} L ${CX + 18} ${POOL_Y} L ${CX + 5} ${f.wire + f.ball} Z`;
  const svg = (
    <svg viewBox="0 0 320 345" style={{ width: "100%", display: "block" }} role="img" aria-label={`Mode transfer ${M.name}`}>
      <defs>
        <radialGradient id="tmArc" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#bfe3ff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#5aa9ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* nozzle & contact tip */}
      <path d={`M${CX - 34} 20 L ${CX - 26} ${TIP_Y + 10} L ${CX - 18} ${TIP_Y + 10} L ${CX - 24} 20 Z M${CX + 34} 20 L ${CX + 26} ${TIP_Y + 10} L ${CX + 18} ${TIP_Y + 10} L ${CX + 24} 20 Z`} fill="#c87533" />
      <rect x={CX - 7} y="20" width="14" height={TIP_Y - 20} fill="#d08a4a" />
      {/* gas */}
      {m !== "fcaws" &&
        [0, 1, 2, 3].map((i) => (
          <circle key={i} cx={CX + (i - 1.5) * 18} cy={TIP_Y + 20 + ((t * 120 + i * 40) % 140)} r="4" fill="#4ade80" opacity="0.25" />
        ))}
      {/* kawat */}
      <rect x={CX - 3} y={TIP_Y} width="6" height={Math.max(0, f.wire - TIP_Y)} fill="#d6a36a" />
      {m === "spray" && <path d={`M${CX - 3} ${f.wire} L ${CX} ${f.wire + 8} L ${CX + 3} ${f.wire} Z`} fill="#ffd27a" />}
      {f.ball > 0 && <ellipse cx={CX} cy={f.wire + f.ball * 0.8} rx={f.ball} ry={f.ball * 0.95} fill="#ffd27a" />}
      {f.neck > 0 && <rect x={CX - 3 + f.neck * 2} y={f.wire - 4} width={6 - f.neck * 4} height="6" fill="#ffd27a" />}
      {/* busur */}
      {f.arc && <path d={arcPath} fill="url(#tmArc)" opacity={0.75 + Math.random() * 0.25} />}
      {/* tetesan */}
      {f.drops.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#ffd27a" />
      ))}
      {/* spatter globular */}
      {m === "globular" && f.p > 0.9 && [0, 1, 2].map((i) => <circle key={i} cx={CX + 40 + i * 14} cy={POOL_Y - 20 - i * 9} r="2" fill="#ffb057" />)}
      {/* kawah & pelat */}
      <ellipse cx={CX} cy={POOL_Y + 4} rx={m === "spray" ? 48 : m === "short" ? 26 : 36} ry="9" fill="#ff9a3d" />
      <rect x="10" y={POOL_Y + 8} width="300" height="24" fill="#64748b" />
      {/* label short */}
      {m === "short" && !f.arc && <text x={CX + 30} y={POOL_Y - 30} fill="#fca5a5" style={{ font: "700 12px var(--font)" }}>hubung singkat — busur padam</text>}
      {/* grafik arus */}
      <rect x="10" y="262" width="300" height="76" rx="6" fill="#0d1218" stroke="#243140" />
      <polyline points={pts.join(" ")} fill="none" stroke="#ffb057" strokeWidth="2" />
      <text x="16" y="276" fill="#93a1b2" style={{ font: "600 10px var(--font)" }}>arus las (ilustrasi)</text>
    </svg>
  );
  if (compactMode) return svg;
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.2fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        {svg}
        <label className="toggle small" style={{ marginTop: 6 }}>
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} /> Gerak lambat (aslinya puluhan–ratusan kali per detik)
        </label>
      </div>
      <div>
        <Seg options={Object.entries(MODES).map(([k, v]) => ({ value: k, label: v.name.split(" (")[0] }))} value={mode} onChange={setMode} label="Mode transfer" />
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          <h3>{M.name}</h3>
          <div className="tbl-wrap">
            <table className="tbl">
              <tbody>
                <tr><td>Kondisi</td><td>{M.cond}</td></tr>
                <tr><td>Gas</td><td>{M.gas}</td></tr>
                <tr><td>Posisi</td><td>{M.pos}</td></tr>
                <tr><td>Kegunaan</td><td>{M.use}</td></tr>
                <tr><td>Perhatian</td><td>{M.risk}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>Angka tegangan adalah kisaran umum untuk kawat baja Ø1,0–1,2 mm; batas tepatnya bergantung diameter kawat, gas, dan mesin.</p>
      </div>
    </div>
  );
}
