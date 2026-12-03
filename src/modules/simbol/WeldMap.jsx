import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import Stage from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { Seg } from "../../components/ui.jsx";
import WeldSymbol from "./WeldSymbol.jsx";
import { DEFAULT_SPEC, describe } from "./spec.js";

// Daftar las pada welding map panel geladak (model Blender weld_map.glb)
export const WELDS = {
  W1: {
    joint: "Pelat geladak A ↔ pelat geladak B (sambungan butt / seam)",
    spec: { type: "v", side: "both", angle: 60, root: 2 },
    note: "Alur X (V ganda) karena pelat 12 mm dilas dari kedua sisi. Perhatikan scallop pada penegar agar las butt bisa lewat menerus.",
  },
  W2: {
    joint: "Penegar FB1 (flat bar 150×12) ↔ pelat geladak",
    spec: { type: "fillet", side: "both", size: 6 },
    note: "Las fillet ganda menerus (double continuous) — umum di daerah tegangan tinggi.",
  },
  W3: {
    joint: "Penegar FB2 (flat bar 150×12) ↔ pelat geladak",
    spec: { type: "fillet", side: "both", size: 5, inter: true, len: 75, pitch: 200, n: 6 },
    note: "Las fillet terputus berantai (chain intermittent). Hemat waktu & distorsi; hanya bila diizinkan aturan klas untuk lokasi tersebut.",
  },
  W4: {
    joint: "Web frame ↔ pelat geladak",
    spec: { type: "fillet", side: "both", size: 6 },
    note: "Fillet ganda; terputus di slot tempat penegar menembus web frame.",
  },
  W5: {
    joint: "Flens ↔ web (T-bar web frame)",
    spec: { type: "fillet", side: "both", size: 5 },
    note: "Fillet ganda di bawah flens. Biasanya sudah dilas di bengkel sebelum panel dirakit.",
  },
  W6: {
    joint: "Padeye (pelat angkat) ↔ pelat geladak",
    spec: { type: "fillet", side: "arrow", size: 8, allAround: true, field: true },
    note: "Fillet keliling, dipasang saat erection di galangan (las lapangan). Wajib diinspeksi sebelum dipakai mengangkat blok!",
  },
};

export default function WeldMap() {
  const [active, setActive] = useState("W3");
  const [std, setStd] = useState("ISO");
  const mats = useRef({});
  const onScene = useCallback((scene) => {
    scene.traverse((o) => {
      if (o.isMesh && /^W\d/.test(o.name)) {
        o.material = o.material.clone();
        mats.current[o.name] = o.material;
      }
    });
  }, []);
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const tick = () => {
      const k = 0.5 + 0.5 * Math.sin((performance.now() - t0) / 250);
      for (const [n, m] of Object.entries(mats.current)) {
        if (n === active) {
          m.emissive = m.emissive || new THREE.Color();
          m.emissive.set("#ff7a18");
          m.emissiveIntensity = 0.6 + k * 1.4;
        } else {
          m.emissiveIntensity = 0;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [active]);
  const hs = Object.fromEntries(Object.keys(WELDS).map((k) => [`HS_${k}`, k]));
  const w = WELDS[active];
  const spec = { ...DEFAULT_SPEC, isoPrefix: "z", ...w.spec, std };
  return (
    <div>
      <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
        <div style={{ position: "relative" }}>
          <Stage height={440} camera={{ position: [0.85, 0.8, 1.0], fov: 34 }} target={[0, 0.06, 0]} minDistance={0.4} maxDistance={2.6} shadowY={-0.013}>
            <GltfModel file="weld_map.glb" hotspots={hs} active={`HS_${active}`} onPick={(k) => setActive(k.replace("HS_", ""))} onScene={onScene} />
          </Stage>
          <span className="stage-hint">Panel geladak kapal · klik label W1–W6</span>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>{active}</h3>
            <Seg options={["AWS", "ISO"]} value={std} onChange={setStd} label="Standar" />
          </div>
          <p className="small muted" style={{ margin: "4px 0 10px" }}>{w.joint}</p>
          <WeldSymbol s={spec} compact />
          <div className="sentence small" style={{ marginTop: 10 }}>{describe(spec)}</div>
          <p className="small" style={{ marginTop: 10 }}>{w.note}</p>
        </div>
      </div>
      <div className="tbl-wrap" style={{ marginTop: 18 }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>No.</th>
              <th>Sambungan</th>
              <th>Notasi AWS</th>
              <th>Notasi ISO</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(WELDS).map(([k, v]) => {
              const sp = { ...DEFAULT_SPEC, isoPrefix: "z", ...v.spec };
              const aws = sp.type === "fillet" ? `${sp.size}${sp.inter ? ` ${sp.len}-${sp.pitch}` : ""}` : `X ${sp.angle}°, celah ${sp.root}`;
              const iso = sp.type === "fillet" ? `z${sp.size}${sp.inter ? ` ${sp.n}×${sp.len} (${sp.pitch - sp.len})` : ""}` : `X ${sp.angle}°, celah ${sp.root}`;
              const extra = `${sp.side === "both" ? " · 2 sisi" : ""}${sp.allAround ? " · keliling" : ""}${sp.field ? " · lapangan" : ""}`;
              return (
                <tr key={k} className={k === active ? "hl" : ""} onClick={() => setActive(k)} style={{ cursor: "pointer" }}>
                  <td><b>{k}</b></td>
                  <td>{v.joint}</td>
                  <td className="mono">{aws}{extra}</td>
                  <td className="mono">{iso}{extra}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
