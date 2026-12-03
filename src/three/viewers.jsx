import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import Stage, { asset } from "./Stage.jsx";
import GltfModel from "./GltfModel.jsx";
import { glowTexture, Sparks } from "./effects.js";
import { Seg } from "../components/ui.jsx";

/* ======================================================================
   1. Rangkaian las SMAW + animasi aliran arus
   ====================================================================== */
export const SETUP_INFO = {
  HS_Mesin: {
    t: "Mesin las (sumber arus)",
    d: "Mengubah listrik PLN (tegangan tinggi, arus kecil) menjadi listrik las bertegangan rendah (±20–30 V saat busur menyala) dengan arus besar (puluhan sampai ratusan ampere). Mesin SMAW bersifat arus konstan (CC — constant current): arus tetap stabil walau panjang busur sedikit berubah karena tangan juru las.",
  },
  HS_Knob: {
    t: "Pengatur arus (ampere)",
    d: "Arus dipilih sesuai jenis & diameter elektroda, posisi las, dan tebal pelat. Kisaran umumnya ada di kemasan elektroda — lihat tabel di bagian Elektroda.",
  },
  HS_Layar: { t: "Layar ampere", d: "Menampilkan arus yang disetel. Saat praktik, catat nilai ini di lembar kerja/WPS." },
  HS_SoketA: {
    t: "Terminal output (kabel elektroda)",
    d: "Soket DINSE tempat steker kabel stang las. Menancapkan ke (+) berarti polaritas DCEP; ke (−) berarti DCEN. Putar steker sampai terkunci rapat agar tidak panas.",
  },
  HS_SoketB: {
    t: "Terminal output (kabel massa)",
    d: "Soket untuk kabel massa. Selalu kebalikan dari kabel elektroda.",
  },
  HS_KabelElektroda: {
    t: "Kabel elektroda",
    d: "Kabel tembaga serabut berinsulasi karet. Penampangnya harus cukup untuk arus & panjang kabel agar tidak panas. Periksa insulasi sebelum dipakai — kabel terkelupas = bahaya sengatan listrik.",
  },
  HS_KabelMassa: {
    t: "Kabel massa (work lead)",
    d: "Menutup rangkaian listrik dari benda kerja kembali ke mesin. Sehari-hari disebut kabel “ground”, padahal fungsinya adalah kabel kerja (work lead).",
  },
  HS_Holder: {
    t: "Stang las (electrode holder)",
    d: "Menjepit elektroda dan menyalurkan arus. Gagang & rahangnya berinsulasi untuk melindungi juru las. Lihat bagian-bagiannya di model “bongkar” di bawah.",
  },
  HS_Elektroda: {
    t: "Elektroda terbungkus",
    d: "Kawat inti logam (penghantar arus sekaligus logam pengisi) yang diselimuti fluks. Kodenya mengikuti AWS A5.1, misalnya E6013 atau E7018.",
  },
  HS_Massa: {
    t: "Klem massa",
    d: "Pasang sedekat mungkin dengan area las, pada logam bersih (bukan cat atau karat), agar arus stabil dan mengurangi arc blow.",
  },
  HS_BendaKerja: {
    t: "Benda kerja",
    d: "Pelat baja yang dilas ikut menjadi bagian rangkaian listrik. Bersihkan dari karat, minyak, dan cat di area las. Garis kapur menjadi panduan jalur las.",
  },
  HS_Busur: {
    t: "Busur listrik",
    d: "Celah kecil (± diameter kawat inti) antara ujung elektroda dan benda kerja. Di sini energi listrik berubah menjadi panas ribuan °C — jauh di atas titik lebur baja (±1.500 °C).",
  },
};

const POL = {
  DCEP: { a: "+", b: "−", dir: 1 },
  DCEN: { a: "−", b: "+", dir: -1 },
  AC: { a: "~", b: "~", dir: 0 },
};

function CurrentFlow({ paths, mode, arc }) {
  const N = 70;
  const mesh = useRef();
  const glow = useRef();
  const light = useRef();
  const sparks = useMemo(() => new Sparks(120), []);
  const curve = useMemo(() => {
    const pts = [...paths.kabelA, ...paths.kabelB.slice(1)].map((p) => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.2);
  }, [paths]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const arcPos = useMemo(() => new THREE.Vector3(...paths.busur), [paths]);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05);
    const d = POL[mode].dir;
    for (let i = 0; i < N; i++) {
      let u = i / N;
      if (d !== 0) u = (u + t.current * 0.05 * d + 10) % 1;
      else u = (u + Math.sin(t.current * 5) * 0.006 + 1) % 1;
      curve.getPointAt(u, v);
      const s = 0.0042 + 0.0012 * Math.sin(i * 3 + t.current * 8);
      m.makeScale(s, s, s).setPosition(v.x, v.y + 0.009, v.z);
      mesh.current.setMatrixAt(i, m);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    const f = arc ? 0.7 + Math.random() * 0.6 : 0;
    glow.current.position.copy(arcPos);
    glow.current.scale.setScalar(0.07 * (0.8 + f * 0.4));
    glow.current.material.opacity = arc ? 0.95 : 0;
    light.current.intensity = 0.07 * f;
    light.current.position.copy(arcPos).add({ x: 0, y: 0.02, z: 0.01 });
    if (arc) sparks.emit(arcPos, 3, 0.5, 1);
    sparks.update(Math.min(dt, 0.05), arcPos.y - 0.004);
  });
  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#ffc06a" toneMapped={false} />
      </instancedMesh>
      <sprite ref={glow}>
        <spriteMaterial map={glowTexture()} color="#e8f6ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <pointLight ref={light} color="#d6ecff" distance={1.2} decay={2} />
      <primitive object={sparks.points} />
    </group>
  );
}

export function SetupViewer() {
  const [active, setActive] = useState("HS_Busur");
  const [mode, setMode] = useState("DCEP");
  const [flow, setFlow] = useState(true);
  const [arc, setArc] = useState(true);
  const [paths, setPaths] = useState(null);
  useEffect(() => {
    fetch(asset("models/smaw_setup_paths.json"))
      .then((r) => r.json())
      .then(setPaths)
      .catch(() => {});
  }, []);
  const P = POL[mode];
  const hs = {
    HS_Mesin: "Mesin las",
    HS_Knob: "Pengatur arus",
    HS_SoketA: `Soket ${P.a}`,
    HS_SoketB: `Soket ${P.b}`,
    HS_KabelElektroda: "Kabel elektroda",
    HS_KabelMassa: "Kabel massa",
    HS_Holder: "Stang las",
    HS_Elektroda: "Elektroda",
    HS_Massa: "Klem massa",
    HS_BendaKerja: "Benda kerja",
    HS_Busur: "Busur",
  };
  const info = SETUP_INFO[active];
  const narrow = typeof window !== "undefined" && window.innerWidth < 700;
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={480} camera={{ position: [0.42, 0.68, 1.3], fov: 34 }} target={[0.02, 0.04, -0.02]} minDistance={0.35} maxDistance={2} shadowY={-0.031}>
          <GltfModel file="smaw_setup.glb" hotspots={hs} active={active} onPick={setActive} compact={narrow} />
          {paths && flow && <CurrentFlow paths={paths} mode={mode} arc={arc} />}
        </Stage>
        <div className="stage-tools">
          <button className={`btn sm ${flow ? "primary" : ""}`} onClick={() => setFlow(!flow)}>⚡ Aliran arus</button>
          <button className={`btn sm ${arc ? "primary" : ""}`} onClick={() => setArc(!arc)}>🔆 Busur</button>
        </div>
        <span className="stage-hint">Seret untuk memutar · klik label untuk penjelasan</span>
      </div>
      <div>
        <div className="small muted" style={{ marginBottom: 6 }}>Polaritas</div>
        <Seg options={["DCEP", "DCEN", "AC"]} value={mode} onChange={setMode} label="Polaritas" />
        <div className="card flat" style={{ marginTop: 14 }}>
          <PolarityText mode={mode} />
        </div>
        <div className="card flat info-panel" style={{ marginTop: 14 }}>
          <h3>{info.t}</h3>
          <p style={{ margin: 0 }}>{info.d}</p>
        </div>
      </div>
    </div>
  );
}

function PolarityText({ mode }) {
  if (mode === "DCEP")
    return (
      <>
        <b>DCEP (DC+, polaritas terbalik)</b> — kabel elektroda di terminal <b>+</b>.
        <div className="flow" style={{ margin: "8px 0" }}>
          <span>Mesin +</span><em>→</em><span>Stang</span><em>→</em><span>Elektroda</span><em>→</em><span>Busur</span><em>→</em><span>Benda kerja</span><em>→</em><span>Klem</span><em>→</em><span>Mesin −</span>
        </div>
        <span className="small">Penetrasi <b>lebih dalam</b>. Pilihan utama untuk E6010 dan E7018/E7016 pada mesin DC.</span>
      </>
    );
  if (mode === "DCEN")
    return (
      <>
        <b>DCEN (DC−, polaritas lurus)</b> — kabel elektroda di terminal <b>−</b>.
        <div className="flow" style={{ margin: "8px 0" }}>
          <span>Mesin +</span><em>→</em><span>Klem</span><em>→</em><span>Benda kerja</span><em>→</em><span>Busur</span><em>→</em><span>Elektroda</span><em>→</em><span>Mesin −</span>
        </div>
        <span className="small">Elektroda meleleh lebih cepat, penetrasi <b>lebih dangkal</b> — cocok untuk pelat tipis (mis. E6013, E6012). Tidak untuk E6010/E7018.</span>
      </>
    );
  return (
    <>
      <b>AC (arus bolak-balik)</b> — arah arus berbalik 100 kali per detik (frekuensi 50 Hz).
      <p className="small" style={{ margin: "8px 0 0" }}>
        Penetrasi di antara DCEP dan DCEN, serta mengurangi <b>arc blow</b>. Hanya untuk elektroda yang mendukung AC —
        lihat digit terakhir kode (mis. E6011, E6013, E7016, E7018).
      </p>
    </>
  );
}

/* ======================================================================
   2. Stang las — animasi bongkar (dibuat di Blender)
   ====================================================================== */
const HOLDER_INFO = {
  HS_Gagang: ["Gagang berinsulasi", "Karet/fiber tahan panas yang melindungi tangan dari sengatan listrik dan panas. Retak pada gagang = ganti segera."],
  HS_Tuas: ["Tuas & rahang atas", "Ditekan untuk membuka rahang saat memasang atau melepas elektroda."],
  HS_Pegas: ["Pegas penjepit", "Memberi tekanan jepit agar kontak listrik antara rahang dan elektroda kuat. Pegas lemah membuat rahang panas dan busur tidak stabil."],
  HS_Rahang: ["Rahang tembaga", "Tembaga menghantarkan arus ke ujung elektroda yang tidak berfluks. Alurnya memungkinkan elektroda dijepit pada beberapa sudut."],
  HS_Pin: ["Pin engsel", "Poros putar tuas."],
  HS_Elektroda: ["Elektroda", "Jepit pada bagian ujung tanpa fluks (±25 mm) agar kontak listriknya baik."],
  HS_Kabel: ["Kabel & sepatu kabel", "Kabel diikat ke terminal di dalam gagang. Sambungan yang longgar menimbulkan panas berlebih."],
};

export function HolderExplode() {
  const [t, setT] = useState(0);
  const [active, setActive] = useState("HS_Rahang");
  const playing = useRef(false);
  const play = () => {
    if (playing.current) return;
    playing.current = true;
    const to = t > 0.5 ? 0 : 1;
    const from = t;
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 1400);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setT(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
      else playing.current = false;
    };
    requestAnimationFrame(step);
  };
  const hs = Object.fromEntries(Object.entries(HOLDER_INFO).map(([k, v]) => [k, v[0].split(" ")[0] === "Tuas" ? "Tuas" : v[0].split(" ")[0]]));
  const [title, desc] = HOLDER_INFO[active];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={400} camera={{ position: [0.1, 0.1, 0.66], fov: 34 }} target={[0.05, -0.09, 0]} minDistance={0.15} maxDistance={1.2} shadowY={-0.42}>
          <GltfModel file="electrode_holder.glb" animTime={t} hotspots={hs} active={active} onPick={setActive} />
        </Stage>
        <div className="stage-tools">
          <button className="btn sm primary" onClick={play}>{t > 0.5 ? "🔧 Rakit" : "🔩 Bongkar"}</button>
        </div>
      </div>
      <div>
        <label className="small muted">Geser untuk membongkar</label>
        <input type="range" min={0} max={1} step={0.01} value={t} onChange={(e) => setT(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--molten)" }} aria-label="Bongkar stang las" />
        <div className="chips" style={{ margin: "10px 0" }}>
          {Object.entries(HOLDER_INFO).map(([k, v]) => (
            <button key={k} className={`chip ${active === k ? "on" : ""}`} onClick={() => setActive(k)}>{v[0]}</button>
          ))}
        </div>
        <div className="card flat info-panel">
          <h3>{title}</h3>
          <p style={{ margin: 0 }}>{desc}</p>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================
   3. Elektroda (cutaway)
   ====================================================================== */
export const ELECTRODE_INFO = {
  HS_Pegangan: ["Ujung pegangan", "±25–30 mm tanpa fluks. Bagian ini dijepit rahang holder untuk mengalirkan arus."],
  HS_Kode: ["Kode klasifikasi", "Kode AWS (mis. E7018) dicetak di salutan dekat ujung pegangan. Inilah yang kita uraikan di dekoder."],
  HS_Fluks: ["Salutan fluks", "Campuran mineral (rutil/titania, selulosa, kalsium karbonat, ferro-alloy, serbuk besi) dan pengikat. Saat terbakar ia menghasilkan gas pelindung dan terak, menstabilkan busur, serta menambah unsur paduan."],
  HS_Inti: ["Kawat inti", "Baja karbon rendah. Menghantarkan arus dan mencair menjadi logam pengisi. Diameter elektroda = diameter kawat inti (mis. 2,6 / 3,2 / 4,0 mm)."],
  HS_Ujung: ["Ujung busur", "Fluks sedikit menjorok melewati kawat inti dan membentuk “corong” yang mengarahkan busur & gas pelindung."],
};

export function ElectrodeViewer({ active, onPick }) {
  const hs = Object.fromEntries(Object.entries(ELECTRODE_INFO).map(([k, v]) => [k, v[0]]));
  return (
    <Stage height={320} camera={{ position: [0.2, 0.05, 0.11], fov: 32 }} target={[0.2, 0, 0]} minDistance={0.02} maxDistance={0.6} shadowY={-0.02}>
      <GltfModel file="electrode.glb" hotspots={hs} active={active} onPick={onPick} compact />
    </Stage>
  );
}

/* ======================================================================
   4. Jenis sambungan
   ====================================================================== */
export const JOINTS = {
  Butt: { id: "Sambungan tumpul (butt joint)", d: "Dua pelat sebidang yang ujungnya dipertemukan. Untuk pelat tebal, tepinya dibevel (mis. V-groove 60°) agar las tembus penuh. Contoh: sambungan pelat kulit lambung kapal.", weld: "Groove weld (las tumpul)" },
  Tee: { id: "Sambungan T (tee joint)", d: "Satu pelat tegak lurus di atas pelat lain membentuk huruf T. Umumnya dilas fillet di satu atau dua sisi. Contoh: penegar (stiffener) dan gading pada pelat kapal.", weld: "Fillet weld (las sudut)" },
  Lap: { id: "Sambungan tumpang (lap joint)", d: "Dua pelat saling menumpang. Mudah disetel tanpa bevel, tetapi menambah tebal dan rawan korosi celah.", weld: "Fillet weld di tepi pelat" },
  Corner: { id: "Sambungan sudut (corner joint)", d: "Dua pelat bertemu di ujungnya membentuk sudut (umumnya 90°). Contoh: kotak, rangka, tangki.", weld: "Fillet / groove di sudut luar" },
  Edge: { id: "Sambungan tepi (edge joint)", d: "Dua pelat sejajar yang tepinya dilas bersama. Biasanya untuk pelat tipis atau bagian yang tidak menanggung beban berat.", weld: "Edge weld" },
};

export function JointsViewer() {
  const [j, setJ] = useState("Tee");
  const visible = useMemo(() => (name) => name === `Joint_${j}`, [j]);
  const info = JOINTS[j];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={360} camera={{ position: [0.2, 0.17, 0.24], fov: 34 }} target={[0, 0.035, 0]} autoRotate minDistance={0.12} maxDistance={0.8}>
          <GltfModel file="joints.glb" visible={visible} />
        </Stage>
        <span className="stage-hint">Model berputar otomatis · seret untuk memutar</span>
      </div>
      <div>
        <Seg options={Object.keys(JOINTS)} value={j} onChange={setJ} label="Jenis sambungan" />
        <div className="card flat info-panel" style={{ marginTop: 14 }}>
          <h3>{info.id}</h3>
          <p>{info.d}</p>
          <span className="pill arc">Jenis las: {info.weld}</span>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================
   5. Anatomi las (potongan makro)
   ====================================================================== */
export const ANATOMY = {
  Fillet: {
    HS_F_Muka: ["Muka las (face)", "Permukaan las yang terlihat dari sisi pengelasan."],
    HS_F_Kaki: ["Kaki las / toe", "Garis pertemuan muka las dengan logam induk. Titik rawan undercut dan awal retak."],
    HS_F_Kaki2: ["Panjang kaki (leg)", "Jarak dari akar sambungan ke toe. Ukuran fillet biasanya dinyatakan dengan panjang kaki, mis. 6 mm."],
    HS_F_Leher: ["Leher (throat)", "Jarak terpendek dari akar ke muka las. Menentukan kekuatan las sudut. Untuk kaki sama: throat teoretis ≈ 0,707 × kaki."],
    HS_F_Akar: ["Akar las (root)", "Titik terdalam tempat logam las menyatu dengan sudut sambungan."],
    HS_F_HAZ: ["HAZ", "Heat Affected Zone: logam induk yang tidak mencair, tetapi struktur mikronya berubah karena panas."],
    HS_F_Induk: ["Logam induk", "Material pelat yang dilas (base metal)."],
  },
  Butt: {
    HS_B_Penguat: ["Penguat (reinforcement)", "Tinggi logam las di atas permukaan pelat. Terlalu tinggi justru menimbulkan konsentrasi tegangan."],
    HS_B_Muka: ["Muka las (face)", "Permukaan las di sisi pengelasan."],
    HS_B_Kaki: ["Kaki las (toe)", "Pertemuan muka las dengan permukaan pelat."],
    HS_B_Akar: ["Akar / penetrasi akar", "Sisi belakang las. Pada las tembus penuh (CJP), logam las muncul sedikit di sisi akar."],
    HS_B_Sudut: ["Sudut bevel", "Kemiringan tepi pelat. Dua bevel 30° membentuk sudut alur (groove angle) 60°."],
    HS_B_MukaAkar: ["Muka akar & celah akar", "Root face: bagian tepi yang tidak dibevel. Root gap: jarak antarpelat. Keduanya mengatur penetrasi akar."],
    HS_B_HAZ: ["HAZ", "Daerah terpengaruh panas di sekitar garis fusi."],
    HS_B_Induk: ["Logam induk", "Material pelat yang dilas (base metal)."],
  },
};

export function AnatomyViewer() {
  const [kind, setKind] = useState("Fillet");
  const [active, setActive] = useState(kind === "Fillet" ? "HS_F_Leher" : "HS_B_Penguat");
  const visible = useMemo(() => (name) => name === `Anatomi_${kind}`, [kind]);
  const hs = useMemo(() => Object.fromEntries(Object.entries(ANATOMY[kind]).map(([k, v]) => [k, v[0].split(" (")[0]])), [kind]);
  const brighten = (scene) => {
    scene.traverse((o) => {
      if (o.isMesh && o.material && !o.material.userData.lit) {
        o.material.userData.lit = true;
        o.material.emissive = o.material.color.clone().multiplyScalar(0.45);
        o.material.roughness = 0.7;
        o.material.metalness = 0.2;
      }
    });
  };
  const info = ANATOMY[kind][active] || Object.values(ANATOMY[kind])[0];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
      <div>
        <Stage height={400} camera={{ position: [0.035, 0.05, 0.17], fov: 34 }} target={[0, 0.025, 0]} minDistance={0.06} maxDistance={0.6} shadowY={-0.005}>
          <GltfModel file="anatomy.glb" visible={visible} hotspots={hs} active={active} onPick={setActive} onScene={brighten} compact />
        </Stage>
        <div className="legend" style={{ marginTop: 10 }}>
          <span><i style={{ background: "#f59e0b" }} /> Logam las</span>
          <span><i style={{ background: "#5b8def" }} /> HAZ</span>
          <span><i style={{ background: "#9aa1a9" }} /> Logam induk</span>
        </div>
      </div>
      <div>
        <Seg
          options={[{ value: "Fillet", label: "Las sudut (fillet)" }, { value: "Butt", label: "Las tumpul (groove)" }]}
          value={kind}
          onChange={(k) => {
            setKind(k);
            setActive(k === "Fillet" ? "HS_F_Leher" : "HS_B_Penguat");
          }}
          label="Jenis las"
        />
        <div className="card flat info-panel" style={{ marginTop: 14 }}>
          <h3>{info[0]}</h3>
          <p style={{ margin: 0 }}>{info[1]}</p>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>Potongan melintang seperti ini disebut <b>makro etsa</b>: penampang las diampelas lalu dietsa supaya logam las dan HAZ terlihat.</p>
      </div>
    </div>
  );
}

/* ======================================================================
   6. Posisi pengelasan (prosedural) 1G–4G / 1F–4F
   ====================================================================== */
const D2R = THREE.MathUtils.degToRad;
export const POSITIONS = {
  "1G": { iso: "PA", name: "Datar (flat)", rot: [0, 0, 0], y: 0, hard: 1, tip: "Paling mudah. Gravitasi membantu logam cair mengisi alur." },
  "2G": { iso: "PC", name: "Horizontal", rot: [D2R(90), 0, 0], y: 0.04, hard: 2, tip: "Pelat tegak, sumbu las mendatar. Arahkan elektroda sedikit ke atas agar logam cair tidak melorot ke pelat bawah." },
  "3G": { iso: "PF (naik) / PG (turun)", name: "Vertikal", rot: [D2R(90), 0, D2R(90)], y: 0.04, hard: 3, tip: "Sumbu las tegak. SMAW umumnya naik (uphill) dengan ayunan segitiga/zig-zag; turunkan arus ±10–15 %." },
  "4G": { iso: "PE", name: "Atas kepala (overhead)", rot: [D2R(180), 0, 0], y: 0.1, hard: 4, tip: "Paling sulit. Busur pendek, arus sedikit lebih rendah, dan manik kecil agar logam cair tidak menetes. APD lengkap wajib!" },
  "1F": { iso: "PA", name: "Fillet datar", rot: [D2R(-45), 0, 0], y: 0.02, hard: 1, tip: "Sambungan T dimiringkan sehingga leher las menghadap ke atas." },
  "2F": { iso: "PB", name: "Fillet horizontal", rot: [0, 0, 0], y: 0, hard: 2, tip: "Posisi fillet paling umum di galangan. Sudut kerja ±45°, jaga agar kaki atas tidak undercut." },
  "3F": { iso: "PF / PG", name: "Fillet vertikal", rot: [0, 0, D2R(90)], y: 0.04, hard: 3, tip: "Sumbu las tegak. Untuk SMAW biasanya naik (PF) dengan ayunan." },
  "4F": { iso: "PD", name: "Fillet atas kepala", rot: [0, 0, D2R(180)], y: 0.1, hard: 4, tip: "Fillet di bawah pelat. Gunakan manik kecil (stringer) dan busur pendek." },
};

function PositionModel({ pos }) {
  const g = useRef();
  const isF = pos.endsWith("F");
  const target = useMemo(() => {
    const p = POSITIONS[pos];
    return { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(...p.rot, "ZXY")), y: p.y };
  }, [pos]);
  useFrame((_, dt) => {
    if (!g.current) return;
    g.current.quaternion.slerp(target.q, Math.min(1, dt * 4));
    g.current.position.y += (target.y - g.current.position.y) * Math.min(1, dt * 4);
  });
  const steel = <meshStandardMaterial color="#8a919a" metalness={0.8} roughness={0.45} />;
  const weld = <meshStandardMaterial color="#ffb057" metalness={0.5} roughness={0.35} emissive="#ff7a18" emissiveIntensity={0.35} />;
  const T = 0.008;
  return (
    <group ref={g}>
      {isF ? (
        <>
          <mesh position={[0, T / 2, 0]} castShadow>
            <boxGeometry args={[0.16, T, 0.12]} />
            {steel}
          </mesh>
          <mesh position={[0, T + 0.04, 0]} castShadow>
            <boxGeometry args={[0.16, 0.08, T]} />
            {steel}
          </mesh>
          <mesh position={[0, T + 0.003, T / 2 + 0.003]} rotation={[D2R(45), 0, 0]}>
            <boxGeometry args={[0.15, 0.007, 0.007]} />
            {weld}
          </mesh>
          {/* arah elektroda: menghadap leher las */}
          <group position={[0.03, T + 0.004, T / 2 + 0.004]} rotation={[D2R(45), 0, D2R(-12)]}>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.0028, 0.0028, 0.13, 12]} />
              <meshStandardMaterial color="#d6cfbf" roughness={0.8} />
            </mesh>
            <sprite position={[0, 0.002, 0]} scale={0.03}>
              <spriteMaterial map={glowTexture()} color="#cfe8ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        </>
      ) : (
        <>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, T / 2, s * 0.032]} castShadow>
              <boxGeometry args={[0.16, T, 0.06]} />
              {steel}
            </mesh>
          ))}
          <mesh position={[0, T - 0.001, 0]}>
            <boxGeometry args={[0.15, 0.004, 0.012]} />
            {weld}
          </mesh>
          <group position={[0.03, T + 0.002, 0]} rotation={[0, 0, D2R(-12)]}>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.0028, 0.0028, 0.13, 12]} />
              <meshStandardMaterial color="#d6cfbf" roughness={0.8} />
            </mesh>
            <sprite position={[0, 0.002, 0]} scale={0.03}>
              <spriteMaterial map={glowTexture()} color="#cfe8ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        </>
      )}
    </group>
  );
}

export function PositionsViewer() {
  const [kind, setKind] = useState("G");
  const [n, setN] = useState("1");
  const pos = `${n}${kind}`;
  const p = POSITIONS[pos];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={380} camera={{ position: [0.22, 0.2, 0.32], fov: 36 }} target={[0, 0.05, 0]} minDistance={0.15} maxDistance={0.9} shadowY={-0.06}>
          <group position={[0, -0.05, 0]}>
            <PositionModel pos={pos} />
          </group>
          <group position={[-0.14, 0.12, 0]}>
            <mesh position={[0, -0.03, 0]}>
              <cylinderGeometry args={[0.002, 0.002, 0.06, 8]} />
              <meshBasicMaterial color="#7dd3fc" />
            </mesh>
            <mesh position={[0, -0.065, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.007, 0.016, 12]} />
              <meshBasicMaterial color="#7dd3fc" />
            </mesh>
            <Html position={[0, 0.012, 0]} center>
              <span className="lbl3d">gravitasi</span>
            </Html>
          </group>
        </Stage>
        <span className="stage-hint">Oranye = jalur las · batang = elektroda</span>
      </div>
      <div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Seg options={[{ value: "G", label: "Groove (G)" }, { value: "F", label: "Fillet (F)" }]} value={kind} onChange={setKind} label="Jenis las" />
          <Seg options={["1", "2", "3", "4"]} value={n} onChange={setN} label="Nomor posisi" />
        </div>
        <div className="card flat info-panel" style={{ marginTop: 14 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <span className="pill molten">AWS {pos}</span>
            <span className="pill std">ISO 6947: {p.iso}</span>
            <span className="pill">Kesulitan {"●".repeat(p.hard)}{"○".repeat(4 - p.hard)}</span>
          </div>
          <h3>{p.name}</h3>
          <p style={{ margin: 0 }}>{p.tip}</p>
        </div>
      </div>
    </div>
  );
}
