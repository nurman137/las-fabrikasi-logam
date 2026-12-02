import { useMemo, useState } from "react";
import Stage from "../../three/Stage.jsx";
import BeadSim3D from "../../three/BeadSim3D.jsx";
import { Seg, Slider } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";
import { XSection } from "../smaw/Simulator.jsx";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DEF = { pol: "DCEN", tung: "EWLa2", amp: 110, arc: 2.5, speed: 2, dab: 1.2, flow: 9, dirty: false };

/** Model kualitatif GTAW baja karbon 6 mm, tungsten Ø2,4, pengisi ER70S-6 Ø2,4. */
export function simulateTig(p) {
  const pol = p.pol === "DCEN" ? 1 : p.pol === "AC" ? 0.6 : 0.35;
  const iN = (p.amp - 120) / 40; // ideal ± 90–150 A
  const vR = p.speed / 2;
  const spacing = p.speed * p.dab; // mm per riak
  const heat = (p.amp * pol) / (p.speed * 60);
  const width = clamp(6 * Math.sqrt(heat) * (1 + 0.06 * (p.arc - 2.5)), 2, 14);
  const height = clamp((2.2 / Math.sqrt(vR)) * (1.2 / Math.max(0.5, p.dab)) ** 0.4 * (1 - 0.15 * iN), 0.6, 4);
  const pen = clamp(2.2 * (1 + 0.6 * iN) * pol / Math.pow(vR, 0.3) * (1 - 0.08 * (p.arc - 2.5)), 0.3, 7);
  const d = {
    burn: clamp((iN - 1.2) * 1.5, 0, 1) * clamp((1.2 - vR) * 2 + 0.4, 0, 1),
    undercut: clamp((iN - 0.8) * 1.4, 0, 1) + clamp((vR - 1.8) * 0.8, 0, 1) * 0.6,
    overlap: clamp((-iN - 0.6) * 1.6, 0, 1) + clamp((0.6 - p.dab) * 1.5, 0, 1) * 0.5,
    lof: clamp((-iN - 0.5) * 1.4, 0, 1) + clamp((vR - 2) * 0.8, 0, 1) * 0.5,
    porosity: clamp((5 - p.flow) / 4, 0, 1) + clamp((p.flow - 18) / 6, 0, 1) + clamp((p.arc - 4.5) / 2, 0, 1) * 0.5,
    tung: (p.dirty ? 1 : 0) + clamp((0.8 - p.arc) * 2, 0, 1),
    unstable: (p.pol === "DCEP" ? 1 : 0) + (p.tung === "EWP" && p.pol !== "AC" ? 0.6 : 0) + clamp((p.arc - 4) / 2, 0, 1) * 0.5,
    ripple: clamp((spacing - 3.5) / 2, 0, 1) + clamp((1.2 - spacing) / 1, 0, 1) * 0.5,
    spatter: 0,
  };
  for (const k in d) d[k] = clamp(d[k], 0, 1);
  const W = { burn: 30, undercut: 22, overlap: 20, lof: 26, porosity: 28, tung: 30, unstable: 35, ripple: 10, spatter: 0 };
  let score = 100;
  for (const k in d) score -= d[k] * W[k];
  score = Math.round(clamp(score, 0, 100));
  return { width, height, pen, d, score, spacing, ripple: clamp(spacing * 0.7, 0.8, 4), chevron: clamp((vR - 1) * 0.6, -0.3, 1), aR: 1 };
}

export function diagnoseTig(r, p) {
  const o = [];
  const add = (lvl, title, iso, fix) => o.push({ lvl, title, iso, fix });
  const { d } = r;
  if (d.tung > 0.3) add("bad", "Inklusi tungsten / tungsten terkontaminasi", "3041", p.dirty ? "Tungsten tercelup ke kawah: hentikan, lepaskan, dan gerinda ulang ujungnya." : "Busur terlalu pendek — tungsten hampir menyentuh kawah.");
  if (d.unstable > 0.3) add("bad", "Busur tidak stabil / tungsten membulat", null, p.pol === "DCEP" ? "DCEP memanaskan tungsten — gunakan DCEN untuk baja." : p.tung === "EWP" ? "Tungsten murni (EWP) untuk AC; untuk DC pakai EWLa/EWCe/EWTh." : "Busur terlalu panjang — dekatkan (≈ diameter tungsten).");
  if (d.porosity > 0.25) add(d.porosity > 0.6 ? "bad" : "warn", "Porositas & oksidasi (las hitam/“gosong”)", "2011", p.flow < 6 ? "Debit argon terlalu kecil." : p.flow > 18 ? "Debit argon terlalu besar → turbulen." : "Busur terlalu panjang — perlindungan gas berkurang.");
  if (d.burn > 0.3) add("bad", "Tembus (burn-through)", "510", "Arus terlalu tinggi untuk kecepatan ini.");
  if (d.undercut > 0.25) add("warn", "Undercut", "5011", "Arus terlalu tinggi atau jalan terlalu cepat; tambahkan pengisi di tepi.");
  if (d.overlap > 0.25) add("warn", "Pengisi menggumpal di atas (overlap/kurang fusi)", "506", p.dab < 0.6 ? "Celup terlalu sering — biarkan kawah terbentuk dulu." : "Arus terlalu rendah — pengisi tidak melebur ke logam induk.");
  if (d.lof > 0.25) add(d.lof > 0.6 ? "bad" : "warn", "Kurang fusi / penetrasi dangkal", "401", "Naikkan arus atau perlambat jalan.");
  if (d.ripple > 0.3) add("warn", `Jarak riak tidak ideal (${r.spacing.toFixed(1)} mm)`, null, "Atur ritme celup & kecepatan agar riak ± 2–3 mm (tumpukan koin rapi).");
  if (!o.length) add("good", "Manik TIG rapi!", null, "Riak teratur seperti tumpukan koin, penetrasi cukup, bersih.");
  return o;
}

export default function TigSim() {
  const [p, setP] = useState(DEF);
  const [run, setRun] = useState(0);
  const [view, setView] = useState("3d");
  const r = useMemo(() => simulateTig(p), [p]);
  const diag = useMemo(() => diagnoseTig(r, p), [r, p]);
  const set = (k) => (v) => setP((o) => ({ ...o, [k]: v }));
  const color = r.score >= 85 ? "var(--ok)" : r.score >= 60 ? "var(--warn)" : "var(--bad)";
  return (
    <div className="sim">
      <div>
        <div style={{ position: "relative" }}>
          {view === "3d" ? (
            <Stage height={340} camera={{ position: [0.05, 0.12, 0.17], fov: 34 }} target={[0, 0, 0]} minDistance={0.08} maxDistance={0.5} shadowY={-0.0101}>
              <BeadSim3D r={r} runId={run} onDone={() => r.score >= 85 && progress.award("gtaw.sim", 30, "Manik TIG rapi", 30)} />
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
          <button className="btn primary" onClick={() => { setView("3d"); setRun((n) => n + 1); }}>✨ Las!</button>
          <button className="btn" onClick={() => setP(DEF)}>↺ Atur ulang</button>
          <button className={`btn ${p.dirty ? "primary" : ""}`} onClick={() => setP({ ...p, dirty: !p.dirty })}>{p.dirty ? "🪨 Gerinda ulang tungsten" : "💥 Celupkan tungsten (sengaja)"}</button>
          <span className="pill">Jarak riak ± {r.spacing.toFixed(1)} mm</span>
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
            <div className="small muted">Baja 6 mm · tungsten Ø2,4 · ER70S-6 Ø2,4 · argon</div>
          </div>
        </div>
        <div style={{ margin: "12px 0 4px" }} className="small muted">Polaritas</div>
        <Seg options={["DCEN", "DCEP", "AC"]} value={p.pol} onChange={set("pol")} label="Polaritas" />
        <div style={{ margin: "12px 0 4px" }} className="small muted">Tungsten</div>
        <Seg options={[{ value: "EWLa2", label: "EWLa-2 (biru)" }, { value: "EWP", label: "EWP (hijau)" }]} value={p.tung} onChange={set("tung")} label="Tungsten" />
        <Slider label="Arus" unit=" A" value={p.amp} min={40} max={220} step={5} onChange={set("amp")} scale={["40", "± 90–150", "220"]} />
        <Slider label="Panjang busur" unit=" mm" value={p.arc} min={0.5} max={7} step={0.1} onChange={set("arc")} help="Ideal ≈ diameter tungsten (± 1,5–3 mm)" />
        <Slider label="Kecepatan jalan" unit=" mm/s" value={p.speed} min={0.8} max={6} step={0.1} onChange={set("speed")} />
        <Slider label="Ritme celup pengisi (detik/celup)" unit=" s" value={p.dab} min={0.3} max={2.5} step={0.1} onChange={set("dab")} />
        <Slider label="Debit argon" unit=" L/min" value={p.flow} min={0} max={25} onChange={set("flow")} scale={["0", "± 7–12", "25"]} />
      </div>
    </div>
  );
}
