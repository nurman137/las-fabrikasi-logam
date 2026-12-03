import { useMemo, useState } from "react";
import Stage from "../../three/Stage.jsx";
import BeadSim3D from "../../three/BeadSim3D.jsx";
import { Seg, Slider } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";
import { XSection } from "../smaw/Simulator.jsx";
import TransferModes, { MODES } from "./TransferModes.jsx";
import { ctwdOpt, DEF, diagnoseMig, simulateMig, vOpt, WIRES } from "./migModel.js";

export default function MigSim({ proc = "gmaw" }) {
  const [p, setP] = useState(DEF[proc]);
  const [run, setRun] = useState(0);
  const [view, setView] = useState("3d");
  const r = useMemo(() => simulateMig(p), [p]);
  const diag = useMemo(() => diagnoseMig(r, p), [r, p]);
  const set = (k) => (v) => setP((o) => ({ ...o, [k]: v }));
  const W = WIRES[p.w];
  const color = r.score >= 85 ? "var(--ok)" : r.score >= 60 ? "var(--warn)" : "var(--bad)";
  const opts = Object.entries(WIRES).filter(([, v]) => v.proc === proc);
  return (
    <div className="sim">
      <div>
        <div style={{ position: "relative" }}>
          {view === "3d" ? (
            <Stage height={340} camera={{ position: [0.05, 0.12, 0.17], fov: 34 }} target={[0, 0, 0]} minDistance={0.08} maxDistance={0.5} shadowY={-0.0101}>
              <BeadSim3D r={r} runId={run} onDone={() => r.score >= 85 && progress.award(`${proc}.sim`, 30, "Manik las bagus di simulator", 30)} />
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
          <button className="btn primary" onClick={() => { setView("3d"); setRun((n) => n + 1); }}>🔫 Las!</button>
          <button className="btn" onClick={() => setP(DEF[proc])}>↺ Atur ulang</button>
          <span className="pill">Arus ± {r.I} A</span>
          <span className="pill">Masukan panas ± {r.heatIn.toFixed(2)} kJ/mm</span>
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
            <div className="small muted">{r.mode === "fcaw" ? (W.gas ? "FCAW-G" : "FCAW-S") : `Mode transfer: ${MODES[r.mode].name}`}</div>
          </div>
        </div>
        {r.mode !== "fcaw" && (
          <div style={{ maxWidth: 170, margin: "8px 0" }}>
            <TransferModes compactMode={r.mode} />
          </div>
        )}
        <label className="small muted">Kawat &amp; gas</label>
        <select value={p.w} onChange={(e) => setP({ ...p, w: e.target.value, ctwd: ctwdOpt(e.target.value), volt: Math.round(vOpt(e.target.value, p.wfs) * 2) / 2 })} style={{ width: "100%", marginTop: 4 }}>
          {opts.map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <Slider label="Kecepatan kawat (WFS)" unit=" m/min" value={p.wfs} min={2} max={14} step={0.5} onChange={set("wfs")} />
        <Slider label="Tegangan" unit=" V" value={p.volt} min={14} max={34} step={0.5} onChange={set("volt")} help={`Seimbang dengan WFS ini: ± ${vOpt(p.w, p.wfs).toFixed(1)} V`} />
        <Slider label="CTWD / stickout" unit=" mm" value={p.ctwd} min={5} max={35} onChange={set("ctwd")} help={`Disarankan ± ${ctwdOpt(p.w)} mm`} />
        <Slider label="Sudut torch" unit="°" value={p.angle} min={-30} max={30} onChange={set("angle")} scale={["← tarik (drag)", "tegak", "dorong (push) →"]} />
        {W.gas && <Slider label="Debit gas" unit=" L/min" value={p.flow} min={0} max={32} onChange={set("flow")} scale={["0", "12–18", "32"]} />}
        <Slider label="Kecepatan jalan" unit=" mm/s" value={p.speed} min={1.5} max={12} step={0.5} onChange={set("speed")} />
      </div>
    </div>
  );
}
