import { useEffect, useState } from "react";
import { Seg, Slider } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";

export const HAZARDS = {
  H1: { name: "Kabel las terkelupas", why: "Kawat tembaga terbuka dapat menyengat juru las atau orang lain, terutama di lantai basah, dan memicu busur liar.", fix: "Ganti kabel atau sambung dengan konektor kabel yang benar — bukan selotip. Periksa kabel sebelum mulai." },
  H2: { name: "Tabung gas rebah & tidak diikat", why: "Tabung bertekanan tinggi yang jatuh dan katupnya patah bisa melesat seperti roket.", fix: "Tabung selalu tegak, dirantai ke dinding/troli, tutup katup terpasang saat tidak dipakai." },
  H3: { name: "Bahan mudah terbakar dekat area las", why: "Percikan las dapat terlempar hingga ± 10 m dan menyalakan kardus, kain majun berminyak, atau cat.", fix: "Singkirkan bahan mudah terbakar ≥ 10 m atau tutup dengan selimut tahan api; sediakan penjaga api (fire watch) bila perlu." },
  H4: { name: "Genangan air dekat mesin las", why: "Air menghantarkan listrik — risiko sengatan listrik bertambah besar; lantai licin.", fix: "Keringkan lantai, cari & perbaiki sumber air, berdiri di alas kering/karet." },
  H5: { name: "Tirai las tidak ditutup", why: "Sinar busur (UV) melukai mata orang di sekitar (arc eye / “mata belekan”) dalam hitungan detik.", fix: "Tutup tirai/layar las di sekeliling area kerja sebelum menyalakan busur." },
  H6: { name: "APAR terhalang tumpukan kardus", why: "Saat terjadi kebakaran, APAR tidak bisa dijangkau dengan cepat.", fix: "Area di depan APAR harus bebas; APAR diperiksa berkala dan sesuai kelas kebakaran." },
  H7: { name: "Gerinda tanpa pelindung (guard)", why: "Batu gerinda yang pecah dapat terlempar ke wajah/tubuh; tangan mudah tersentuh batu berputar.", fix: "Pasang kembali pelindung, cek batu gerinda (RPM & retak), cabut kabel saat ganti batu." },
  H8: { name: "Pintu darurat terhalang drum", why: "Jalur evakuasi tertutup saat kebakaran atau keadaan darurat.", fix: "Jalur & pintu darurat selalu bebas dan bertanda jelas." },
};

/* ======================================================= APD */
const APD = [
  { id: "helm", name: "Helm las + kaca filter", ok: true, need: true, why: "Melindungi mata & wajah dari UV/IR dan percikan." },
  { id: "kacamata", name: "Kacamata safety", ok: true, need: true, why: "Dipakai di bawah helm: melindungi mata saat helm dibuka untuk membersihkan terak/menggerinda." },
  { id: "respirator", name: "Masker / respirator asap las", ok: true, need: true, why: "Asap las mengandung partikel logam (Mn, Zn, Cr) — wajib bila ventilasi kurang." },
  { id: "earplug", name: "Pelindung telinga", ok: true, need: false, why: "Diperlukan saat menggerinda, air carbon arc gouging, atau di area bising." },
  { id: "jaket", name: "Jaket / apron kulit", ok: true, need: true, why: "Menahan percikan & radiasi busur yang membakar kulit (seperti terbakar matahari)." },
  { id: "sarung", name: "Sarung tangan kulit las", ok: true, need: true, why: "Tahan panas & menjadi isolasi listrik selama kering." },
  { id: "sepatu", name: "Sepatu safety", ok: true, need: true, why: "Melindungi dari benda jatuh & percikan. Celana menutupi sepatu agar percikan tidak masuk." },
  { id: "kaos", name: "Kaos sintetis (nilon/poliester)", ok: false, why: "BAHAYA: kain sintetis meleleh & menempel di kulit bila terkena percikan. Pakai katun/wol tahan api." },
  { id: "kain", name: "Sarung tangan kain/karet", ok: false, why: "Tidak tahan panas; karet/kain basah tidak melindungi dari sengatan listrik." },
  { id: "kacamatahitam", name: "Kacamata hitam biasa", ok: false, why: "Tidak menyaring UV/IR busur las — mata tetap terbakar." },
];

function Avatar({ on }) {
  const c = (id, a, b) => (on[id] ? a : b);
  return (
    <svg viewBox="0 0 200 330" style={{ width: "100%", maxWidth: 260, display: "block", margin: "0 auto" }} role="img" aria-label="Juru las">
      {/* tubuh dasar */}
      <circle cx="100" cy="48" r="26" fill="#e0b48f" />
      <rect x="62" y="80" width="76" height="110" rx="18" fill={on.kaos ? "#a855f7" : c("jaket", "#92400e", "#e2e8f0")} />
      {on.jaket && <rect x="74" y="92" width="52" height="96" rx="8" fill="#78350f" />}
      <rect x="40" y="86" width="22" height="88" rx="10" fill={on.kaos ? "#a855f7" : c("jaket", "#92400e", "#e0b48f")} />
      <rect x="138" y="86" width="22" height="88" rx="10" fill={on.kaos ? "#a855f7" : c("jaket", "#92400e", "#e0b48f")} />
      <rect x="70" y="188" width="26" height="110" rx="8" fill="#1e3a8a" />
      <rect x="104" y="188" width="26" height="110" rx="8" fill="#1e3a8a" />
      {/* sepatu */}
      <rect x="62" y="292" width="38" height="20" rx="6" fill={c("sepatu", "#111827", "#9ca3af")} />
      <rect x="100" y="292" width="38" height="20" rx="6" fill={c("sepatu", "#111827", "#9ca3af")} />
      {on.sepatu && <rect x="62" y="292" width="76" height="4" fill="#facc15" />}
      {/* tangan */}
      {(on.sarung || on.kain) && (
        <>
          <rect x="36" y="166" width="30" height="34" rx="8" fill={on.sarung ? "#b45309" : "#e5e7eb"} />
          <rect x="134" y="166" width="30" height="34" rx="8" fill={on.sarung ? "#b45309" : "#e5e7eb"} />
        </>
      )}
      {/* wajah */}
      {on.respirator && <path d="M84 56 Q100 76 116 56 L 116 64 Q100 84 84 64 Z" fill="#6b7280" />}
      {on.kacamata && <rect x="78" y="38" width="44" height="12" rx="5" fill="#7dd3fc" opacity="0.8" stroke="#0f172a" />}
      {on.kacamatahitam && <rect x="78" y="38" width="44" height="12" rx="5" fill="#111827" />}
      {on.earplug && (
        <>
          <circle cx="74" cy="50" r="6" fill="#f97316" />
          <circle cx="126" cy="50" r="6" fill="#f97316" />
        </>
      )}
      {on.helm && (
        <g opacity="0.92">
          <path d="M70 30 Q100 6 130 30 L 132 80 Q100 92 68 80 Z" fill="#1f2937" />
          <rect x="86" y="44" width="28" height="14" rx="2" fill="#14532d" stroke="#64748b" />
        </g>
      )}
    </svg>
  );
}

export function ApdDressUp() {
  const [on, setOn] = useState({});
  const [last, setLast] = useState(null);
  const toggle = (it) => {
    setOn((o) => ({ ...o, [it.id]: !o[it.id] }));
    setLast(it);
  };
  const needed = APD.filter((a) => a.need);
  const wrong = APD.filter((a) => !a.ok && on[a.id]);
  const done = needed.every((a) => on[a.id]) && wrong.length === 0;
  useEffect(() => {
    if (done) progress.award("k3.apd", 20, "APD lengkap & benar", 20);
  }, [done]);
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,0.9fr) minmax(0,1.2fr)" }}>
      <div className="card flat">
        <Avatar on={on} />
        <div className="center" style={{ marginTop: 8 }}>
          {done ? <span className="pill ok">✔ Siap mengelas!</span> : <span className="pill">{needed.filter((a) => on[a.id]).length}/{needed.length} APD wajib · {wrong.length} salah</span>}
        </div>
      </div>
      <div>
        <p className="small muted" style={{ marginTop: 0 }}>Pakaikan APD untuk pengelasan SMAW. Hati-hati, ada benda yang <b>tidak boleh</b> dipakai!</p>
        <div className="chips">
          {APD.map((a) => (
            <button key={a.id} className={`chip ${on[a.id] ? "on" : ""}`} onClick={() => toggle(a)}>{on[a.id] ? "✔ " : ""}{a.name}</button>
          ))}
        </div>
        {last && (
          <div className={`diag-item ${last.ok ? "good" : "bad"}`} style={{ marginTop: 12 }}>
            <div>{last.ok ? "🦺" : "⛔"}</div>
            <div><b>{last.name}</b><div className="small">{last.why}</div></div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ======================================================= bahaya pengelasan */
export const DANGERS = [
  ["⚡", "Sengatan listrik", "Tegangan tanpa beban (OCV) mesin las bisa ± 50–80 V; keringat & lantai basah menurunkan hambatan tubuh. Jangan mengganti elektroda dengan tangan basah."],
  ["☀️", "Radiasi busur (UV & IR)", "Arc eye (mata perih seperti berpasir beberapa jam kemudian) dan kulit terbakar. Gunakan kaca filter sesuai arus dan tirai las."],
  ["🌫️", "Asap & gas las", "Partikel logam (mangan, krom dari stainless, seng dari pelat galvanis → demam uap logam), gas CO, ozon. Ventilasi/penghisap lokal & respirator."],
  ["🔥", "Kebakaran & ledakan", "Percikan terlempar jauh; jangan mengelas wadah bekas bahan bakar. Di galangan: izin kerja panas (hot work permit) & penjaga api."],
  ["🚪", "Ruang terbatas (confined space)", "Tangki & double bottom kapal: kekurangan oksigen, gas beracun, gas pelindung (argon/CO₂) yang menumpuk. Wajib izin masuk, uji gas, ventilasi, dan pengawas di luar."],
  ["🌡️", "Panas & luka bakar", "Benda kerja, puntung elektroda, dan terak tetap panas lama. Tandai benda panas, pakai tang."],
  ["🔊", "Kebisingan", "Gerinda, gouging, dan palu terak — gunakan pelindung telinga."],
  ["🛢️", "Silinder gas", "Tekanan tinggi; asetilen tidak boleh dipakai di atas ± 1 bar (15 psi). Tabung tegak & diikat, jauh dari panas."],
];

/* ======================================================= matriks risiko */
const SEV = ["Sangat ringan", "Ringan", "Sedang", "Berat", "Fatal"];
const LIK = ["Sangat jarang", "Jarang", "Mungkin", "Sering", "Hampir pasti"];
function level(v) {
  if (v >= 15) return ["Ekstrem", "#dc2626"];
  if (v >= 10) return ["Tinggi", "#f97316"];
  if (v >= 5) return ["Sedang", "#facc15"];
  return ["Rendah", "#22c55e"];
}
export function RiskMatrix() {
  const [l, setL] = useState(3);
  const [s, setS] = useState(4);
  const [lv, col] = level(l * s);
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.1fr) minmax(0,1fr)" }}>
      <div className="card flat" style={{ overflowX: "auto" }}>
        <table className="tbl" style={{ textAlign: "center" }}>
          <tbody>
            {[5, 4, 3, 2, 1].map((li) => (
              <tr key={li}>
                <td className="small" style={{ textAlign: "right", whiteSpace: "nowrap" }}>{LIK[li - 1]}</td>
                {[1, 2, 3, 4, 5].map((si) => {
                  const [, c] = level(li * si);
                  const me = li === l && si === s;
                  return (
                    <td key={si} onClick={() => { setL(li); setS(si); }} style={{ background: c, opacity: me ? 1 : 0.45, cursor: "pointer", color: "#111", fontWeight: 800, outline: me ? "3px solid #fff" : "none" }}>
                      {li * si}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <td />
              {SEV.map((x) => <td key={x} className="small" style={{ fontSize: "0.7rem" }}>{x}</td>)}
            </tr>
          </tbody>
        </table>
        <div className="small muted">↑ Kemungkinan (likelihood) · → Keparahan (severity)</div>
      </div>
      <div>
        <Slider label="Kemungkinan" value={l} min={1} max={5} onChange={setL} help={LIK[l - 1]} />
        <Slider label="Keparahan" value={s} min={1} max={5} onChange={setS} help={SEV[s - 1]} />
        <div className="card flat" style={{ borderColor: col }}>
          <div className="small muted">Nilai risiko = kemungkinan × keparahan</div>
          <div className="mono" style={{ fontSize: "2rem", fontWeight: 900, color: col }}>{l * s} · {lv}</div>
          <p className="small" style={{ margin: 0 }}>Contoh: “sengatan listrik dari kabel terkelupas di lantai basah” → kemungkinan 3, keparahan 5 = 15 (ekstrem): pekerjaan dihentikan sampai bahaya dikendalikan.</p>
        </div>
      </div>
    </div>
  );
}

/* ======================================================= hierarki pengendalian */
const HIER = [
  ["Eliminasi", "#16a34a", "Hilangkan bahayanya. Contoh: rancang sambungan agar tidak perlu dilas di dalam tangki sempit; buang bahan mudah terbakar dari bengkel."],
  ["Substitusi", "#65a30d", "Ganti dengan yang lebih aman. Contoh: tungsten lanthanum menggantikan thorium; pelat tanpa galvanis di area las."],
  ["Rekayasa (engineering)", "#ca8a04", "Pisahkan orang dari bahaya. Contoh: penghisap asap lokal, tirai las, pelindung gerinda, flashback arrestor."],
  ["Administratif", "#ea580c", "Atur cara kerja. Contoh: SOP, izin kerja panas, pelatihan, rambu, rotasi kerja, penjaga api."],
  ["APD", "#dc2626", "Pertahanan terakhir — melindungi pemakainya saja. Contoh: helm las, sarung tangan, respirator."],
];
export function ControlHierarchy() {
  const [i, setI] = useState(2);
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.1fr)" }}>
      <div>
        {HIER.map(([n, c], k) => (
          <button
            key={n}
            onClick={() => setI(k)}
            style={{ display: "block", margin: "0 auto 4px", width: `${100 - k * 14}%`, padding: "10px 6px", border: i === k ? "3px solid #fff" : "0", borderRadius: 8, background: c, color: "#111", fontWeight: 800, cursor: "pointer" }}
          >
            {n}
          </button>
        ))}
        <div className="small muted center">↑ paling efektif · ↓ paling lemah</div>
      </div>
      <div className="card flat info-panel">
        <h3>{HIER[i][0]}</h3>
        <p style={{ margin: 0 }}>{HIER[i][2]}</p>
      </div>
    </div>
  );
}

/* ======================================================= pemilih kaca filter */
const PROC = {
  SMAW: [[0, 60, 7, 7], [60, 160, 8, 10], [160, 250, 10, 12], [250, 550, 11, 14]],
  "GMAW/FCAW": [[0, 60, 7, 7], [60, 160, 10, 11], [160, 250, 10, 12], [250, 500, 10, 14]],
  GTAW: [[0, 50, 8, 10], [50, 150, 8, 12], [150, 500, 10, 14]],
  "Plasma cutting": [[0, 300, 8, 9], [300, 400, 9, 12], [400, 800, 10, 14]],
  "Oxy-fuel cutting": [],
};
export function ShadeSelector() {
  const [p, setP] = useState("SMAW");
  const [a, setA] = useState(100);
  const row = PROC[p].find(([lo, hi]) => a >= lo && a < hi) || PROC[p][PROC[p].length - 1];
  return (
    <div className="card flat">
      <Seg options={Object.keys(PROC)} value={p} onChange={setP} label="Proses" />
      {p === "Oxy-fuel cutting" ? (
        <p style={{ marginTop: 12 }}>Pemotongan oxy-fuel tidak memakai busur: cukup kacamata las sesuai tebal pelat: <b>&lt; 25 mm → shade 3–4</b>, <b>25–150 mm → 4–5</b>, <b>&gt; 150 mm → 5–6</b>.</p>
      ) : (
        <>
          <Slider label="Arus" unit=" A" value={a} min={10} max={400} step={5} onChange={setA} />
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ width: 70, height: 46, borderRadius: 8, background: `rgba(10,50,20,${0.35 + row[3] * 0.045})`, border: "2px solid #64748b" }} />
            <div>
              Shade minimum <b className="mono">{row[2]}</b> · disarankan <b className="mono">{row[3]}</b>
              <div className="small muted">Ringkasan panduan AWS F2.2 — mulai dari yang lebih gelap, turunkan bila kawah tidak terlihat.</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
