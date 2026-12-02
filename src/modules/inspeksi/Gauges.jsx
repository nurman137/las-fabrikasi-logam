import { useState } from "react";
import { Seg } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";

const rnd = (a, b, step = 0.5) => Math.round((a + Math.random() * (b - a)) / step) * step;

/* ======================================================= bridge cam gauge (tinggi penguat / kedalaman undercut) */
export function CamGauge() {
  const [task, setTask] = useState(() => ({ kind: "penguat", v: rnd(1, 4) }));
  const [pos, setPos] = useState(5); // posisi jari ukur (mm dari bidang dasar)
  const [ans, setAns] = useState("");
  const [res, setRes] = useState(null);
  const S = 14; // px per mm
  const base = 200; // y permukaan pelat
  const IDX = 40; // jarak garis indeks di atas ujung jari
  // permukaan yang disentuh jari: puncak penguat (+v) atau dasar undercut (−v)
  const surf = task.kind === "penguat" ? task.v : -task.v;
  const p = Math.max(surf, pos); // jari tidak bisa menembus permukaan
  const touching = Math.abs(p - surf) < 0.05;
  const fingerX = task.kind === "penguat" ? 260 : 352;
  const check = () => {
    const a = Number(String(ans).replace(",", "."));
    const ok = Math.abs(a - task.v) <= 0.25;
    setRes(ok ? "ok" : "no");
    if (ok) progress.award("inspeksi.gauge", 5, "Pembacaan gauge tepat", 30);
  };
  const next = (kind = task.kind) => {
    setTask({ kind, v: kind === "penguat" ? rnd(1, 4.5) : rnd(0.5, 2) });
    setPos(5);
    setAns("");
    setRes(null);
  };
  const hc = task.kind === "penguat" ? task.v : 1.2;
  const cap = `M150 ${base} Q 175 ${base - hc * S * 1.05} 260 ${base - hc * S} Q 345 ${base - hc * S * 1.05} 370 ${base}`;
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg viewBox="0 0 520 280" style={{ width: "100%", display: "block" }} role="img" aria-label="Bridge cam gauge">
          <rect x="10" y={base} width="500" height="60" fill="#64748b" />
          <path d={cap + " Z"} fill="#cbd5e1" />
          {task.kind === "undercut" && <path d={`M340 ${base} L 352 ${base + task.v * S} L 366 ${base} Z`} fill="#0d1218" stroke="#f87171" />}
          {/* badan gauge (bertumpu pada pelat) */}
          <path d={`M60 ${base} V ${base - 158} H 470 V ${base} H 452 V ${base - 140} H 78 V ${base} Z`} fill="#334155" stroke="#94a3b8" />
          {/* skala tetap: angka sejajar garis indeks = bacaan (mm) */}
          {Array.from({ length: 23 }, (_, i) => (i - 6) / 2).map((v) => {
            const y = base - IDX - v * S;
            const label = task.kind === "penguat" ? v : -v;
            const whole = Number.isInteger(v);
            if (label < 0) return null;
            return (
              <g key={v}>
                <line x1={fingerX + 30} x2={fingerX + (whole ? 50 : 42)} y1={y} y2={y} stroke="#e2e8f0" strokeWidth={whole ? 2 : 1} />
                {whole && (
                  <text x={fingerX + 56} y={y + 4} fill="#e2e8f0" style={{ font: "700 12px var(--mono)" }}>
                    {label}
                  </text>
                )}
              </g>
            );
          })}
          {/* jari ukur */}
          <g transform={`translate(0 ${-p * S})`}>
            <rect x={fingerX - 5} y={base - 146} width="10" height="140" fill="#f1f5f9" stroke="#64748b" />
            <path d={`M${fingerX - 5} ${base - 6} L ${fingerX} ${base} L ${fingerX + 5} ${base - 6} Z`} fill="#f1f5f9" />
            <line x1={fingerX + 5} y1={base - IDX} x2={fingerX + 46} y2={base - IDX} stroke="#f97316" strokeWidth="2.5" />
          </g>
          <text x="20" y="22" fill="#cbd5e1" style={{ font: "600 13px var(--font)" }}>
            {task.kind === "penguat" ? "Ukur tinggi penguat (reinforcement)" : "Ukur kedalaman undercut"}
          </text>
          {touching && <text x="20" y="40" fill="#86efac" style={{ font: "600 12px var(--font)" }}>● jari menyentuh — baca angka pada garis oranye</text>}
        </svg>
        <input type="range" min={-3} max={5} step={0.05} value={pos} onChange={(e) => setPos(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--molten)" }} aria-label="Turunkan jari ukur" />
        <div className="small muted">Geser ke kiri untuk menurunkan jari ukur sampai menyentuh {task.kind === "penguat" ? "puncak manik" : "dasar undercut"}.</div>
      </div>
      <div>
        <Seg options={[{ value: "penguat", label: "Tinggi penguat" }, { value: "undercut", label: "Kedalaman undercut" }]} value={task.kind} onChange={(k) => next(k)} label="Pengukuran" />
        <div className="card flat" style={{ marginTop: 12 }}>
          <label className="small muted">Hasil bacaanmu (mm)</label>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <input type="text" inputMode="decimal" value={ans} onChange={(e) => setAns(e.target.value)} style={{ width: 100 }} aria-label="Hasil bacaan" />
            <button className="btn primary sm" onClick={check} disabled={!touching || !ans}>Cek</button>
            <button className="btn sm" onClick={() => next()}>Soal baru</button>
          </div>
          {!touching && <div className="small muted" style={{ marginTop: 6 }}>Turunkan jari ukur dulu sampai menyentuh.</div>}
          {res && (
            <div className={`diag-item ${res === "ok" ? "good" : "bad"}`} style={{ marginTop: 10 }}>
              <div>{res === "ok" ? "✅" : "❌"}</div>
              <div>{res === "ok" ? `Tepat! ${task.v} mm.` : `Belum tepat. Nilai sebenarnya ${task.v} mm — baca angka pada garis oranye.`}</div>
            </div>
          )}
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          Bridge cam gauge (Cambridge gauge) dipakai untuk mengukur tinggi penguat, kedalaman undercut & pitting, misalignment,
          sudut bevel, serta ukuran fillet. Gambar ini disederhanakan: fokus pada cara menurunkan jari ukur dan membaca skala.
        </p>
      </div>
    </div>
  );
}

/* ======================================================= fillet gauge (ukuran kaki) */
export function FilletGauge() {
  const [leg, setLeg] = useState(() => rnd(4, 10, 1));
  const [blade, setBlade] = useState(null);
  const [done, setDone] = useState(false);
  const S = 14;
  const ox = 140;
  const oy = 220;
  const fit = blade === null ? null : blade === leg ? "pas" : blade > leg ? "besar" : "kecil";
  const pick = (b) => {
    setBlade(b);
    if (b === leg && !done) {
      setDone(true);
      progress.award("inspeksi.fillet", 5, "Ukuran fillet terukur", 20);
    }
  };
  const bulge = 0.06 * leg * S;
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg viewBox="0 0 460 260" style={{ width: "100%", display: "block" }} role="img" aria-label="Fillet gauge">
          <rect x="20" y={oy} width="420" height="30" fill="#64748b" />
          <rect x={ox - 16} y="20" width="16" height={oy - 20} fill="#64748b" />
          <path d={`M${ox} ${oy} L ${ox + leg * S} ${oy} Q ${ox + leg * S * 0.5 + bulge} ${oy - leg * S * 0.5 - bulge} ${ox} ${oy - leg * S} Z`} fill="#cbd5e1" />
          {blade !== null && (
            <g>
              {/* sisi kerja bilah gauge menghubungkan titik "blade" mm di pelat badan & pelat dasar */}
              <path
                d={`M${ox} ${oy - blade * S} L ${ox + blade * S} ${oy} L ${ox + blade * S + 70} ${oy - 70} L ${ox + 70} ${oy - blade * S - 70} Z`}
                fill={fit === "kecil" ? "#fecaca" : "#f8fafc"}
                fillOpacity="0.8"
                stroke={fit === "pas" ? "#16a34a" : "#0f172a"}
                strokeWidth="2"
              />
              <text x={ox + blade * S * 0.5 + 60} y={oy - blade * S * 0.5 - 60} fill="#0f172a" style={{ font: "700 13px var(--mono)" }}>{blade}</text>
            </g>
          )}
          {fit && (
            <text x="20" y="18" fill={fit === "pas" ? "#86efac" : "#fca5a5"} style={{ font: "600 13px var(--font)" }}>
              {fit === "pas" ? "✔ Bilah menyentuh pelat badan & kaki las sekaligus" : fit === "besar" ? "Bilah terlalu besar: ujung jatuh di luar kaki las (ada celah)" : "Bilah terlalu kecil: ujungnya membentur muka las"}
            </text>
          )}
        </svg>
      </div>
      <div>
        <b>Pilih bilah fillet gauge</b>
        <div className="chips" style={{ marginTop: 8 }}>
          {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((b) => (
            <button key={b} className={`chip ${blade === b ? "on" : ""}`} onClick={() => pick(b)}>{b} mm</button>
          ))}
        </div>
        <div className="card flat" style={{ marginTop: 12 }}>
          {fit === "pas" ? (
            <p style={{ margin: 0 }}>Ukuran kaki fillet = <b>{leg} mm</b>. Bandingkan dengan simbol di gambar (mis. AWS “{leg}” atau ISO “z{leg}”).</p>
          ) : (
            <p className="small" style={{ margin: 0 }}>Coba bilah sampai pas. Bilah yang <i>pas</i> menyentuh pelat dan kaki las sekaligus — itulah ukuran kaki.</p>
          )}
        </div>
        <button className="btn sm" style={{ marginTop: 10 }} onClick={() => { setLeg(rnd(4, 10, 1)); setBlade(null); setDone(false); }}>Spesimen baru</button>
        <p className="small muted" style={{ marginTop: 10 }}>Fillet cembung diukur kakinya; fillet cekung diukur tebal lehernya (sisi lain bilah gauge).</p>
      </div>
    </div>
  );
}

