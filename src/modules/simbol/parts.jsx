import { useMemo, useState } from "react";
import { Seg } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";
import WeldSymbol from "./WeldSymbol.jsx";
import { DEFAULT_SPEC, describe, makeQuestion, TYPES } from "./spec.js";

/* ---------------------------------------------------------- anatomi simbol */
const PARTS = {
  arrow: ["Garis panah (arrow)", "Menghubungkan garis referensi dengan sambungan yang dilas. Ujung panah menyentuh SISI PANAH sambungan."],
  ref: ["Garis referensi (reference line)", "Garis mendatar tempat semua informasi diletakkan. Selalu digambar horizontal."],
  dash: ["Garis identifikasi putus-putus (ISO)", "Khusus ISO 2553 sistem A: simbol yang menempel di garis putus-putus berarti las di SISI LAIN."],
  symbol: ["Simbol dasar las (weld symbol)", "Menunjukkan jenis las: segitiga = fillet, ‖ = square, V = alur V, dan seterusnya. Letaknya (atas/bawah garis) menunjukkan sisi."],
  size: ["Ukuran", "Fillet: di KIRI simbol (AWS: angka kaki; ISO: a = leher atau z = kaki). Las alur: sudut alur di luar bukaan simbol."],
  root: ["Celah akar (root opening)", "Untuk las alur, ditulis di dalam simbol."],
  length: ["Panjang & jarak (las terputus)", "Di KANAN simbol. AWS: panjang–pitch (jarak antarpusat). ISO: n × l (e), dengan e = jarak bersih antarsegmen."],
  allAround: ["Lingkaran: las keliling", "Las dilakukan mengelilingi seluruh bagian (weld all around)."],
  field: ["Bendera: las lapangan", "Las dikerjakan di lokasi pemasangan/erection, bukan di bengkel fabrikasi."],
  tail: ["Ekor (tail)", "Informasi tambahan: proses (AWS: SMAW; ISO: nomor 111), nomor WPS, atau catatan. Boleh dihilangkan bila tidak ada catatan."],
};

export function SymbolAnatomy() {
  const [std, setStd] = useState("AWS");
  const [on, setOn] = useState("ref");
  const spec = { ...DEFAULT_SPEC, std, side: "other", inter: true, field: true, allAround: false, len: 50, pitch: 150 };
  const keys = Object.keys(PARTS).filter((k) => (k === "dash" ? std === "ISO" : k !== "root" && k !== "allAround"));
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)" }}>
      <div>
        <Seg options={["AWS", "ISO"]} value={std} onChange={setStd} label="Standar" />
        <div style={{ marginTop: 10 }}>
          <WeldSymbol s={spec} highlight={on} onPart={setOn} />
        </div>
        <div className="sentence" style={{ marginTop: 10 }}>{describe(spec)}</div>
      </div>
      <div>
        <div className="chips">
          {keys.map((k) => (
            <button key={k} className={`chip ${on === k ? "on" : ""}`} onClick={() => setOn(k)}>
              {PARTS[k][0].split(" (")[0].split(":")[0]}
            </button>
          ))}
        </div>
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          <h3>{PARTS[on][0]}</h3>
          <p style={{ margin: 0 }}>{PARTS[on][1]}</p>
        </div>
        <p className="small muted">Ketuk bagian simbol (garis, segitiga, angka, bendera) untuk melihat penjelasannya.</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- galeri simbol dasar */
export function BasicGallery() {
  return (
    <div className="stdgrid">
      {Object.entries(TYPES).map(([k, v]) => (
        <div key={k} className="stdtile">
          <WeldSymbol s={{ ...DEFAULT_SPEC, type: k, side: "arrow", tail: "", size: 6, angle: k === "bevel" || k === "j" ? 45 : 60 }} compact />
          <b style={{ display: "block", marginTop: 8 }}>{v.name}</b>
          <span className="small muted">
            {
              {
                fillet: "Segitiga siku; kaki tegak selalu di kiri. Paling banyak dipakai di konstruksi kapal (penegar, gading).",
                square: "Dua garis sejajar. Pelat tipis tanpa bevel.",
                v: "Kedua pelat dibevel. Pelat sedang–tebal; bila dua sisi menjadi alur X.",
                bevel: "Hanya satu pelat dibevel — panah menunjuk pelat itu. Umum pada sambungan T penetrasi penuh.",
                u: "Dasar alur membulat: logam las lebih sedikit untuk pelat sangat tebal.",
                j: "Setengah U pada satu pelat — panah menunjuk pelat yang disiapkan.",
              }[k]
            }
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------- AWS vs ISO */
export function SideCompare() {
  const [side, setSide] = useState("arrow");
  const s = { ...DEFAULT_SPEC, side, tail: "" };
  return (
    <div>
      <Seg options={[{ value: "arrow", label: "Las di sisi panah" }, { value: "other", label: "Las di sisi lain" }, { value: "both", label: "Kedua sisi" }]} value={side} onChange={setSide} label="Sisi" />
      <div className="grid2" style={{ marginTop: 12 }}>
        <div>
          <span className="pill molten">AWS A2.4</span>
          <div style={{ marginTop: 8 }}><WeldSymbol s={{ ...s, std: "AWS" }} /></div>
          <p className="small" style={{ marginTop: 8 }}>
            {side === "arrow" && "Simbol di BAWAH garis referensi."}
            {side === "other" && "Simbol di ATAS garis referensi."}
            {side === "both" && "Simbol di atas DAN di bawah garis."}
          </p>
        </div>
        <div>
          <span className="pill std">ISO 2553 — sistem A</span>
          <div style={{ marginTop: 8 }}><WeldSymbol s={{ ...s, std: "ISO" }} /></div>
          <p className="small" style={{ marginTop: 8 }}>
            {side === "arrow" && "Simbol menempel pada garis MENERUS. Garis putus-putus boleh di atas atau di bawah."}
            {side === "other" && "Simbol menempel pada garis PUTUS-PUTUS."}
            {side === "both" && "Las simetris: garis putus-putus tidak digambar, simbol di kedua sisi garis menerus."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- latihan acak */
export function Trainer() {
  const [q, setQ] = useState(() => makeQuestion());
  const [picked, setPicked] = useState(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState({ ok: 0, n: 0 });
  const choose = (k) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.a;
    setScore((s) => ({ ok: s.ok + ok, n: s.n + 1 }));
    setStreak((x) => (ok ? x + 1 : 0));
    if (ok) progress.award("simbol.trainer", 5, "Simbol terbaca benar", 60);
  };
  const next = () => {
    setQ(makeQuestion());
    setPicked(null);
  };
  const full = useMemo(() => describe(q.spec), [q]);
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.1fr) minmax(0,1fr)" }}>
      <div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <span className={`pill ${q.spec.std === "AWS" ? "molten" : "std"}`}>{q.spec.std === "AWS" ? "AWS A2.4" : "ISO 2553"}</span>
          <span className="pill">Benar {score.ok}/{score.n}</span>
          <span className="pill ok">🔥 Beruntun {streak}</span>
        </div>
        <WeldSymbol s={q.spec} compact />
        {picked !== null && (
          <div className="sentence small" style={{ marginTop: 10 }}>
            <b>Bacaan lengkap:</b> {full}
          </div>
        )}
      </div>
      <div>
        <b>Apa arti simbol ini?</b>
        <div className="quiz-opts" style={{ marginTop: 10 }}>
          {q.opts.map((o, k) => (
            <button key={k} disabled={picked !== null} onClick={() => choose(k)} className={`quiz-opt ${picked !== null && k === q.a ? "right" : ""} ${picked === k && k !== q.a ? "wrong" : ""}`}>
              {o}
            </button>
          ))}
        </div>
        {picked !== null && (
          <button className="btn primary" style={{ marginTop: 12 }} onClick={next}>
            Simbol berikutnya →
          </button>
        )}
        <p className="small muted" style={{ marginTop: 10 }}>Setiap jawaban benar +5 XP (maks. 60 XP dari latihan ini).</p>
      </div>
    </div>
  );
}
