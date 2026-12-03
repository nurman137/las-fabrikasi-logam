import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Stage, { asset } from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { glowTexture, Sparks } from "../../three/effects.js";
import { Seg } from "../../components/ui.jsx";

/* ======================================================= rangkaian MIG */
const INFO = {
  HS_Mesin: ["Mesin las MIG/MAG (CV)", "Sumber arus tegangan konstan (constant voltage). Juru las menyetel TEGANGAN; arus ditentukan oleh kecepatan kawat. Berbeda dengan SMAW yang memakai mesin arus konstan (CC)."],
  HS_Volt: ["Pengatur tegangan (V)", "Mengatur panjang busur & lebar manik. Terlalu rendah: kawat menumbuk (stubbing). Terlalu tinggi: busur panjang, spatter, porositas."],
  HS_WFS: ["Kecepatan kawat (WFS)", "Wire Feed Speed dalam m/menit. Pada mesin CV, menaikkan WFS = menaikkan arus & deposisi. Tegangan harus diatur seimbang dengan WFS."],
  HS_Spool: ["Spool kawat", "Gulungan kawat (mis. 5 atau 15 kg). Rem spool diatur secukupnya agar spool tidak terus berputar saat pelatuk dilepas (kawat kusut)."],
  HS_Roll: ["Drive roll (penggerak kawat)", "Menjepit dan mendorong kawat. Alur V untuk kawat solid baja, alur V bergerigi (knurled) untuk kawat berinti fluks, alur U untuk aluminium. Ukuran alur harus sesuai diameter kawat."],
  HS_Euro: ["Soket Euro (torch)", "Konektor torch: menyalurkan kawat, gas, arus, dan sinyal pelatuk sekaligus."],
  HS_Polaritas: ["Kabel jumper polaritas", "Menentukan polaritas torch. GMAW & FCAW-G: torch (+) = DCEP. FCAW self-shielded (mis. E71T-11): torch (−) = DCEN."],
  HS_Tabung: ["Tabung gas pelindung", "CO₂ atau campuran Ar/CO₂. Tabung harus berdiri tegak dan dirantai ke dinding/troli. Tidak dipakai untuk FCAW self-shielded."],
  HS_Regulator: ["Regulator & flowmeter", "Menurunkan tekanan tabung dan mengatur debit gas (L/menit). Umum ±12–18 L/menit untuk nozzle standar; baca di tengah bola pelampung."],
  HS_Selang: ["Selang gas", "Dari regulator ke katup solenoid di mesin. Katup membuka saat pelatuk ditekan."],
  HS_KabelTorch: ["Kabel torch", "Berisi liner (selubung kawat), saluran gas, dan kabel tembaga. Jangan ditekuk tajam — kawat jadi tersendat."],
  HS_Torch: ["Torch MIG (gun)", "Pelatuk menyalakan aliran gas, kawat, dan arus sekaligus. Lihat bagian-bagiannya di model bongkar."],
  HS_Nozzle: ["Nozzle & contact tip", "Contact tip memindahkan arus ke kawat; nozzle mengarahkan gas. Jarak ujung tip ke benda kerja (CTWD/stickout) memengaruhi arus."],
  HS_Benda: ["Benda kerja", "Bersih dari karat, minyak, dan cat. Las GMAW tidak menghasilkan terak tebal — hanya pulau-pulau silikat kecil."],
  HS_Massa: ["Klem massa", "Menutup rangkaian ke soket polaritas yang berlawanan dengan torch."],
};

function Flow({ paths, on, gas }) {
  const NW = 90;
  const NG = 60;
  const w = useRef();
  const g = useRef();
  const glow = useRef();
  const light = useRef();
  const sparks = useMemo(() => new Sparks(120), []);
  const cw = useMemo(() => new THREE.CatmullRomCurve3(paths.kawat.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [paths]);
  const cg = useMemo(() => new THREE.CatmullRomCurve3(paths.gas.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [paths]);
  const arc = useMemo(() => new THREE.Vector3(...paths.busur), [paths]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (on) t.current += Math.min(dt, 0.05);
    for (let i = 0; i < NW; i++) {
      cw.getPointAt((i / NW + t.current * 0.06) % 1, v);
      const s = on ? 0.0028 : 0;
      m.makeScale(s, s, s).setPosition(v.x, v.y + 0.006, v.z);
      w.current.setMatrixAt(i, m);
    }
    w.current.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NG; i++) {
      cg.getPointAt((i / NG + t.current * 0.09) % 1, v);
      const s = on && gas ? 0.0045 + 0.0015 * Math.sin(i + t.current * 6) : 0;
      m.makeScale(s, s, s).setPosition(v.x, v.y + 0.012, v.z);
      g.current.setMatrixAt(i, m);
    }
    g.current.instanceMatrix.needsUpdate = true;
    const f = on ? 0.75 + Math.random() * 0.5 : 0;
    glow.current.position.copy(arc);
    glow.current.scale.setScalar(0.06 * f);
    glow.current.material.opacity = on ? 0.95 : 0;
    light.current.position.copy(arc).add({ x: 0, y: 0.02, z: 0 });
    light.current.intensity = 0.06 * f;
    if (on) sparks.emit(arc, gas ? 2 : 4, 0.45, 1);
    sparks.update(Math.min(dt, 0.05), arc.y - 0.003);
  });
  return (
    <group>
      <instancedMesh ref={w} args={[undefined, undefined, NW]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#ff9a3d" toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={g} args={[undefined, undefined, NG]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#4ade80" transparent opacity={0.6} toneMapped={false} />
      </instancedMesh>
      <sprite ref={glow}>
        <spriteMaterial map={glowTexture()} color="#e8f6ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <pointLight ref={light} color="#d6ecff" distance={1.2} decay={2} />
      <primitive object={sparks.points} />
    </group>
  );
}

function Spinner({ scene, on }) {
  const nodes = useMemo(() => ["Spool", "RollAtas", "RollBawah"].map((n) => scene?.getObjectByName(n)), [scene]);
  useFrame((_, dt) => {
    if (!on) return;
    const d = Math.min(dt, 0.05);
    if (nodes[0]) nodes[0].rotation.x += d * 1.2;
    if (nodes[1]) nodes[1].rotation.x -= d * 7;
    if (nodes[2]) nodes[2].rotation.x += d * 7;
  });
  return null;
}

export function MigSetupViewer({ process = "GMAW" }) {
  const [active, setActive] = useState(process === "GMAW" ? "HS_WFS" : "HS_Roll");
  const [on, setOn] = useState(true);
  const [mode, setMode] = useState(process === "GMAW" ? "gmaw" : "fcawg");
  const [paths, setPaths] = useState(null);
  const [scene, setScene] = useState(null);
  useEffect(() => {
    fetch(asset("models/mig_paths.json")).then((r) => r.json()).then(setPaths).catch(() => {});
  }, []);
  const gas = mode !== "fcaws";
  const hs = {
    HS_Mesin: "Mesin CV", HS_Volt: "Tegangan", HS_WFS: "Kecepatan kawat", HS_Spool: "Spool", HS_Roll: "Drive roll",
    HS_Euro: "Soket torch", HS_Polaritas: mode === "fcaws" ? "Jumper (−)" : "Jumper (+)", HS_Tabung: "Tabung gas",
    HS_Regulator: "Regulator", HS_KabelTorch: "Kabel torch", HS_Torch: "Torch", HS_Nozzle: "Nozzle", HS_Massa: "Klem massa",
  };
  const info = INFO[active];
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={480} camera={{ position: [0.5, 0.62, 1.25], fov: 34 }} target={[-0.08, 0.16, 0]} minDistance={0.3} maxDistance={2.4} shadowY={-0.031}>
          <GltfModel file="mig_setup.glb" hotspots={hs} active={active} onPick={setActive} onScene={setScene} compact={typeof window !== "undefined" && window.innerWidth < 700} />
          {paths && <Flow paths={paths} on={on} gas={gas} />}
          <Spinner scene={scene} on={on} />
        </Stage>
        <div className="stage-tools">
          <button className={`btn sm ${on ? "primary" : ""}`} onClick={() => setOn(!on)}>{on ? "⏸ Lepas pelatuk" : "▶ Tekan pelatuk"}</button>
        </div>
        <div className="legend" style={{ marginTop: 8 }}>
          <span><i style={{ background: "#ff9a3d" }} /> kawat</span>
          {gas && <span><i style={{ background: "#4ade80" }} /> gas pelindung</span>}
          <span className="small muted">— spool & drive roll ikut berputar</span>
        </div>
      </div>
      <div>
        <div className="small muted" style={{ marginBottom: 6 }}>Mode proses</div>
        <Seg
          options={[{ value: "gmaw", label: "GMAW (135)" }, { value: "fcawg", label: "FCAW-G (136)" }, { value: "fcaws", label: "FCAW-S (114)" }]}
          value={mode}
          onChange={setMode}
          label="Mode proses"
        />
        <div className="card flat" style={{ marginTop: 12 }}>
          {mode === "gmaw" && <p className="small" style={{ margin: 0 }}><b>GMAW:</b> kawat solid ER70S-6 + gas pelindung (CO₂ / Ar-CO₂). Torch <b>DCEP</b>. Drive roll alur V halus.</p>}
          {mode === "fcawg" && <p className="small" style={{ margin: 0 }}><b>FCAW-G:</b> kawat berinti fluks (mis. E71T-1C) + gas. Torch <b>DCEP</b>. Drive roll alur V <b>bergerigi</b> (knurled) — kawat tubular lunak, jangan dijepit terlalu keras.</p>}
          {mode === "fcaws" && <p className="small" style={{ margin: 0 }}><b>FCAW-S:</b> kawat self-shielded (mis. E71T-11) — <b>tanpa tabung gas</b>, tahan angin, cocok di lapangan. Umumnya <b>DCEN</b>: jumper torch ke (−).</p>}
        </div>
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          <h3>{info[0]}</h3>
          <p style={{ margin: 0 }}>{info[1]}</p>
        </div>
      </div>
    </div>
  );
}

/* ======================================================= bongkar torch */
const GUN = {
  HS_Nozzle: ["Nozzle", "Mengarahkan gas pelindung ke kawah. Bersihkan spatter yang menempel (pakai tang MIG + anti-spatter); nozzle tersumbat → porositas."],
  HS_ContactTip: ["Contact tip", "Tembaga berlubang sesuai diameter kawat (mis. 1,0 atau 1,2 mm). Memindahkan arus ke kawat. Lubang aus/tersumbat → busur tidak stabil, kawat menempel (burnback). Komponen habis pakai."],
  HS_Diffuser: ["Gas diffuser", "Tempat dudukan contact tip; lubang-lubangnya meratakan aliran gas di dalam nozzle."],
  HS_Kawat: ["Kawat las", "Keluar dari ujung tip. Panjang kawat dari ujung tip ke busur disebut stickout (±10–15 mm untuk short circuit)."],
  HS_Leher: ["Leher torch (gooseneck)", "Bengkok agar mudah menjangkau sambungan; bisa diputar pada beberapa torch."],
  HS_Gagang: ["Gagang", "Tempat pelatuk. Pegang rileks, gunakan kedua tangan untuk stabilitas."],
  HS_Pelatuk: ["Pelatuk (trigger)", "Mode 2T: tekan = las, lepas = berhenti. Mode 4T: tekan-lepas untuk mulai, tekan-lepas lagi untuk berhenti (las panjang)."],
  HS_Liner: ["Liner", "Selubung spiral di dalam kabel tempat kawat meluncur. Harus sesuai diameter kawat dan dipotong sesuai panjang; liner kotor/terlipat → kawat tersendat."],
};

export function GunExplode() {
  const [t, setT] = useState(0);
  const [active, setActive] = useState("HS_ContactTip");
  const hs = Object.fromEntries(Object.entries(GUN).map(([k, v]) => [k, v[0].split(" (")[0]]));
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={360} camera={{ position: [0.15, 0.13, 0.62], fov: 34 }} target={[0.12, -0.01, 0]} minDistance={0.1} maxDistance={1.2} shadowY={-0.08}>
          <GltfModel file="mig_gun.glb" animTime={t} hotspots={hs} active={active} onPick={setActive} compact />
        </Stage>
        <div className="stage-tools">
          <button className="btn sm primary" onClick={() => setT(t > 0.5 ? 0 : 1)}>{t > 0.5 ? "🔧 Rakit" : "🔩 Bongkar"}</button>
        </div>
      </div>
      <div>
        <label className="small muted">Geser untuk membongkar</label>
        <input type="range" min={0} max={1} step={0.01} value={t} onChange={(e) => setT(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--molten)" }} aria-label="Bongkar torch" />
        <div className="chips" style={{ margin: "10px 0" }}>
          {Object.entries(GUN).map(([k, v]) => (
            <button key={k} className={`chip ${active === k ? "on" : ""}`} onClick={() => setActive(k)}>{v[0].split(" (")[0]}</button>
          ))}
        </div>
        <div className="card flat info-panel">
          <h3>{GUN[active][0]}</h3>
          <p style={{ margin: 0 }}>{GUN[active][1]}</p>
        </div>
      </div>
    </div>
  );
}

/* ======================================================= kawat solid vs berinti */
const WIRES = {
  HS_Solid: ["Kawat solid (GMAW)", "Kawat baja pejal berlapis tembaga tipis (anti karat & kontak listrik baik). Seluruh perlindungan berasal dari gas eksternal. Hasil las bersih, hampir tanpa terak."],
  HS_Selubung: ["Selubung baja (FCAW)", "Strip baja yang digulung menjadi pipa. Arus mengalir melalui selubung ini — karena itu kerapatan arusnya tinggi dan deposisi cepat."],
  HS_Inti: ["Inti fluks", "Serbuk mineral, deoksidator, dan paduan. Seperti salutan elektroda SMAW: membentuk terak, menstabilkan busur, dan (pada self-shielded) menghasilkan gas pelindung sendiri."],
};
export function WiresViewer() {
  const [a, setA] = useState("HS_Inti");
  const hs = Object.fromEntries(Object.entries(WIRES).map(([k, v]) => [k, v[0].split(" (")[0]]));
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
      <div style={{ position: "relative" }}>
        <Stage height={320} camera={{ position: [0.1, 0.06, 0.13], fov: 34 }} target={[0.07, 0, 0]} minDistance={0.04} maxDistance={0.5} shadowY={-0.01}>
          <GltfModel file="wires.glb" hotspots={hs} active={a} onPick={setA} />
        </Stage>
        <span className="stage-hint">Diperbesar ±10× (kawat asli Ø0,9–1,2 mm)</span>
      </div>
      <div className="card flat info-panel">
        <h3>{WIRES[a][0]}</h3>
        <p style={{ margin: 0 }}>{WIRES[a][1]}</p>
      </div>
    </div>
  );
}
