import { useMemo, useState } from "react";
import { Seg, Slider } from "../../components/ui.jsx";

const RHO = 7.85; // g/cm³ baja
const DEP_PER_ROD = 11; // g logam las per batang Ø2,6 × 350 mm (perkiraan kasar)

/** Hitung geometri alur (mm) */
export function grooveCalc({ type, t, angle, rf, g }) {
  const tan = Math.tan(((angle / 2) * Math.PI) / 180);
  let area;
  let top;
  let bot;
  if (type === "I") {
    area = g * t;
    top = g;
    bot = g;
  } else if (type === "V") {
    const h = Math.max(0, t - rf);
    area = h * h * tan + g * t;
    top = g + 2 * h * tan;
    bot = g;
  } else {
    const h = Math.max(0, (t - rf) / 2);
    area = 2 * h * h * tan + g * t;
    top = g + 2 * h * tan;
    bot = top;
  }
  // penguat muka (+ akar / muka kedua) ≈ 2/3 · lebar · tinggi
  const capA = (2 / 3) * (top + 3) * 1.5;
  const rootA = type === "X" || type === "I" ? (2 / 3) * (bot + 3) * 1.5 : (2 / 3) * (g + 2) * 1;
  const total = area + capA + rootA;
  const massPerM = (total * 1000 * RHO) / 1000; // mm² × 1000 mm = mm³ ; × 7,85e-3 g/mm³
  return { area, total, top, bot, massPerM, rods: massPerM / DEP_PER_ROD };
}

function advice(p, r) {
  const out = [];
  if (p.type === "I" && p.t > 6) out.push(["bad", `Pelat ${p.t} mm terlalu tebal untuk alur persegi (I) — penetrasi tidak akan tembus. Gunakan alur V.`]);
  if (p.type === "V" && p.t > 16) out.push(["warn", `Pelat ${p.t} mm: alur V tunggal butuh banyak logam las & menimbulkan distorsi sudut besar. Pertimbangkan alur X (bandingkan luasnya).`]);
  if (p.type === "X" && p.t < 12) out.push(["warn", "Alur X untuk pelat tipis kurang praktis (harus membalik benda kerja & back gouging)."]);
  if (p.type !== "I" && p.angle < 45) out.push(["bad", "Sudut alur terlalu sempit untuk SMAW — elektroda sulit menjangkau akar: risiko kurang fusi (401) & inklusi terak (301)."]);
  if (p.type !== "I" && p.angle > 70) out.push(["warn", "Sudut alur terlalu lebar — boros logam las, waktu, dan memperbesar distorsi."]);
  if (p.g < 1.5 && p.rf > 1.5) out.push(["bad", "Celah kecil + root face tebal: penetrasi akar tidak tembus (402)."]);
  if (p.g > 4) out.push(["warn", "Celah terlalu lebar: sulit menjembatani akar, risiko tembus (510) dan logam las berlebih."]);
  if (p.type !== "I" && p.rf > 3) out.push(["warn", "Root face terlalu tebal untuk SMAW: penetrasi akar sulit tercapai."]);
  if (p.type !== "I" && p.rf < 0.5 && p.g > 2.5) out.push(["warn", "Tanpa root face dengan celah lebar: akar mudah jebol (burn-through)."]);
  if (!out.length) out.push(["good", "Geometri alur masuk akal untuk SMAW. Periksa lagi dengan WPS / ISO 9692-1."]);
  return out;
}

function Drawing({ p }) {
  const S = Math.min(14, 260 / Math.max(10, p.t));
  const cx = 240;
  const top = 60;
  const T = p.t * S;
  const g = (p.g / 2) * S;
  const tan = Math.tan(((p.angle / 2) * Math.PI) / 180);
  const rf = p.rf * S;
  let edge; // titik tepi pelat kanan dari bawah ke atas (koordinat lokal mm)
  if (p.type === "I") edge = [[p.g / 2, 0], [p.g / 2, p.t]];
  else if (p.type === "V") edge = [[p.g / 2, 0], [p.g / 2, p.rf], [p.g / 2 + (p.t - p.rf) * tan, p.t]];
  else {
    const h = (p.t - p.rf) / 2;
    edge = [[p.g / 2 + h * tan, 0], [p.g / 2, h], [p.g / 2, h + p.rf], [p.g / 2 + h * tan, p.t]];
  }
  const X = (u) => cx + u * S;
  const Yy = (v) => top + T - v * S;
  const right = [...edge.map(([u, v]) => `${X(u)},${Yy(v)}`), `${X(p.g / 2 + 40)},${Yy(p.t)}`, `${X(p.g / 2 + 40)},${Yy(0)}`];
  const left = [...edge.map(([u, v]) => `${X(-u)},${Yy(v)}`), `${X(-p.g / 2 - 40)},${Yy(p.t)}`, `${X(-p.g / 2 - 40)},${Yy(0)}`];
  const tw = edge[edge.length - 1][0];
  return (
    <svg viewBox={`0 0 480 ${top + T + 70}`} className="xsec" style={{ background: "#0d1218", borderRadius: 12, border: "1px solid var(--line)" }} role="img" aria-label="Penampang alur">
      <polygon points={right.join(" ")} fill="#64748b" stroke="#94a3b8" />
      <polygon points={left.join(" ")} fill="#64748b" stroke="#94a3b8" />
      {/* celah akar */}
      <line x1={X(-p.g / 2)} y1={Yy(0) + 18} x2={X(p.g / 2)} y2={Yy(0) + 18} stroke="#fbbf24" />
      <text x={cx} y={Yy(0) + 34} textAnchor="middle" fill="#fbbf24" style={{ font: "600 12px var(--font)" }}>celah {p.g} mm</text>
      {p.type !== "I" && (
        <>
          <text x={X(tw) + 6} y={Yy(p.t) - 8} fill="#7dd3fc" style={{ font: "600 12px var(--font)" }}>sudut {p.angle}°</text>
          <text x={X(p.g / 2) + 8} y={p.type === "V" ? Yy(p.rf / 2) + 4 : Yy(p.t / 2) + 4} fill="#86efac" style={{ font: "600 12px var(--font)" }}>root face {p.rf} mm</text>
        </>
      )}
      <line x1={X(-p.g / 2 - 40) + 8} y1={Yy(0)} x2={X(-p.g / 2 - 40) + 8} y2={Yy(p.t)} stroke="#e6ebf1" />
      <text x={X(-p.g / 2 - 40) + 14} y={Yy(p.t / 2) + 4} fill="#e6ebf1" style={{ font: "600 12px var(--font)" }}>t = {p.t} mm</text>
      <text x={cx} y={top - 26} textAnchor="middle" fill="#93a1b2" style={{ font: "500 12px var(--font)" }}>{p.type === "X" ? "sisi 1 ↑   (dilas dua sisi)   ↓ sisi 2" : "↑ sisi pengelasan"}</text>
    </svg>
  );
}

export default function BevelLab() {
  const [p, setP] = useState({ type: "V", t: 9, angle: 60, rf: 1.5, g: 2.5 });
  const set = (k) => (v) => setP((o) => ({ ...o, [k]: v }));
  const r = useMemo(() => grooveCalc(p), [p]);
  const alt = useMemo(() => grooveCalc({ ...p, type: p.type === "X" ? "V" : "X" }), [p]);
  const adv = advice(p, r);
  return (
    <div className="sim">
      <div>
        <Drawing p={p} />
        <div className="grid3" style={{ marginTop: 12 }}>
          <div className="card flat center">
            <div className="small muted">Luas alur + penguat</div>
            <div className="mono" style={{ fontSize: "1.5rem", fontWeight: 800 }}>{r.total.toFixed(0)} mm²</div>
          </div>
          <div className="card flat center">
            <div className="small muted">Logam las per meter</div>
            <div className="mono" style={{ fontSize: "1.5rem", fontWeight: 800 }}>{(r.massPerM / 1000).toFixed(2)} kg</div>
          </div>
          <div className="card flat center">
            <div className="small muted">± Elektroda Ø2,6 per meter</div>
            <div className="mono" style={{ fontSize: "1.5rem", fontWeight: 800 }}>{Math.ceil(r.rods)} batang</div>
          </div>
        </div>
        {p.type !== "I" && (
          <p className="small muted" style={{ marginTop: 8 }}>
            Dibanding alur {p.type === "X" ? "V tunggal" : "X (V ganda)"} dengan ukuran yang sama: {alt.total.toFixed(0)} mm² (
            {alt.total > r.total ? "+" : ""}
            {(((alt.total - r.total) / r.total) * 100).toFixed(0)}%).
          </p>
        )}
        <div className="diag">
          {adv.map(([lvl, msg], i) => (
            <div key={i} className={`diag-item ${lvl}`}>
              <div>{lvl === "good" ? "✅" : lvl === "bad" ? "⛔" : "⚠️"}</div>
              <div>{msg}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card flat">
        <label className="small muted">Jenis alur</label>
        <div style={{ margin: "6px 0 4px" }}>
          <Seg options={[{ value: "I", label: "Persegi (I)" }, { value: "V", label: "V tunggal" }, { value: "X", label: "X (V ganda)" }]} value={p.type} onChange={set("type")} label="Jenis alur" />
        </div>
        <Slider label="Tebal pelat t" unit=" mm" value={p.t} min={3} max={30} onChange={set("t")} scale={["3", "9 (praktik)", "30"]} />
        {p.type !== "I" && (
          <>
            <Slider label="Sudut alur" unit="°" value={p.angle} min={30} max={90} step={5} onChange={set("angle")} scale={["30°", "60°", "90°"]} />
            <Slider label="Root face" unit=" mm" value={p.rf} min={0} max={4} step={0.5} onChange={set("rf")} />
          </>
        )}
        <Slider label="Celah akar" unit=" mm" value={p.g} min={0} max={6} step={0.5} onChange={set("g")} />
        <div className="small muted" style={{ marginTop: 10 }}>
          Perkiraan kasar: massa jenis baja 7,85 g/cm³, ±{DEP_PER_ROD} g logam las per batang Ø2,6 × 350 mm. Angka nyata
          bergantung jenis elektroda, panjang puntung, dan spatter.
        </div>
        <button className="btn sm" style={{ marginTop: 10 }} onClick={() => setP({ type: "V", t: 9, angle: 60, rf: 1.5, g: 2.5 })}>↺ Benda uji praktik (V, 9 mm)</button>
      </div>
    </div>
  );
}
