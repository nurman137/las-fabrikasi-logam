import * as THREE from "three";

let _glow;
/** Tekstur radial untuk efek cahaya busur (dibuat di canvas, tanpa file gambar). */
export function glowTexture() {
  if (_glow) return _glow;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.15, "rgba(220,240,255,0.9)");
  grd.addColorStop(0.4, "rgba(140,200,255,0.35)");
  grd.addColorStop(1, "rgba(80,140,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  return _glow;
}

let _spark;
export function sparkTexture() {
  if (_spark) return _spark;
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, "rgba(255,255,230,1)");
  grd.addColorStop(0.3, "rgba(255,190,80,0.9)");
  grd.addColorStop(1, "rgba(255,90,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 32);
  _spark = new THREE.CanvasTexture(c);
  return _spark;
}

/** Warna logam berdasarkan suhu (0 = dingin, 1 = cair). */
const _c = new THREE.Color();
export function heatColor(t, out = _c) {
  if (t > 0.85) return out.setRGB(1, 0.95, 0.75);
  if (t > 0.6) return out.setRGB(1, 0.62 + (t - 0.6) * 1.2, 0.2 + (t - 0.6) * 1.8);
  if (t > 0.3) return out.setRGB(0.6 + (t - 0.3) * 1.3, 0.12 + (t - 0.3) * 1.6, 0.03);
  return out.setRGB(0.25 + t * 1.2, 0.05 + t * 0.2, 0.02);
}

/** Tekstur permukaan pelat baja (mill scale) prosedural. */
let _steel;
export function steelTexture() {
  if (_steel) return _steel;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#6a7079";
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2600; i++) {
    const v = 90 + Math.random() * 40;
    g.fillStyle = `rgba(${v},${v + 4},${v + 10},${0.08 + Math.random() * 0.12})`;
    g.fillRect(Math.random() * 512, Math.random() * 256, 1 + Math.random() * 30, 1 + Math.random() * 2);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(40,44,50,${Math.random() * 0.15})`;
    g.beginPath();
    g.ellipse(Math.random() * 512, Math.random() * 256, 10 + Math.random() * 50, 4 + Math.random() * 20, 0, 0, Math.PI * 2);
    g.fill();
  }
  _steel = new THREE.CanvasTexture(c);
  _steel.colorSpace = THREE.SRGBColorSpace;
  _steel.wrapS = _steel.wrapT = THREE.RepeatWrapping;
  return _steel;
}

/** Sistem partikel percikan sederhana (dipakai hero & simulator). */
export class Sparks {
  constructor(n = 220) {
    this.n = n;
    this.pos = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    this.col = new Float32Array(n * 3);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    this.mat = new THREE.PointsMaterial({
      size: 0.006,
      map: sparkTexture(),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(this.geo, this.mat);
    this.points.frustumCulled = false;
    this.i = 0;
    for (let k = 0; k < n; k++) this.pos[k * 3 + 1] = -99;
  }
  emit(origin, count, speed = 0.6, spread = 1) {
    for (let k = 0; k < count; k++) {
      const i = this.i++ % this.n;
      this.pos.set([origin.x, origin.y, origin.z], i * 3);
      const a = Math.random() * Math.PI * 2;
      const up = 0.3 + Math.random() * 0.9;
      const s = speed * (0.3 + Math.random());
      this.vel.set([Math.cos(a) * s * spread, up * s, Math.sin(a) * s * spread], i * 3);
      this.life[i] = 0.25 + Math.random() * 0.6;
    }
  }
  update(dt, floorY = -Infinity) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) {
        this.pos[i * 3 + 1] = -99;
        continue;
      }
      this.life[i] -= dt;
      this.vel[i * 3 + 1] -= 2.4 * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      if (this.pos[i * 3 + 1] < floorY) {
        this.pos[i * 3 + 1] = floorY;
        this.vel[i * 3 + 1] *= -0.3;
        this.vel[i * 3] *= 0.5;
        this.vel[i * 3 + 2] *= 0.5;
      }
      const t = Math.max(0, Math.min(1, this.life[i] / 0.6));
      this.col.set([1, 0.45 + 0.5 * t, 0.1 + 0.6 * t * t], i * 3);
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
  }
}
