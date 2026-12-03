import { useSearchParams } from "react-router-dom";
import Stage from "../three/Stage.jsx";
import GltfModel from "../three/GltfModel.jsx";

/** Halaman uji internal: #/lab?m=file.glb&t=0..1&c=x,y,z&g=x,y,z */
export default function Lab() {
  const [q] = useSearchParams();
  const file = q.get("m") || "electrode_holder.glb";
  const t = q.get("t");
  const cam = (q.get("c") || "0.5,0.35,0.6").split(",").map(Number);
  const tgt = (q.get("g") || "0,0,0").split(",").map(Number);
  const hs = q.get("hs") === "1";
  return (
    <div style={{ padding: 0 }}>
      <Stage height="100vh" camera={{ position: cam, fov: 35 }} target={tgt} shadowY={Number(q.get("sy") || -0.35)}>
        <GltfModel file={file} animTime={t === null ? undefined : Number(t)} hotspots={hs ? new Proxy({}, { get: (_, k) => (typeof k === "string" && k.startsWith("HS_") ? k.slice(3) : undefined) }) : {}} />
      </Stage>
    </div>
  );
}
