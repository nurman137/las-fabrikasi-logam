import { useState } from "react";
import { Seg } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";

// Ringkasan batas ISO 5817 (pelat t > 3 mm) untuk latihan. Verifikasi dengan ISO 5817 edisi yang berlaku.
const R = (x) => Math.round(x * 100) / 100;
export const LIMITS = {
  crack: { name: "Retak (100)", unit: "", rule: { B: "tidak boleh", C: "tidak boleh", D: "tidak boleh" }, max: () => -1 },
  pore: {
    name: "Pori permukaan (2017), diameter d",
    unit: "mm",
    rule: { B: "tidak boleh", C: "d ≤ 0,2·t, maks. 2 mm", D: "d ≤ 0,3·t, maks. 3 mm" },
    max: (lv, c) => (lv === "B" ? -1 : lv === "C" ? Math.min(0.2 * c.t, 2) : Math.min(0.3 * c.t, 3)),
  },
  undercut: {
    name: "Undercut (5011), kedalaman h",
    unit: "mm",
    rule: { B: "h ≤ 0,05·t, maks. 0,5 mm", C: "h ≤ 0,1·t, maks. 0,5 mm", D: "h ≤ 0,2·t, maks. 1 mm" },
    max: (lv, c) => (lv === "B" ? Math.min(0.05 * c.t, 0.5) : lv === "C" ? Math.min(0.1 * c.t, 0.5) : Math.min(0.2 * c.t, 1)),
  },
  reinf: {
    name: "Penguat berlebih (502), tinggi h",
    unit: "mm",
    rule: { B: "h ≤ 1 mm + 0,1·b, maks. 5 mm", C: "h ≤ 1 mm + 0,15·b, maks. 7 mm", D: "h ≤ 1 mm + 0,25·b, maks. 10 mm" },
    max: (lv, c) => (lv === "B" ? Math.min(1 + 0.1 * c.b, 5) : lv === "C" ? Math.min(1 + 0.15 * c.b, 7) : Math.min(1 + 0.25 * c.b, 10)),
  },
  mis: {
    name: "Misalignment pelat (507), h",
    unit: "mm",
    rule: { B: "h ≤ 0,1·t, maks. 3 mm", C: "h ≤ 0,15·t, maks. 4 mm", D: "h ≤ 0,25·t, maks. 5 mm" },
    max: (lv, c) => (lv === "B" ? Math.min(0.1 * c.t, 3) : lv === "C" ? Math.min(0.15 * c.t, 4) : Math.min(0.25 * c.t, 5)),
  },
  arc: { name: "Arc strike (601)", unit: "", rule: { B: "tidak boleh", C: "tidak boleh", D: "boleh bila sifat logam tidak terpengaruh" }, max: (lv) => (lv === "D" ? 1 : -1) },
};

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const q = (x, s = 0.1) => Math.round(x / s) * s;

function makeCase() {
  const t = pick([6, 9, 10, 12, 16]);
  const b = pick([10, 12, 14, 16, 18]);
  const lv = pick(["B", "C", "C", "D"]);
  const c = { t, b, lv };
  const items = [];
  const keys = ["undercut", "reinf", "pore", "mis"].sort(() => Math.random() - 0.5).slice(0, 3);
  for (const k of keys) {
    const L = LIMITS[k];
    const lim = L.max(lv, c);
    let v;
    if (lim <= 0) v = q(0.5 + Math.random() * 1.5);
    else v = q(lim * (Math.random() < 0.5 ? 0.5 + Math.random() * 0.45 : 1.1 + Math.random() * 0.6));
    items.push({ k, v: Math.max(0.1, R(v)) });
  }
  if (Math.random() < 0.35) items.push({ k: pick(["crack", "arc"]), v: 1 });
  return { ...c, items };
}

function verdict(c, it) {
  const lim = LIMITS[it.k].max(c.lv, c);
  if (LIMITS[it.k].unit === "") return lim > 0; // ada/tidak
  if (lim < 0) return false;
  return it.v <= lim + 1e-9;
}

export function LimitsTable() {
  const [lv, setLv] = useState("C");
  return (
    <div>
      <Seg options={[{ value: "B", label: "B (ketat)" }, { value: "C", label: "C (menengah)" }, { value: "D", label: "D (moderat)" }]} value={lv} onChange={setLv} label="Tingkat mutu" />
      <div className="tbl-wrap" style={{ marginTop: 10 }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Ketidaksempurnaan</th>
              <th>Batas tingkat {lv}</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(LIMITS).map((L) => (
              <tr key={L.name}>
                <td>{L.name}</td>
                <td className={L.rule[lv] === "tidak boleh" ? "" : "mono"} style={L.rule[lv] === "tidak boleh" ? { color: "var(--bad)", fontWeight: 700 } : null}>
                  {L.rule[lv]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>t = tebal pelat, b = lebar manik. Ringkasan untuk pelat &gt; 3 mm — cocokkan dengan ISO 5817 edisi yang dipakai di proyek / WPS.</p>
    </div>
  );
}

export function AcceptanceTrainer() {
  const [c, setC] = useState(() => makeCase());
  const [pickd, setPickd] = useState({});
  const [checked, setChecked] = useState(false);
  const all = c.items.every((_, i) => pickd[i] !== undefined);
  const correct = c.items.filter((it, i) => pickd[i] === verdict(c, it)).length;
  const finalAccept = c.items.every((it) => verdict(c, it));
  const doCheck = () => {
    setChecked(true);
    if (correct === c.items.length) progress.award("inspeksi.putuskan", 10, "Keputusan inspeksi tepat", 40);
  };
  const next = () => {
    setC(makeCase());
    setPickd({});
    setChecked(false);
  };
  return (
    <div className="card flat">
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <span className="pill molten">Tingkat mutu {c.lv}</span>
        <span className="pill">Tebal pelat t = {c.t} mm</span>
        <span className="pill">Lebar manik b = {c.b} mm</span>
      </div>
      <p className="small muted" style={{ margin: "10px 0" }}>Hasil pengukuranmu pada butt joint. Putuskan setiap temuan: <b>Terima</b> atau <b>Tolak</b>.</p>
      <div className="diag">
        {c.items.map((it, i) => {
          const L = LIMITS[it.k];
          const ok = verdict(c, it);
          const lim = L.max(c.lv, c);
          return (
            <div key={i} className={`diag-item ${checked ? (pickd[i] === ok ? "good" : "bad") : ""}`} style={{ alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 220px" }}>
                <b>{L.name}</b>
                <div className="mono small">{L.unit ? `terukur: ${it.v} ${L.unit}` : "ditemukan"}</div>
                {checked && (
                  <div className="small muted">
                    Batas {c.lv}: {L.rule[c.lv]}
                    {L.unit && lim > 0 ? ` → ${R(lim)} mm` : ""} · seharusnya <b>{ok ? "TERIMA" : "TOLAK"}</b>
                  </div>
                )}
              </div>
              <div className="seg">
                <button className={pickd[i] === true ? "on" : ""} onClick={() => !checked && setPickd({ ...pickd, [i]: true })}>✔ Terima</button>
                <button className={pickd[i] === false ? "on" : ""} onClick={() => !checked && setPickd({ ...pickd, [i]: false })}>✖ Tolak</button>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
        {!checked ? (
          <button className="btn primary" disabled={!all} onClick={doCheck}>Periksa keputusan</button>
        ) : (
          <>
            <span className={`pill ${correct === c.items.length ? "ok" : ""}`}>Benar {correct}/{c.items.length}</span>
            <span className="small">Kesimpulan las: <b style={{ color: finalAccept ? "var(--ok)" : "var(--bad)" }}>{finalAccept ? "DITERIMA" : "DITOLAK / PERLU PERBAIKAN"}</b></span>
            <button className="btn" onClick={next}>Kasus berikutnya →</button>
          </>
        )}
      </div>
    </div>
  );
}
