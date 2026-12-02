import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { asset } from "./Stage.jsx";
import { createBead, setRipple } from "./WeldBead.js";
import { glowTexture, Sparks, steelTexture } from "./effects.js";

const N = 150;
const X0 = -0.13;
const X1 = 0.13;
const WELD = 9; // detik mengelas
const CHIP = 2.2; // detik membersihkan terak
const HOLD = 1.2;
const CYCLE = WELD + CHIP + HOLD;

const SLAG = new THREE.Color(0.16, 0.12, 0.09);
const METAL = new THREE.Color(0.8, 0.79, 0.77);

/** Animasi pembuka: pengelasan SMAW di atas pelat — busur, percikan, manik membara, terak dibersihkan. */
export default function HeroWeld({ paused = false }) {
  const { scene } = useGLTF(asset("models/electrode_holder.glb"));
  const holder = useMemo(() => scene.clone(true), [scene]);
  const electrode = useMemo(() => holder.getObjectByName("Elektroda"), [holder]);
  const holderRef = useRef();
  const light = useRef();
  const glow = useRef();
  const glow2 = useRef();
  const pool = useRef();
  const t = useRef(0);

  const { mesh: bead, heat } = useMemo(() => createBead(N), []);
  const sparks = useMemo(() => new Sparks(260), []);
  const born = useMemo(() => new Float32Array(N), []);
  const plateTex = useMemo(() => {
    const tx = steelTexture().clone();
    tx.needsUpdate = true;
    tx.repeat.set(1.2, 0.7);
    return tx;
  }, []);

  // orientasi stang: miring 15° (teknik tarik/drag), gagang menghadap kamera
  const q = useMemo(() => {
    const a = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, THREE.MathUtils.degToRad(-15)));
    const b = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, THREE.MathUtils.degToRad(-55), 0));
    return a.multiply(b);
  }, []);

  useEffect(() => {
    holder.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
  }, [holder]);

  const tipLocal = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    if (!paused) t.current += dt;
    const time = t.current % CYCLE;
    const welding = time < WELD;
    const prog = Math.min(1, time / WELD);
    const x = X0 + (X1 - X0) * prog;

    // elektroda memendek seiring mencair
    const s = 1 - 0.45 * prog;
    if (electrode) electrode.scale.y = s;
    tipLocal.set(0.222, 0.0115 - 0.3 * s, 0).applyQuaternion(q);
    const lift = welding ? 0.003 + Math.sin(time * 23) * 0.0004 : 0.04 * Math.min(1, (time - WELD) * 2);
    const target = tmp.set(x + 0.0012, lift, 0);
    holderRef.current.position.copy(target.sub(tipLocal));
    holderRef.current.quaternion.copy(q);

    // manik
    const count = Math.floor(prog * N);
    bead.count = Math.max(count, 1);
    for (let i = 0; i < count; i++) {
      if (born[i] === 0 || born[i] > time + 0.01) born[i] = time + 0.0001;
      const bx = X0 + ((X1 - X0) * i) / N;
      const wob = Math.sin(i * 1.7) * 0.00025;
      setRipple(bead, i, bx, -0.0006, wob, 0.0028, 0.0026, 0.0052 + Math.sin(i * 0.9) * 0.00018);
      const age = welding ? time - born[i] : WELD - born[i] + (time - WELD) * 0.5;
      heat.array[i] = Math.max(0, 1 - age / 2.2);
      // terak menutup, lalu dibersihkan saat fase CHIP
      let c = SLAG;
      if (!welding) {
        const sweep = (time - WELD) / CHIP;
        if (i / N < sweep) c = METAL;
      }
      bead.setColorAt(i, heat.array[i] > 0.6 ? METAL : c);
    }
    if (count === 0) heat.array.fill(0);
    if (time < 0.05) born.fill(0);
    bead.instanceMatrix.needsUpdate = true;
    bead.instanceColor.needsUpdate = true;
    heat.needsUpdate = true;

    // busur, cahaya, kawah, percikan
    const tipW = tmp.set(x + 0.0012, 0.002, 0);
    const flick = welding ? 0.75 + Math.random() * 0.5 : 0;
    light.current.position.set(tipW.x, 0.012, tipW.z + 0.004);
    light.current.intensity = 0.08 * flick;
    glow.current.position.set(tipW.x, 0.003, tipW.z);
    glow.current.scale.setScalar(0.05 * (0.85 + flick * 0.3));
    glow.current.material.opacity = welding ? 0.95 : 0;
    glow2.current.position.copy(glow.current.position);
    glow2.current.scale.setScalar(0.11 * (0.8 + flick * 0.3));
    glow2.current.material.opacity = welding ? 0.16 : 0;
    pool.current.position.set(x + 0.001, -0.0004, 0);
    pool.current.visible = welding;
    if (welding) sparks.emit(tipW, 3 + Math.floor(Math.random() * 4), 0.55, 1.1);
    sparks.update(dt, 0.0002);
  });

  return (
    <group>
      {/* meja & pelat */}
      <mesh position={[0, -0.0201, 0]} receiveShadow>
        <boxGeometry args={[1.4, 0.016, 0.8]} />
        <meshStandardMaterial color="#20262d" metalness={0.8} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.006, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.36, 0.012, 0.2]} />
        <meshStandardMaterial map={plateTex} color="#c9ced6" metalness={0.85} roughness={0.5} />
      </mesh>
      <primitive object={bead} />
      <mesh ref={pool} scale={[0.0055, 0.0015, 0.0055]}>
        <sphereGeometry args={[1, 20, 10]} />
        <meshBasicMaterial color="#fff1c4" toneMapped={false} />
      </mesh>
      <primitive object={sparks.points} />
      <group ref={holderRef}>
        <primitive object={holder} />
      </group>
      <pointLight ref={light} color="#d6ecff" distance={1.5} decay={2} />
      <sprite ref={glow}>
        <spriteMaterial map={glowTexture()} color="#e8f6ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <sprite ref={glow2}>
        <spriteMaterial map={glowTexture()} color="#7fb6ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  );
}
