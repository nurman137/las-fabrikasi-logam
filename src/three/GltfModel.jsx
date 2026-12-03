import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal, useFrame } from "@react-three/fiber";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import { asset } from "./Stage.jsx";

/**
 * Memuat model glTF hasil Blender.
 * - hotspots: { HS_Nama: "Label" } -> label melayang menempel pada empty di model (ikut animasi)
 * - animTime: 0..1 -> menggulir animasi pertama (mis. animasi "Bongkar")
 * - onPick(name): klik label
 */
export default function GltfModel({
  file,
  hotspots = {},
  active,
  onPick,
  animTime,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  visible,
  onScene,
  compact = false,
  smooth = 0.18,
  onModelClick,
}) {
  const { scene, animations } = useGLTF(asset(`models/${file}`));
  const group = useRef();
  const { actions, mixer } = useAnimations(animations, group);
  const [anchors, setAnchors] = useState([]);

  useEffect(() => {
    const list = [];
    scene.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
      if (hotspots[o.name]) list.push(o);
    });
    setAnchors(list);
    onScene?.(scene);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, Object.keys(hotspots).join("|")]);

  useEffect(() => {
    if (!visible) return;
    scene.traverse((o) => {
      if (o.parent === scene) o.visible = visible(o.name);
    });
  }, [scene, visible]);

  // Blender mengekspor satu klip per objek: semua klip diputar bersama pada waktu yang sama
  const duration = useMemo(() => Math.max(0, ...animations.map((c) => c.duration)), [animations]);
  const cur = useRef(0);
  useEffect(() => {
    if (!animations.length || animTime === undefined) return;
    for (const c of animations) {
      const a = actions[c.name];
      if (!a) continue;
      a.play();
      a.paused = true;
      a.clampWhenFinished = true;
    }
  }, [actions, animations, animTime === undefined]);

  useFrame(() => {
    if (!animations.length || animTime === undefined) return;
    const target = animTime * duration;
    cur.current = smooth >= 1 ? target : cur.current + (target - cur.current) * smooth;
    for (const c of animations) {
      const a = actions[c.name];
      if (a) a.time = Math.min(cur.current, c.duration);
    }
    mixer.update(0);
  });

  return (
    <group ref={group} scale={scale} position={position} rotation={rotation} onClick={onModelClick}>
      <primitive object={scene} />
      {anchors.map((o) =>
        createPortal(
          <Html key={o.name} center distanceFactor={undefined} zIndexRange={[20, 0]}>
            <button
              className={`hotspot ${active === o.name ? "is-active" : ""} ${compact ? "compact" : ""}`}
              onClick={() => onPick?.(o.name)}
              title={hotspots[o.name]}
            >
              <span className="hotspot-dot" />
              <span className="hotspot-label">{hotspots[o.name]}</span>
            </button>
          </Html>,
          o
        )
      )}
    </group>
  );
}

export function preload(file) {
  useGLTF.preload(asset(`models/${file}`));
}
