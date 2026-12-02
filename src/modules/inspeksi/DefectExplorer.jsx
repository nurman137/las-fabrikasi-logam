import { useCallback, useRef, useState } from "react";
import * as THREE from "three";
import Stage from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { Seg } from "../../components/ui.jsx";
import { progress } from "../../lib/progress.js";

// Data cacat pada spesimen vt_specimen.glb (model Blender)
export const DEFECTS = {
  HS_D1: {
    name: "Retak memanjang",
    iso: "1011 (kelompok 100 — retak)",
    cause: "Hidrogen dari elektroda lembap, pendinginan terlalu cepat (tanpa preheat pada baja tebal/keras), kekangan tinggi, manik terlalu kecil atau cekung.",
    prevent: "Elektroda hidrogen rendah yang kering, preheat & suhu antarpass sesuai WPS, ukuran manik cukup, urutan las mengurangi kekangan.",
    accept: "Tidak diterima di semua tingkat mutu (B, C, D). Harus digerinda habis dan dilas ulang.",
  },
  HS_D2: {
    name: "Porositas permukaan",
    iso: "2017 (pori permukaan)",
    cause: "Busur terlalu panjang, karat/minyak/cat/air di area las, elektroda lembap, angin meniup gas pelindung.",
    prevent: "Bersihkan area las, busur pendek, elektroda kering, lindungi dari angin.",
    accept: "ISO 5817: tidak diterima pada tingkat B; pada C dan D diterima dengan batas diameter tertentu.",
  },
  HS_D3: {
    name: "Undercut",
    iso: "5011 (menerus) / 5012 (terputus)",
    cause: "Arus terlalu tinggi, busur panjang, sudut elektroda salah, jalan terlalu cepat, ayunan tidak berhenti di tepi.",
    prevent: "Turunkan arus, busur pendek, tahan sejenak di tepi alur, sudut kerja tepat.",
    accept: "Diterima bila kedalamannya di bawah batas (bergantung tebal & tingkat mutu) dan transisinya halus.",
  },
  HS_D4: {
    name: "Overlap",
    iso: "506",
    cause: "Arus terlalu rendah, jalan terlalu lambat, logam cair meluber ke permukaan tanpa melebur logam induk (sering di kaki atas fillet 2F).",
    prevent: "Naikkan arus, percepat jalan, atur sudut elektroda, urutan pass yang benar.",
    accept: "ISO 5817: tidak diterima pada B dan C; terbatas pada D. Umumnya digerinda lalu diperbaiki.",
  },
  HS_D5: {
    name: "Spatter (percikan)",
    iso: "602",
    cause: "Arus terlalu tinggi, busur panjang, arc blow, elektroda lembap.",
    prevent: "Parameter tepat, busur pendek, posisi klem massa yang baik; semprot anti-spatter bila perlu.",
    accept: "Penerimaan bergantung spesifikasi. Spatter umumnya harus dibersihkan, terutama pada permukaan yang akan dicat atau diinspeksi.",
  },
  HS_D6: {
    name: "Arc strike (bekas busur)",
    iso: "601 (stray arc)",
    cause: "Menyalakan busur di luar alur las, kabel/stang las bocor menyentuh benda kerja, klem massa longgar.",
    prevent: "Nyalakan busur di dalam alur atau pada pelat bantu; periksa insulasi kabel & stang las.",
    accept: "Dapat membentuk lapisan keras & retak mikro. ISO 5817: tidak diterima pada B dan C. Digerinda halus lalu diperiksa (mis. MT/PT).",
  },
  HS_D7: {
    name: "Penguat las berlebih",
    iso: "502 (excess weld metal)",
    cause: "Pass capping terlalu banyak/lambat, arus rendah, ayunan sempit.",
    prevent: "Rencanakan jumlah pass, kecepatan jalan cukup, capping rata.",
    accept: "Diterima bila h ≤ batas (ISO 5817 tingkat C: h ≤ 1 mm + 0,15·b, maks. 7 mm). Penguat tinggi menimbulkan konsentrasi tegangan di kaki las.",
  },
  HS_D8: {
    name: "Alur tidak terisi penuh",
    iso: "511 (incompletely filled groove)",
    cause: "Kurang pass pengisi/capping, capping terlalu tipis.",
    prevent: "Isi alur sampai rata permukaan sebelum capping; periksa setelah pass filler.",
    accept: "Umumnya harus diperbaiki dengan menambah pass. Tebal las kurang = kekuatan sambungan berkurang.",
  },
  HS_D9: {
    name: "Kawah ujung & retak kawah",
    iso: "104 (retak kawah)",
    cause: "Busur diputus tiba-tiba di ujung las tanpa mengisi kawah; logam cair menyusut membentuk cekungan dan retak bintang.",
    prevent: "Isi kawah: berhenti sejenak atau ayun balik sebelum memutus busur; gunakan run-off tab.",
    accept: "Retak kawah tidak diterima. Kawah digerinda lalu diisi ulang.",
  },
};

const KEYS = Object.keys(DEFECTS);

export default function DefectExplorer() {
  const [mode, setMode] = useState("belajar");
  const [active, setActive] = useState("HS_D3");
  const [found, setFound] = useState([]);
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState(null);
  const pts = useRef({});
  const onScene = useCallback((scene) => {
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (DEFECTS[o.name]) pts.current[o.name] = o.getWorldPosition(new THREE.Vector3());
    });
  }, []);
  const hs = Object.fromEntries(
    KEYS.filter((k) => mode === "belajar" || found.includes(k)).map((k) => [k, `${k.slice(3)} · ${DEFECTS[k].name}`])
  );
  const click = (e) => {
    if (mode !== "temukan") return;
    e.stopPropagation();
    // 1) klik langsung pada objek cacat (retak, pori, overlap, spatter, arc strike, kawah)
    let o = e.object;
    while (o && !/^D\d_/.test(o.name)) o = o.parent;
    let best = o ? `HS_D${o.name[1]}` : null;
    let bd = o ? 0 : Infinity;
    // 2) cacat yang menyatu dengan las/pelat (undercut, penguat berlebih, alur tak terisi): jarak ke titik label
    // spatter tersebar luas di kedua sisi las
    const p5 = pts.current.HS_D5;
    if (!best && p5 && Math.abs(e.point.x - p5.x) < 0.024 && Math.abs(e.point.z) < 0.045 && Math.abs(e.point.z) > 0.006) {
      best = "HS_D5";
      bd = 0;
    }
    if (!best) {
      for (const [k, p] of Object.entries(pts.current)) {
        const d = Math.hypot(e.point.x - p.x, e.point.z - p.z);
        if (d < bd) {
          bd = d;
          best = k;
        }
      }
    }
    if (best && bd < 0.02) {
      if (!found.includes(best)) {
        const nf = [...found, best];
        setFound(nf);
        setActive(best);
        setFlash(`Ketemu: ${DEFECTS[best].name}!`);
        progress.award("inspeksi.temukan", 5, `Cacat ditemukan: ${DEFECTS[best].name}`, 45);
      }
    } else {
      setMiss((m) => m + 1);
      setFlash("Bukan cacat — periksa lebih teliti.");
    }
  };
  const d = DEFECTS[active];
  const reset = () => {
    setFound([]);
    setMiss(0);
    setFlash(null);
  };
  return (
    <div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <Seg
          options={[{ value: "belajar", label: "📖 Mode belajar" }, { value: "temukan", label: "🔍 Temukan cacatnya!" }]}
          value={mode}
          onChange={(m) => {
            setMode(m);
            reset();
          }}
          label="Mode"
        />
        {mode === "temukan" && (
          <>
            <span className="pill ok">Ditemukan {found.length}/{KEYS.length}</span>
            <span className="pill">Salah klik {miss}</span>
            <button className="btn sm" onClick={reset}>↺ Ulang</button>
          </>
        )}
      </div>
      <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)", marginTop: 12 }}>
        <div style={{ position: "relative" }}>
          <Stage height={440} camera={{ position: [0.0, 0.29, 0.34], fov: 34 }} target={[0.0, 0.0, 0]} minDistance={0.05} maxDistance={0.7} shadowY={-0.001}>
            <GltfModel file="vt_specimen.glb" hotspots={hs} active={active} onPick={setActive} onScene={onScene} onModelClick={click} compact />
          </Stage>
          <span className="stage-hint">
            {mode === "temukan" ? "Zoom & putar, lalu KLIK langsung pada cacat yang kamu lihat" : "Arahkan ke titik oranye · klik untuk penjelasan"}
          </span>
          {flash && mode === "temukan" && (
            <div className="stage-tools"><span className="pill molten">{flash}</span></div>
          )}
        </div>
        <div>
          {mode === "temukan" && found.length < KEYS.length && !found.includes(active) ? (
            <div className="card flat info-panel">
              <h3>Inspeksi visual</h3>
              <p style={{ margin: 0 }}>
                Spesimen butt joint 9 mm ini punya <b>{KEYS.length} cacat</b>. Seperti inspektur sungguhan: amati seluruh
                panjang las <b>dan</b> permukaan pelat di sekitarnya. Klik tepat pada cacat untuk menandainya.
              </p>
            </div>
          ) : (
            <div className="card flat info-panel">
              <span className="pill std">ISO 6520-1 no. {d.iso}</span>
              <h3 style={{ marginTop: 8 }}>{d.name}</h3>
              <p className="small" style={{ margin: "0 0 6px" }}><b>Penyebab:</b> {d.cause}</p>
              <p className="small" style={{ margin: "0 0 6px" }}><b>Pencegahan:</b> {d.prevent}</p>
              <p className="small" style={{ margin: 0 }}><b>Keberterimaan:</b> {d.accept}</p>
            </div>
          )}
          {mode === "temukan" && found.length === KEYS.length && (
            <div className="diag-item good" style={{ marginTop: 10 }}>
              <div>🏅</div>
              <div>Semua cacat ditemukan dengan {miss} salah klik. Mata inspektur!</div>
            </div>
          )}
          <div className="chips" style={{ marginTop: 12 }}>
            {KEYS.filter((k) => mode === "belajar" || found.includes(k)).map((k) => (
              <button key={k} className={`chip ${active === k ? "on" : ""}`} onClick={() => setActive(k)}>
                {k.slice(3)} {DEFECTS[k].name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
