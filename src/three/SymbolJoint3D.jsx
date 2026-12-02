import { useMemo } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { PLATE_LEN, segCount } from "../modules/simbol/spec.js";

const MM = 0.001;
const L = PLATE_LEN;

/** Prisma dari profil 2D [z, y] (mm) diekstrusi sepanjang X dari x0 ke x1 (mm). */
function prism(pts, x0, x1) {
  const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z * MM, y * MM)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: (x1 - x0) * MM, bevelEnabled: false, curveSegments: 6 });
  g.rotateY(Math.PI / 2);
  g.translate(x0 * MM, 0, 0);
  g.computeVertexNormals();
  return g;
}

const arc = (z0, z1, y, h, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [z0 + (z1 - z0) * t, y + h * Math.sin(Math.PI * t)];
  });

function filletPts(side, leg) {
  // sudut di (z = ±5, y = 0); tebal badan 10 mm
  const s = side === "arrow" ? 1 : -1;
  const z0 = 5 * s;
  const pts = [[z0, 0]];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const b = 0.12 * leg * Math.sin(Math.PI * t) * 0.707;
    pts.push([z0 + s * (leg * (1 - t) + b), leg * t + b]);
  }
  return s > 0 ? pts : pts.reverse();
}

/** profil tepi pelat kanan z(y) untuk sambungan alur */
function edgeFn(spec, prepared) {
  const t = 12;
  const g = spec.root / 2;
  const rf = 2;
  const top = spec.side === "arrow" || spec.side === "both";
  const bot = spec.side === "other" || spec.side === "both";
  const half = spec.type === "v" || spec.type === "u" ? spec.angle / 2 : spec.angle;
  const r = 5;
  const f = (d) => {
    if (d <= 0) return 0;
    if (spec.type === "u" || spec.type === "j") {
      if (d < r) return Math.sqrt(Math.max(0, r * r - (r - d) * (r - d)));
      return r + (d - r) * Math.tan((10 * Math.PI) / 180);
    }
    return d * Math.tan((half * Math.PI) / 180);
  };
  const yT = spec.side === "both" ? (t + rf) / 2 : rf;
  const yB = spec.side === "both" ? (t - rf) / 2 : t - rf;
  return (y) => {
    if (spec.type === "square" || !prepared) return g;
    let z = g;
    if (top) z += f(y - yT);
    if (bot) z += f(yB - y);
    return z;
  };
}

function grooveGeoms(spec) {
  const t = 12;
  const W = 110;
  const N = 24;
  const ys = Array.from({ length: N + 1 }, (_, i) => (t * i) / N);
  const symmetric = spec.type === "v" || spec.type === "u" || spec.type === "square";
  const zR = edgeFn(spec, true);
  const zL = edgeFn(spec, symmetric);
  const right = [...ys.map((y) => [zR(y), y]), [W, t], [W, 0]];
  const left = [...ys.map((y) => [-zL(y), y]).reverse(), [-W, 0], [-W, t]].reverse();
  const top = spec.side !== "other" || spec.type === "square" ? spec.side !== "other" : false;
  const bot = spec.side !== "arrow";
  const weld = [];
  ys.forEach((y) => weld.push([zR(y) + 0.01, y]));
  const wt = Math.max(zR(t), zL(t));
  if (top) arc(zR(t) + 2, -zL(t) - 2, t, 2.4).forEach((p) => weld.push(p));
  else weld.push([-zL(t), t]);
  [...ys].reverse().forEach((y) => weld.push([-zL(y) - 0.01, y]));
  if (bot) arc(-zL(0) - 2, zR(0) + 2, 0, -2.4).forEach((p) => weld.push(p));
  else arc(-zL(0) - 1, zR(0) + 1, 0, -1.2).forEach((p) => weld.push(p));
  return { right, left, weld, wt };
}

const steel = new THREE.MeshStandardMaterial({ color: "#8a929c", metalness: 0.8, roughness: 0.45 });
const weldMat = new THREE.MeshStandardMaterial({ color: "#ffb057", metalness: 0.5, roughness: 0.35, emissive: "#ff7a18", emissiveIntensity: 0.35 });
const arrowMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });

function Arrow({ tip, from }) {
  const a = new THREE.Vector3(...tip);
  const b = new THREE.Vector3(...from);
  const dir = a.clone().sub(b);
  const len = dir.length();
  const mid = b.clone().add(dir.clone().multiplyScalar(0.5));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const head = a.clone().sub(dir.clone().normalize().multiplyScalar(0.009));
  return (
    <group>
      <mesh position={mid} quaternion={q} material={arrowMat}>
        <cylinderGeometry args={[0.0018, 0.0018, len - 0.016, 8]} />
      </mesh>
      <mesh position={head} quaternion={q} material={arrowMat}>
        <coneGeometry args={[0.006, 0.018, 16]} />
      </mesh>
    </group>
  );
}

export default function SymbolJoint3D({ spec }) {
  const fillet = spec.type === "fillet";
  const geoms = useMemo(() => {
    const out = [];
    if (fillet) {
      out.push({ g: new THREE.BoxGeometry(L * MM, 10 * MM, 160 * MM).translate(0, -5 * MM, 0), m: steel });
      out.push({ g: new THREE.BoxGeometry(L * MM, 100 * MM, 10 * MM).translate(0, 50 * MM, 0), m: steel });
      const sides = spec.side === "both" ? ["arrow", "other"] : [spec.side];
      const segs = [];
      if (spec.inter) {
        const n = segCount(spec);
        for (let i = 0; i < n; i++) {
          const x0 = -L / 2 + 10 + i * spec.pitch;
          segs.push([x0, Math.min(x0 + spec.len, L / 2)]);
        }
      } else segs.push([-L / 2, L / 2]);
      for (const sd of sides) for (const [a, b] of segs) out.push({ g: prism(filletPts(sd, spec.size), a, b), m: weldMat });
    } else {
      const { right, left, weld } = grooveGeoms(spec);
      out.push({ g: prism(right, -L / 2, L / 2), m: steel });
      out.push({ g: prism(left, -L / 2, L / 2), m: steel });
      out.push({ g: prism(weld, -L / 2 + 0.5, L / 2 - 0.5), m: weldMat });
    }
    return out;
  }, [spec.type, spec.side, spec.size, spec.inter, spec.len, spec.pitch, spec.angle, spec.root]);

  // panah menunjuk ke sambungan di sisi panah
  const tip = fillet ? [-0.05, 0.004, 0.009] : [-0.05, 0.0145, 0.0];
  const from = fillet ? [-0.12, 0.08, 0.1] : [-0.12, 0.09, 0.08];
  return (
    <group position={[0, fillet ? 0 : -0.006, 0]}>
      {geoms.map((o, i) => (
        <mesh key={i} geometry={o.g} material={o.m} castShadow receiveShadow />
      ))}
      <Arrow tip={tip} from={from} />
      <Html position={fillet ? [0.11, 0.03, 0.06] : [0.11, 0.035, 0.03]} center>
        <span className="lbl3d" style={{ borderColor: "#38bdf8" }}>Sisi panah</span>
      </Html>
      <Html position={fillet ? [0.11, 0.03, -0.06] : [0.11, -0.02, 0.03]} center>
        <span className="lbl3d">Sisi lain</span>
      </Html>
    </group>
  );
}
