import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, Html, useProgress } from "@react-three/drei";
import * as THREE from "three";

export const asset = (p) => `${import.meta.env.BASE_URL}${p}`;

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="loader3d">
        <div className="loader3d-bar" style={{ width: `${progress}%` }} />
        <span>Memuat model 3D… {progress.toFixed(0)}%</span>
      </div>
    </Html>
  );
}

/** Pencahayaan studio tanpa file HDR eksternal (aman untuk hosting statis/offline). */
export function StudioLights({ intensity = 1, warm = false }) {
  return (
    <>
      <ambientLight intensity={0.25 * intensity} />
      <directionalLight position={[3, 5, 2]} intensity={1.6 * intensity} castShadow={false} />
      <directionalLight position={[-4, 2, -3]} intensity={0.6 * intensity} color="#9cc7ff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} position={[-5, 1, 0]} scale={[3, 6, 1]} color="#bcd7ff" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} position={[5, 1, -1]} scale={[3, 6, 1]} color={warm ? "#ffc89a" : "#ffffff"} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2} position={[0, 2, -6]} scale={4} color="#ffffff" target={[0, 0, 0]} />
        <mesh scale={30}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#10161d" side={THREE.BackSide} />
        </mesh>
      </Environment>
    </>
  );
}

/** Di layar sempit (HP potret), mundurkan kamera agar model tetap muat. */
function FitAspect({ target }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    if (aspect >= 1.55) return;
    const k = Math.min(2.2, 1.55 / aspect);
    const t = new THREE.Vector3(...target);
    camera.position.sub(t).multiplyScalar(k).add(t);
    camera.updateProjectionMatrix();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
  }, []);
  return r;
}

/**
 * Kanvas 3D standar: kamera, kontrol orbit, cahaya, bayangan lantai.
 * Anak-anak (model) dirender di dalam Suspense.
 */
export default function Stage({
  children,
  camera = { position: [0.6, 0.4, 0.8], fov: 35 },
  target = [0, 0, 0],
  height = 420,
  autoRotate = false,
  shadow = true,
  shadowY = -0.001,
  controls = true,
  minDistance = 0.1,
  maxDistance = 5,
  className = "",
  warm = false,
  bg = "transparent",
  dpr = [1, 2],
  onCreated,
}) {
  const reduced = useReducedMotion();
  // Kanvas hanya dipasang saat mendekati layar (hemat baterai & batas konteks WebGL di HP)
  const box = useRef();
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "300px 0px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`stage ${className}`} style={{ height }} ref={box}>
      {near && <Canvas
        dpr={dpr}
        camera={{ near: 0.005, far: 100, ...camera }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={(s) => {
          s.gl.toneMapping = THREE.ACESFilmicToneMapping;
          s.gl.toneMappingExposure = 1.05;
          if (bg !== "transparent") s.scene.background = new THREE.Color(bg);
          onCreated?.(s);
        }}
      >
        <FitAspect target={target} />
        <StudioLights warm={warm} />
        <Suspense fallback={<Loader />}>
          {children}
          {shadow && (
            <ContactShadows position={[0, shadowY, 0]} opacity={0.55} scale={3} blur={2.4} far={1.2} resolution={512} />
          )}
        </Suspense>
        {controls && (
          <OrbitControls
            makeDefault
            target={target}
            enablePan={false}
            autoRotate={autoRotate && !reduced}
            autoRotateSpeed={0.6}
            minDistance={minDistance}
            maxDistance={maxDistance}
            enableDamping
          />
        )}
      </Canvas>}
    </div>
  );
}
