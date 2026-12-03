import { useCallback, useState } from "react";
import Stage from "../three/Stage.jsx";
import GltfModel from "../three/GltfModel.jsx";
import { Seg } from "./ui.jsx";
import { progress } from "../lib/progress.js";

/**
 * Penampil model Blender dengan label + panel info.
 * info: { HS_Nama: ["Judul", "Penjelasan"] } ; explode: model punya animasi bongkar.
 */
export function HotspotViewer({ file, info, camera, target, height = 420, shadowY = -0.01, first, explode = false, compact = true, hint, ratio = "1.5fr" }) {
  const keys = Object.keys(info);
  const [a, setA] = useState(first || keys[0]);
  const [t, setT] = useState(0);
  const hs = Object.fromEntries(keys.map((k) => [k, info[k][0].split(" (")[0]]));
  return (
    <div className="grid2" style={{ gridTemplateColumns: `minmax(0,${ratio}) minmax(0,1fr)` }}>
      <div style={{ position: "relative" }}>
        <Stage height={height} camera={camera} target={target} minDistance={0.05} maxDistance={6} shadowY={shadowY}>
          <GltfModel file={file} hotspots={hs} active={a} onPick={setA} compact={compact} animTime={explode ? t : undefined} />
        </Stage>
        {explode && (
          <div className="stage-tools">
            <button className="btn sm primary" onClick={() => setT(t > 0.5 ? 0 : 1)}>{t > 0.5 ? "🔧 Rakit" : "🔩 Bongkar"}</button>
          </div>
        )}
        {hint && <span className="stage-hint">{hint}</span>}
      </div>
      <div>
        {explode && (
          <input type="range" min={0} max={1} step={0.01} value={t} onChange={(e) => setT(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--molten)", marginBottom: 8 }} aria-label="Bongkar" />
        )}
        <div className="chips">
          {keys.map((k) => (
            <button key={k} className={`chip ${a === k ? "on" : ""}`} onClick={() => setA(k)}>{info[k][0].split(" (")[0]}</button>
          ))}
        </div>
        <div className="card flat info-panel" style={{ marginTop: 12 }}>
          <h3>{info[a][0]}</h3>
          <p style={{ margin: 0 }}>{info[a][1]}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Game "temukan": klik objek bernama "<prefix>N_..." di model.
 * items: { H1: { name, why, fix } } ; HS_<key> = titik label.
 */
export function HuntScene({ file, items, camera, target, height = 460, shadowY = -0.01, xpKey, intro, foundLabel = "Ditemukan" }) {
  const keys = Object.keys(items);
  const [mode, setMode] = useState("cari");
  const [found, setFound] = useState([]);
  const [miss, setMiss] = useState(0);
  const [active, setActive] = useState(null);
  const [flash, setFlash] = useState(null);
  const click = useCallback(
    (e) => {
      if (mode !== "cari") return;
      e.stopPropagation();
      let o = e.object;
      while (o && !/^[A-Z]\d+_/.test(o.name)) o = o.parent;
      const k = o ? o.name.split("_")[0] : null;
      if (k && items[k]) {
        setActive(k);
        if (!found.includes(k)) {
          setFound((f) => [...f, k]);
          setFlash(`✔ ${items[k].name}`);
          if (xpKey) progress.award(xpKey, 5, `Bahaya ditemukan: ${items[k].name}`, keys.length * 5);
        }
      } else {
        setMiss((x) => x + 1);
        setFlash("Aman — cari yang lain");
      }
    },
    [mode, found, items, xpKey, keys.length]
  );
  const shown = mode === "belajar" ? keys : found;
  const hs = Object.fromEntries(shown.map((k) => [`HS_${k}`, `${k} · ${items[k].name}`]));
  const it = active && items[active];
  const reset = () => {
    setFound([]);
    setMiss(0);
    setActive(null);
    setFlash(null);
  };
  return (
    <div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <Seg options={[{ value: "cari", label: "🔍 Cari bahayanya!" }, { value: "belajar", label: "📖 Tampilkan semua" }]} value={mode} onChange={(m) => { setMode(m); if (m === "cari") reset(); }} label="Mode" />
        {mode === "cari" && (
          <>
            <span className="pill ok">{foundLabel} {found.length}/{keys.length}</span>
            <span className="pill">Salah klik {miss}</span>
            <button className="btn sm" onClick={reset}>↺ Ulang</button>
          </>
        )}
      </div>
      <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)", marginTop: 12 }}>
        <div style={{ position: "relative" }}>
          <Stage height={height} camera={camera} target={target} minDistance={0.3} maxDistance={8} shadowY={shadowY}>
            <GltfModel file={file} hotspots={hs} active={active ? `HS_${active}` : null} onPick={(h) => setActive(h.slice(3))} onModelClick={click} compact />
          </Stage>
          <span className="stage-hint">{mode === "cari" ? "Putar & zoom, lalu KLIK langsung pada benda yang berbahaya" : "Klik titik oranye untuk penjelasan"}</span>
          {flash && mode === "cari" && <div className="stage-tools"><span className="pill molten">{flash}</span></div>}
        </div>
        <div>
          {it ? (
            <div className="card flat info-panel">
              <span className="pill molten">{active}</span>
              <h3 style={{ marginTop: 8 }}>{it.name}</h3>
              <p className="small" style={{ margin: "0 0 6px" }}><b>Bahayanya:</b> {it.why}</p>
              <p className="small" style={{ margin: 0 }}><b>Perbaikan:</b> {it.fix}</p>
            </div>
          ) : (
            <div className="card flat info-panel">
              <h3>Inspeksi K3 bengkel</h3>
              <p style={{ margin: 0 }}>{intro}</p>
            </div>
          )}
          {mode === "cari" && found.length === keys.length && (
            <div className="diag-item good" style={{ marginTop: 10 }}>
              <div>🏅</div>
              <div>Semua {keys.length} bahaya ditemukan dengan {miss} salah klik!</div>
            </div>
          )}
          <div className="chips" style={{ marginTop: 12 }}>
            {shown.map((k) => (
              <button key={k} className={`chip ${active === k ? "on" : ""}`} onClick={() => setActive(k)}>{k} {items[k].name}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
