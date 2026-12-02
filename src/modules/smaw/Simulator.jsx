import { useMemo, useState } from "react";
import Stage from "../../three/Stage.jsx";
import BeadSim3D from "../../three/BeadSim3D.jsx";
import { Seg, Slider } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";
import { DEFAULTS, diagnose, ELECTRODES, simulate } from "./simModel.js";

/** Penampang melintang manik (SVG) — 1 mm = 14 px */
export function XSection({ r }) {
  const S = 14;
  const cx = 210;
  const top = 105;
  const T = 8; // tebal pelat (mm)
  const w = (r.width / 2) * S;
  const h = r.height * S;
  const p = r.pen * S;
  const uc = r.d.undercut > 0.25 ? 3 + r.d.undercut * 6 : 0;
  const ov = r.d.overlap > 0.25 ? r.d.overlap * 14 : 0;
  const cap = ov
    ? `M ${cx - w - ov} ${top} C ${cx - w - ov} ${top - h * 0.6} ${cx - w * 0.8} ${top - h} ${cx} ${top - h} C ${cx + w * 0.8} ${top - h} ${cx + w + ov} ${top - h * 0.6} ${cx + w + ov} ${top}`
    : `M ${cx - w} ${top} Q ${cx - w * 0.75} ${top - h} ${cx} ${top - h} Q ${cx + w * 0.75} ${top - h} ${cx + w} ${top}`;
  const fusion = `M ${cx - w} ${top} Q ${cx - w * 0.6} ${top + p} ${cx} ${top + p} Q ${cx + w * 0.6} ${top + p} ${cx + w} ${top}`;
  const haz = `M ${cx - w - 12} ${top} Q ${cx - w * 0.7 - 8} ${top + p + 14} ${cx} ${top + p + 14} Q ${cx + w * 0.7 + 8} ${top + p + 14} ${cx + w + 12} ${top}`;
  return (
    <svg className="xsec" viewBox="0 0 420 240" role="img" aria-label="Penampang melintang manik las">
      <rect x="20" y={top} width="380" height={T * S} fill="#64748b" />
      {ov > 0 && <text x="394" textAnchor="end" y={top + T * S - 8} fill="#fca5a5" style={{ font: "600 11px var(--font)" }}>garis merah = overlap (tidak menyatu)</text>}
      {uc > 0 && !ov && <text x="394" textAnchor="end" y={top + T * S - 8} fill="#fca5a5" style={{ font: "600 11px var(--font)" }}>takik merah = undercut</text>}
      <path d={haz + " Z"} fill="#5b8def" opacity="0.45" />
      <path d={fusion + " Z"} fill="#f59e0b" opacity="0.9" />
      <path d={cap + " Z"} fill="#f59e0b" />
      {ov > 0 &&
        [-1, 1].map((s) => (
          <line key={s} x1={cx + s * w} y1={top} x2={cx + s * (w + ov)} y2={top} stroke="#f87171" strokeWidth="2.5" />
        ))}
      {uc > 0 &&
        [-1, 1].map((s) => (
          <path key={s} d={`M ${cx + s * (w + 1)} ${top} q ${s * uc * 0.6} ${uc} ${s * uc * 1.4} 0 Z`} fill="#0d1218" stroke="#f87171" strokeWidth="1.5" />
        ))}
      {r.d.porosity > 0.25 &&
        [...Array(Math.round(2 + r.d.porosity * 5))].map((_, i) => (
          <circle key={i} cx={cx - w * 0.5 + ((i * 37) % (w || 1))} cy={top - h * 0.3 + ((i * 13) % 12)} r={1.5 + (i % 3)} fill="#0d1218" />
        ))}
      <line x1={cx + w + 18} y1={top} x2={cx + w + 18} y2={top + p} stroke="#e6ebf1" strokeDasharray="3 3" />
      <text x={cx + w + 24} y={top + p / 2 + 4} className="lbl-s" fill="#e6ebf1" style={{ font: "600 12px var(--font)" }}>
        penetrasi {r.pen.toFixed(1)} mm
      </text>
      <line x1={cx - w} y1={Math.max(16, top - h - 14)} x2={cx + w} y2={Math.max(16, top - h - 14)} stroke="#e6ebf1" />
      <text x={cx} y={Math.max(12, top - h - 20)} textAnchor="middle" fill="#e6ebf1" style={{ font: "600 12px var(--font)" }}>
        lebar {r.width.toFixed(1)} mm · tinggi {r.height.toFixed(1)} mm
      </text>
      <text x="26" y={top + T * S - 8} fill="#cbd5e1" style={{ font: "500 11px var(--font)" }}>Pelat 8 mm</text>
    </svg>
  );
}

export default function Simulator() {
  const [s, setS] = useState(DEFAULTS);
  const [runId, setRunId] = useState(0);
  const [view, setView] = useState("3d");
  const E = ELECTRODES[s.el];
  const r = useMemo(() => simulate(s), [s]);
  const diag = useMemo(() => diagnose(r, s), [r, s]);
  const set = (k) => (v) => setS((o) => ({ ...o, [k]: v }));
  const color = r.score >= 85 ? "var(--ok)" : r.score >= 60 ? "var(--warn)" : "var(--bad)";
  const challenge = [
    { t: "Buat manik dengan skor ≥ 85 (bonus 30 XP)", ok: r.score >= 85 },
    { t: "Sengaja buat undercut, lalu perbaiki" },
    { t: "Cari parameter yang memicu porositas" },
    { t: "Bandingkan penampang E6013 vs E7018" },
  ];

  return (
    <div className="sim">
      <div>
        <div style={{ position: "relative" }}>
          {view === "3d" ? (
            <Stage height={360} camera={{ position: [0.05, 0.12, 0.17], fov: 34 }} target={[0, 0, 0]} minDistance={0.08} maxDistance={0.5} shadowY={-0.0101}>
              <BeadSim3D r={r} runId={runId} onDone={() => progress.simScore(r.score)} />
            </Stage>
          ) : (
            <div style={{ paddingTop: 52, background: "#0d1218", borderRadius: 16, border: "1px solid var(--line)" }}>
              <XSection r={r} />
            </div>
          )}
          <div className="stage-tools">
            <Seg options={[{ value: "3d", label: "3D" }, { value: "x", label: "Penampang" }]} value={view} onChange={setView} label="Tampilan" />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn primary" onClick={() => { setView("3d"); setRunId((n) => n + 1); }}>🔥 Las!</button>
          <button className="btn" onClick={() => setS(DEFAULTS)}>↺ Atur ulang</button>
          <span className="small muted">Ubah parameter, lalu tekan <b>Las!</b> untuk melihat manik terbentuk.</span>
        </div>
        <div className="diag">
          {diag.map((x, i) => (
            <div key={i} className={`diag-item ${x.lvl}`}>
              <div>{x.lvl === "good" ? "✅" : x.lvl === "bad" ? "⛔" : "⚠️"}</div>
              <div>
                <b>{x.title}</b> {x.iso && <span className="iso">ISO 6520-1 no. {x.iso}</span>}
                <div className="small muted">{x.fix}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="card flat">
        <div className="gauge">
          <div className="gauge-num" style={{ color }}>{r.score}</div>
          <div>
            <b>Skor manik</b>
            <div className="small muted">{r.score >= 85 ? "Diterima — rapi & sehat" : r.score >= 60 ? "Perlu perbaikan" : "Ditolak — ulangi"}</div>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label className="small muted">Elektroda</label>
          <select
            value={s.el}
            onChange={(e) => {
              const k = e.target.value;
              const el = ELECTRODES[k];
              setS((o) => ({ ...o, el: k, amp: Math.round((el.lo + el.hi) / 2), arc: el.d }));
            }}
            style={{ width: "100%", marginTop: 4 }}
          >
            {Object.entries(ELECTRODES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label} ({v.lo}–{v.hi} A)
              </option>
            ))}
          </select>
        </div>
        <Slider label="Arus" unit=" A" value={s.amp} min={Math.round(E.lo * 0.6)} max={Math.round(E.hi * 1.35)} onChange={set("amp")} scale={["rendah", `${E.lo}–${E.hi} A`, "tinggi"]} />
        <Slider label="Panjang busur" unit=" mm" value={s.arc} min={0.5} max={8} step={0.1} onChange={set("arc")} scale={["menempel", `≈ ${E.d} mm`, "panjang"]} />
        <Slider label="Kecepatan jalan" unit=" mm/s" value={s.speed} min={1} max={7} step={0.1} onChange={set("speed")} scale={["lambat", "±3 mm/s", "cepat"]} help={`≈ ${Math.round(s.speed * 60)} mm/menit`} />
        <Slider label="Sudut tarik (drag)" unit="°" value={s.angle} min={0} max={45} onChange={set("angle")} scale={["tegak", "10–20°", "landai"]} />
        <div className="small muted" style={{ marginTop: 10 }}>
          <b>Tantangan &amp; eksperimen:</b>
          <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
            {challenge.map((c) => (
              <li key={c.t}>{c.ok ? "✅ " : ""}{c.t}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
