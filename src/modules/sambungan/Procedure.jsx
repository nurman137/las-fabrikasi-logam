import { useEffect, useRef, useState } from "react";
import Stage, { asset } from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { Seg } from "../../components/ui.jsx";

// Teks langkah (frame tiap langkah dibaca dari procedure_steps.json hasil skrip Blender)
const TEXT = {
  butt: {
    bevel: ["1. Persiapan bevel", "Potong miring 30° tiap pelat (sudut alur 60°) dengan oxy-fuel/plasma atau mesin bevel. Sisakan root face 1–2 mm, lalu gerinda bersih ±20 mm dari tepi (karat, cat, terak potong)."],
    fitup: ["2. Fit-up", "Dekatkan pelat dan atur celah akar ±2,5 mm (bisa memakai kawat/elektroda tanpa fluks sebagai pengganjal). Pastikan pelat sebidang: misalignment (hi-lo) ≤ 10 % tebal, maks. 3 mm."],
    tack: ["3. Las ikat (tack weld)", "Las ikat 10–15 mm di kedua ujung, di dalam alur. Las ikat ikut menjadi bagian root, jadi harus bebas retak. Gerinda ujungnya meruncing agar menyatu mulus dengan root pass."],
    root: ["4. Root pass", "Contoh: E6013 Ø2,6 mm, ±60–75 A. Busur pendek, gerakan lurus atau ayunan kecil; jaga lubang kunci (keyhole) kecil agar logam las tembus membentuk penetrasi akar di sisi belakang."],
    hot: ["5. Hot pass", "Bersihkan terak root dengan palu & sikat kawat (gerinda tipis bila perlu). Las dengan arus sedikit lebih tinggi untuk melebur sisa terak di tepi root dan memperkuatnya."],
    fill: ["6. Filler pass", "Contoh: E7016/E7018 Ø2,6 mm, ±75–95 A, DCEP. Ayunan zig-zag kecil, berhenti sejenak di dinding alur agar fusi samping sempurna. Bersihkan terak SETIAP pass."],
    cap: ["7. Capping", "Lebar ±1,5 mm melewati tepi alur di tiap sisi, tinggi penguat 1–2 mm. Ayunan rata dan tetap; tahan sedikit di tepi agar tidak undercut."],
  },
  tee: {
    susun: ["1. Susun & periksa", "Pelat badan tegak lurus (90°) di atas pelat dasar, rapat. Celah akar fillet sekecil mungkin (≤ 2 mm); bila lebih besar, ukuran kaki harus ditambah."],
    tack: ["2. Las ikat", "Las ikat di kedua ujung pada sisi belakang supaya tidak mengganggu las utama. Cek lagi kesikuan setelah las ikat."],
    p1: ["3. Pass 1 (akar)", "Sudut kerja 45°, sudut tarik 10–20°. Arahkan busur tepat ke sudut akar supaya fusi mencapai akar. Gerakan lurus (stringer)."],
    p2: ["4. Pass 2 (bawah)", "Bersihkan terak. Las di sisi pelat dasar menutup ±setengah pass 1; elektroda diarahkan sedikit lebih ke pelat dasar. Pass ini menjadi “rak” penopang pass berikutnya."],
    p3: ["5. Pass 3 (atas)", "Menumpang ±setengah pass 2 ke arah pelat badan; arahkan sedikit ke pelat badan dan tahan di kaki atas agar tidak undercut/overlap. Target: kaki ±8 mm, sama panjang."],
  },
};

const LEGEND = {
  butt: [["#a855f7", "Las ikat"], ["#ef4444", "Root"], ["#f97316", "Hot pass"], ["#facc15", "Filler"], ["#cbd5e1", "Capping"]],
  tee: [["#a855f7", "Las ikat"], ["#ef4444", "Pass 1"], ["#f97316", "Pass 2"], ["#facc15", "Pass 3"]],
};

export default function Procedure() {
  const [kind, setKind] = useState("butt");
  const [data, setData] = useState(null);
  const [t, setT] = useState(0);
  const [step, setStep] = useState(null);
  const anim = useRef();
  useEffect(() => {
    fetch(asset("models/procedure_steps.json"))
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);
  useEffect(() => {
    cancelAnimationFrame(anim.current);
    setT(0);
    setStep(null);
  }, [kind]);

  const D = data?.[kind];
  const keys = D ? Object.keys(D.steps) : [];
  const toT = (f) => (f - 1) / (D.end - 1);
  const playTo = (f, from) => {
    cancelAnimationFrame(anim.current);
    const t0 = from ?? t;
    const t1 = toT(f);
    const dur = (Math.abs(t1 - t0) * (D.end - 1)) / data.fps;
    const start = performance.now();
    const tick = (now) => {
      const k = dur > 0 ? Math.min(1, (now - start) / 1000 / dur) : 1;
      setT(t0 + (t1 - t0) * k);
      if (k < 1) anim.current = requestAnimationFrame(tick);
    };
    anim.current = requestAnimationFrame(tick);
  };
  const goStep = (k) => {
    setStep(k);
    const [f0, f1] = D.steps[k];
    playTo(f1, toT(f0));
  };
  const playAll = () => {
    setStep(keys[keys.length - 1]);
    playTo(D.end, 0);
  };
  // langkah aktif mengikuti waktu animasi
  const frame = D ? 1 + t * (D.end - 1) : 0;
  const cur = D ? keys.filter((k) => D.steps[k][0] <= frame + 0.5).pop() || keys[0] : null;
  const shown = step && D?.steps[step] && frame < D.steps[step][1] - 0.5 && frame > D.steps[step][0] ? step : cur;
  const txt = D && TEXT[kind][shown];

  return (
    <div>
      <Seg options={[{ value: "butt", label: "Butt joint V (pelat 9 mm)" }, { value: "tee", label: "Tee joint 2F (pelat 6 mm)" }]} value={kind} onChange={setKind} label="Jenis sambungan" />
      <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)", marginTop: 12 }}>
        <div style={{ position: "relative" }}>
          <Stage
            key={kind}
            height={400}
            camera={kind === "butt" ? { position: [0.19, 0.09, 0.15], fov: 34 } : { position: [0.2, 0.11, -0.17], fov: 34 }}
            target={kind === "butt" ? [0.05, 0.0, 0] : [0.04, 0.015, 0]}
            minDistance={0.06}
            maxDistance={0.8}
            shadowY={kind === "butt" ? -0.003 : -0.0065}
          >
            <GltfModel file={`${kind}_procedure.glb`} animTime={t} smooth={1} />
          </Stage>
          <div className="stage-tools">
            <button className="btn sm primary" onClick={playAll} disabled={!D}>▶ Putar semua</button>
          </div>
          <div className="legend" style={{ marginTop: 10 }}>
            {LEGEND[kind].map(([c, l]) => (
              <span key={l}><i style={{ background: c }} /> {l}</span>
            ))}
            <span className="small muted">— warna hanya untuk membedakan pass</span>
          </div>
        </div>
        <div>
          <div className="steps" style={{ gap: 6 }}>
            {keys.map((k) => (
              <button key={k} className={`chip ${shown === k ? "on" : ""}`} style={{ textAlign: "left", borderRadius: 12 }} onClick={() => goStep(k)}>
                {TEXT[kind][k][0]}
              </button>
            ))}
          </div>
          {txt && (
            <div className="card flat info-panel" style={{ marginTop: 12 }}>
              <h3>{txt[0]}</h3>
              <p style={{ margin: 0 }}>{txt[1]}</p>
            </div>
          )}
          <input type="range" min={0} max={1} step={0.001} value={t} onChange={(e) => { cancelAnimationFrame(anim.current); setT(Number(e.target.value)); }} style={{ width: "100%", marginTop: 12, accentColor: "var(--molten)" }} aria-label="Waktu animasi" />
        </div>
      </div>
    </div>
  );
}
