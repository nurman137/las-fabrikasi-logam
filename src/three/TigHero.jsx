import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { asset } from "./Stage.jsx";
import { createBead, setRipple } from "./WeldBead.js";
import { glowTexture, steelTexture } from "./effects.js";

const N = 70;
const X0 = -0.1;
const X1 = 0.1;
const DUR = 10;
const DAB = 0.55; // detik per celupan pengisi

/** Animasi TIG: torch berjalan, batang pengisi dicelupkan berirama, manik "tumpukan koin". */
export default function TigHero() {
  const { scene } = useGLTF(asset("models/tig_torch.glb"));
  const torch = useMemo(() => scene.clone(true), [scene]);
  const tRef = useRef(0);
  const torchG = useRef();
  const rod = useRef();
  const glow = useRef();
  const glow2 = useRef();
  const light = useRef();
  const pool = useRef();
  const { mesh: bead, heat } = useMemo(() => createBead(N), []);
  const plateTex = useMemo(() => {
    const t = steelTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 0.6);
    return t;
  }, []);
  // torch condong 15° ke arah belakang (dorong ke +X), tungsten menunjuk ke bawah
  const q = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, THREE.MathUtils.degToRad(-15))), []);
  const tipLocal = useMemo(() => new THREE.Vector3(0, -0.064, 0).applyQuaternion(q), [q]);
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    tRef.current += dt;
    const time = tRef.current % (DUR + 1.5);
    const on = time < DUR;
    const p = Math.min(1, time / DUR);
    const x = X0 + (X1 - X0) * p;
    torchG.current.quaternion.copy(q);
    torchG.current.position.set(x - tipLocal.x, 0.0025 - tipLocal.y + (on ? 0 : 0.03 * Math.min(1, (time - DUR) * 2)), -tipLocal.z);
    // batang pengisi: maju-mundur ke tepi depan kawah
    const ph = (time % DAB) / DAB;
    const dip = on ? Math.max(0, Math.sin(ph * Math.PI * 2)) : 0;
    rod.current.position.set(x + 0.006 + 0.004 * (1 - dip), 0.0012 + 0.004 * (1 - dip), 0);
    // manik: satu riak per celupan
    const cnt = Math.min(N, Math.floor(p * N));
    bead.count = Math.max(1, cnt);
    for (let i = 0; i < cnt; i++) {
      const bx = X0 + ((X1 - X0) * i) / N;
      setRipple(bead, i, bx, -0.0004, 0, 0.0034, 0.0017, 0.0042);
      const age = (p - i / N) * DUR;
      heat.array[i] = on ? Math.max(0, 1 - age / 1.2) : 0;
      bead.setColorAt(i, new THREE.Color(0.78, 0.76, 0.72).lerp(new THREE.Color(0.55, 0.45, 0.6), Math.min(1, Math.max(0, age - 1.2) / 3) * 0.35));
    }
    bead.instanceMatrix.needsUpdate = true;
    bead.instanceColor.needsUpdate = true;
    heat.needsUpdate = true;
    const f = on ? 0.9 + Math.random() * 0.15 : 0; // busur TIG stabil
    glow.current.position.set(x, 0.002, 0);
    glow.current.scale.setScalar(0.035 * f);
    glow.current.material.opacity = on ? 0.95 : 0;
    glow2.current.position.set(x, 0.002, 0);
    glow2.current.scale.setScalar(0.09 * f);
    glow2.current.material.opacity = on ? 0.22 : 0;
    light.current.position.set(x, 0.02, 0.01);
    light.current.intensity = 0.07 * f;
    pool.current.position.set(x + 0.001, -0.0002, 0);
    pool.current.visible = on;
  });
  return (
    <group>
      <mesh position={[0, -0.0201, 0]} receiveShadow>
        <boxGeometry args={[1.2, 0.016, 0.7]} />
        <meshStandardMaterial color="#20262d" metalness={0.8} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.006, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.28, 0.012, 0.16]} />
        <meshStandardMaterial map={plateTex} color="#d6dbe2" metalness={0.85} roughness={0.42} />
      </mesh>
      <primitive object={bead} />
      <mesh ref={pool} scale={[0.0045, 0.0012, 0.0045]}>
        <sphereGeometry args={[1, 20, 10]} />
        <meshBasicMaterial color="#fff6d8" toneMapped={false} />
      </mesh>
      <group ref={torchG}>
        <primitive object={torch} />
      </group>
      {/* batang pengisi ER70S-6 Ø2,4 condong 15° dari pelat */}
      <group ref={rod}>
        <mesh position={[0.11 * Math.cos(0.26) / 2, 0.11 * Math.sin(0.26) / 2, 0]} rotation={[0, 0, -(Math.PI / 2 - 0.26)]}>
          <cylinderGeometry args={[0.0012, 0.0012, 0.11, 12]} />
          <meshStandardMaterial color="#c98a4b" metalness={1} roughness={0.3} />
        </mesh>
      </group>
      <pointLight ref={light} color="#cfe3ff" distance={1.2} decay={2} />
      <sprite ref={glow}>
        <spriteMaterial map={glowTexture()} color="#eef7ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <sprite ref={glow2}>
        <spriteMaterial map={glowTexture()} color="#8ab4ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  );
}
