import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createBead, setRipple } from "./WeldBead.js";
import { glowTexture, Sparks, steelTexture } from "./effects.js";

const L = 0.16; // panjang manik (m)
const MM = 0.001;
const MAXN = 260;

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/**
 * Manik las hasil simulasi. `runId` berubah -> animasi pengelasan diulang.
 */
export default function BeadSim3D({ r, runId, onDone }) {
  const { mesh: bead, heat } = useMemo(() => createBead(MAXN), []);
  const sparks = useMemo(() => new Sparks(200), []);
  const glow = useRef();
  const light = useRef();
  const prog = useRef(1);
  const done = useRef(true);
  const plateTex = useMemo(() => {
    const t = steelTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(0.6, 0.4);
    return t;
  }, []);

  useEffect(() => {
    prog.current = 0;
    done.current = false;
  }, [runId]);

  const n = Math.min(MAXN, Math.floor(L / (r.ripple * MM)));
  const extras = useMemo(() => {
    const R = rng(7 + Math.round(r.width * 10));
    const pores = [];
    const np = Math.round(r.d.porosity * 14);
    for (let i = 0; i < np; i++) pores.push([(R() - 0.5) * L * 0.9, (R() - 0.5) * r.width * 0.5 * MM, 0.25 + R() * 0.5]);
    const spat = [];
    const ns = Math.round(r.d.spatter * 70);
    for (let i = 0; i < ns; i++) {
      const side = R() > 0.5 ? 1 : -1;
      spat.push([(R() - 0.5) * L, side * (r.width * 0.5 * MM + R() * 0.02), 0.25 + R() * 0.6]);
    }
    return { pores, spat };
  }, [r.d.porosity, r.d.spatter, r.width]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    if (prog.current < 1) prog.current = Math.min(1, prog.current + dt / 3.2);
    const p = prog.current;
    const cnt = Math.max(1, Math.floor(n * p));
    bead.count = cnt;
    const hw = (r.width / 2) * MM;
    const h = r.height * MM;
    const len = r.ripple * MM * (1.5 + Math.max(0, r.chevron) * 0.8);
    const c = new THREE.Color();
    for (let i = 0; i < cnt; i++) {
      const x = -L / 2 + (L * i) / n;
      const wob = Math.sin(i * 2.1) * 0.06 * hw * (1 + r.d.undercut + r.d.overlap);
      const wv = 1 + Math.sin(i * 0.7) * 0.04 + (r.d.overlap > 0.3 ? Math.sin(i * 1.3) * 0.12 * r.d.overlap : 0);
      setRipple(bead, i, x, -h * 0.25, wob, len, h, hw * wv, 0);
      const age = (p - i / n) * 3.2;
      heat.array[i] = done.current ? 0 : Math.max(0, 1 - age / 1.6);
      c.setRGB(0.74, 0.73, 0.71);
      bead.setColorAt(i, c);
    }
    bead.instanceMatrix.needsUpdate = true;
    bead.instanceColor.needsUpdate = true;
    heat.needsUpdate = true;

    const welding = p < 1;
    const tipX = -L / 2 + L * p;
    const f = welding ? 0.75 + Math.random() * 0.5 : 0;
    glow.current.position.set(tipX, 0.002, 0);
    glow.current.scale.setScalar(0.05 * (0.8 + f * 0.4) * (r.aR > 1.4 ? 1.3 : 1));
    glow.current.material.opacity = welding ? 0.95 : 0;
    light.current.position.set(tipX, 0.015, 0.005);
    light.current.intensity = 0.12 * f;
    if (welding) sparks.emit(glow.current.position, 2 + Math.round(r.d.spatter * 8), 0.45 + r.d.spatter * 0.4, 1);
    sparks.update(dt, 0.0002);
    if (!welding && !done.current) {
      done.current = true;
      heat.array.fill(0);
      onDone?.();
    }
  });

  const hw = (r.width / 2) * MM;
  const visibleLen = L;
  return (
    <group>
      <mesh position={[0, -0.005, 0]} receiveShadow>
        <boxGeometry args={[0.22, 0.01, 0.1]} />
        <meshStandardMaterial map={plateTex} color="#c9ced6" metalness={0.85} roughness={0.5} />
      </mesh>
      <primitive object={bead} />
      {r.d.undercut > 0.25 &&
        [-1, 1].map((s) => (
          <mesh key={s} position={[0, -0.0002, s * (hw + 0.0006)]}>
            <boxGeometry args={[visibleLen * 0.95, 0.0008, 0.0011 * (0.5 + r.d.undercut)]} />
            <meshStandardMaterial color="#141414" roughness={0.9} />
          </mesh>
        ))}
      {r.d.overlap > 0.25 &&
        [-1, 1].map((s) => (
          <mesh key={s} position={[0, 0.0003, s * (hw * 0.95)]} scale={[visibleLen * 0.47, 0.0009, 0.0018 * (0.5 + r.d.overlap)]}>
            <sphereGeometry args={[1, 24, 8]} />
            <meshStandardMaterial color="#b9b7b2" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
      {extras.pores.map(([x, z, s], i) => (
        <mesh key={`p${i}`} position={[x, r.height * MM * 0.72, z]} scale={[s * 0.0012, 0.0004, s * 0.0012]}>
          <sphereGeometry args={[1, 10, 6]} />
          <meshStandardMaterial color="#0d0d0d" roughness={1} />
        </mesh>
      ))}
      {extras.spat.map(([x, z, s], i) => (
        <mesh key={`s${i}`} position={[x, 0.0002, z]} scale={s * 0.0009}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#8d8a86" metalness={0.8} roughness={0.4} />
        </mesh>
      ))}
      <sprite ref={glow}>
        <spriteMaterial map={glowTexture()} color="#e8f6ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <pointLight ref={light} color="#d6ecff" distance={1} decay={2} />
      <primitive object={sparks.points} />
    </group>
  );
}
