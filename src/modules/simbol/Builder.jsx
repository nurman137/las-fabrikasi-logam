import { useState } from "react";
import Stage from "../../three/Stage.jsx";
import SymbolJoint3D from "../../three/SymbolJoint3D.jsx";
import { Seg } from "../../components/ui.jsx";
import WeldSymbol from "./WeldSymbol.jsx";
import { DEFAULT_SPEC, describe, PROCESS, TYPES } from "./spec.js";

/** Symbol Builder: susun simbol -> lihat sambungan 3D & terjemahannya. */
export default function Builder() {
  const [s, setS] = useState(DEFAULT_SPEC);
  const set = (k) => (v) => setS((o) => ({ ...o, [k]: v }));
  const T = TYPES[s.type];
  const changeType = (t) =>
    setS((o) => ({
      ...o,
      type: t,
      angle: t === "bevel" || t === "j" ? 45 : 60,
      inter: t === "fillet" ? o.inter : false,
      allAround: t === "fillet" ? o.allAround : false,
    }));
  return (
    <div>
      <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)" }}>
        <div>
          <WeldSymbol s={s} />
          <div className="sentence" style={{ marginTop: 12 }}>
            <b>Artinya:</b> {describe(s)}
          </div>
        </div>
        <div style={{ position: "relative" }}>
          <Stage key={s.type === "fillet" ? "f" : "g"} height={330} camera={s.type === "fillet" ? { position: [0.1, 0.19, 0.36], fov: 34 } : { position: [0.215, 0.04, 0.085], fov: 34 }} target={s.type === "fillet" ? [0, 0.02, 0] : [0.15, 0.002, 0]} minDistance={0.15} maxDistance={0.9} shadowY={-0.012}>
            <SymbolJoint3D spec={s} />
          </Stage>
          <span className="stage-hint">{s.type === "fillet" ? "Panah biru = panah simbol · seret untuk melihat sisi lain" : "Lihat penampang alur di ujung pelat · panah biru = panah simbol"}</span>
        </div>
      </div>

      <div className="card flat" style={{ marginTop: 16 }}>
        <div className="formrow">
          <label className="lbl">Standar</label>
          <Seg options={["AWS", "ISO"]} value={s.std} onChange={set("std")} label="Standar" />
          <span className="small muted">{s.std === "AWS" ? "AWS A2.4" : "ISO 2553 sistem A (garis referensi ganda)"}</span>
        </div>
        <div className="formrow">
          <label className="lbl">Jenis las</label>
          <div className="chips">
            {Object.entries(TYPES).map(([k, v]) => (
              <button key={k} className={`chip ${s.type === k ? "on" : ""}`} onClick={() => changeType(k)}>
                {v.name.split(" (")[0]}
              </button>
            ))}
          </div>
        </div>
        <div className="formrow">
          <label className="lbl">Letak las</label>
          <Seg options={[{ value: "arrow", label: "Sisi panah" }, { value: "other", label: "Sisi lain" }, { value: "both", label: "Kedua sisi" }]} value={s.side} onChange={set("side")} label="Sisi" />
        </div>
        {s.type === "fillet" ? (
          <div className="formrow">
            <label className="lbl">Ukuran (mm)</label>
            <input type="number" min={3} max={16} value={s.size} onChange={(e) => set("size")(Math.max(3, Math.min(16, Number(e.target.value) || 3)))} aria-label="Ukuran fillet" />
            {s.std === "ISO" && (
              <Seg options={[{ value: "z", label: "z = kaki" }, { value: "a", label: "a = leher" }]} value={s.isoPrefix} onChange={set("isoPrefix")} label="Notasi ukuran ISO" />
            )}
            <span className="small muted">{s.std === "AWS" ? "AWS: angka = ukuran kaki (leg)" : "ISO: huruf a/z wajib ditulis"}</span>
          </div>
        ) : (
          <div className="formrow">
            {s.type !== "square" && (
              <>
                <label className="lbl">Sudut alur</label>
                <Seg options={(s.type === "bevel" || s.type === "j" ? [30, 45, 50] : [45, 60, 70]).map((v) => ({ value: v, label: `${v}°` }))} value={s.angle} onChange={set("angle")} label="Sudut" />
              </>
            )}
            <label className="lbl">Celah akar</label>
            <Seg options={[0, 2, 3].map((v) => ({ value: v, label: `${v} mm` }))} value={s.root} onChange={set("root")} label="Celah akar" />
          </div>
        )}
        {s.type === "fillet" && (
          <div className="formrow">
            <label className="toggle">
              <input type="checkbox" checked={s.inter} onChange={(e) => setS((o) => ({ ...o, inter: e.target.checked, allAround: false }))} />
              Las terputus (intermittent)
            </label>
            {s.inter && (
              <>
                <label className="small muted">panjang</label>
                <input type="number" min={25} max={100} step={5} value={s.len} onChange={(e) => set("len")(Math.max(25, Math.min(100, Number(e.target.value) || 25)))} aria-label="Panjang segmen" />
                <label className="small muted">pitch</label>
                <input type="number" min={s.len + 25} max={250} step={5} value={s.pitch} onChange={(e) => set("pitch")(Math.max(s.len + 25, Math.min(250, Number(e.target.value) || 100)))} aria-label="Pitch" />
              </>
            )}
          </div>
        )}
        <div className="formrow">
          {s.type === "fillet" && (
            <label className="toggle">
              <input type="checkbox" checked={s.allAround} onChange={(e) => setS((o) => ({ ...o, allAround: e.target.checked, inter: false }))} />
              Las keliling (all around)
            </label>
          )}
          <label className="toggle">
            <input type="checkbox" checked={s.field} onChange={(e) => set("field")(e.target.checked)} />
            Las lapangan (field weld)
          </label>
          <label className="lbl" style={{ minWidth: 0 }}>Proses (ekor)</label>
          <select value={s.tail} onChange={(e) => set("tail")(e.target.value)} aria-label="Proses">
            {Object.entries(PROCESS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.name} — ISO {v.iso}
              </option>
            ))}
          </select>
        </div>
        {(s.type === "bevel" || s.type === "j") && (
          <div className="callout tip" style={{ margin: "8px 0 0" }}>
            <div className="ic">👉</div>
            <div>
              Pada simbol <b>bevel</b> dan <b>J</b>, panah harus menunjuk ke <b>pelat yang disiapkan (dibevel)</b>. Kaki tegak
              simbol selalu digambar di kiri.
            </div>
          </div>
        )}
        {s.allAround && (
          <div className="small muted" style={{ marginTop: 6 }}>Las keliling dipakai untuk mengelas seluruh keliling bagian, mis. padeye atau pipa yang menembus pelat (lihat W6 di welding map).</div>
        )}
      </div>
    </div>
  );
}
