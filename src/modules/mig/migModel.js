// Model kualitatif GMAW / FCAW (mesin CV). Bukan perhitungan eksak — menunjukkan kecenderungan.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const WIRES = {
  "gmaw-m21": { label: "GMAW · ER70S-6 Ø1,2 · Ar/CO₂ (M21)", proc: "gmaw", d: 1.2, gas: "M21", slag: false },
  "gmaw-c1": { label: "GMAW · ER70S-6 Ø1,2 · CO₂ (C1)", proc: "gmaw", d: 1.2, gas: "C1", slag: false },
  "fcaw-g": { label: "FCAW-G · E71T-1C Ø1,2 · CO₂", proc: "fcaw", d: 1.2, gas: "C1", slag: true },
  "fcaw-s": { label: "FCAW-S · E71T-11 Ø0,9 · tanpa gas", proc: "fcaw", d: 0.9, gas: null, slag: true },
};

export const DEF = {
  gmaw: { w: "gmaw-m21", wfs: 5, volt: 20.5, ctwd: 13, angle: 10, flow: 15, speed: 5 },
  fcaw: { w: "fcaw-g", wfs: 7, volt: 25, ctwd: 18, angle: -15, flow: 16, speed: 5 },
};

/** tegangan ideal untuk WFS tertentu (garis sinergik sederhana) */
export function vOpt(w, wfs) {
  const W = WIRES[w];
  if (W.proc === "gmaw") return 14 + 1.3 * wfs;
  if (W.gas) return 18 + 1.0 * wfs; // FCAW-G
  return 13 + 1.0 * wfs; // FCAW-S Ø0,9
}

export function ctwdOpt(w) {
  const W = WIRES[w];
  return W.proc === "gmaw" ? 13 : W.gas ? 18 : 20;
}

export function simulateMig(p) {
  const W = WIRES[p.w];
  const ideal = ctwdOpt(p.w);
  let I = (W.d >= 1.2 ? 22 * p.wfs + 40 : 14 * p.wfs + 30) * (1 - (p.ctwd - ideal) * 0.012);
  I = Math.round(clamp(I, 40, 420));
  const dV = p.volt - vOpt(p.w, p.wfs);
  let mode = "fcaw";
  if (W.proc === "gmaw") {
    if (p.volt < 21.5) mode = "short";
    else if (W.gas === "C1") mode = "globular";
    else if (I >= 230 && p.volt >= 24) mode = "spray";
    else mode = "globular";
  }
  const heatIn = (p.volt * I) / (1000 * p.speed); // kJ/mm
  const vR = p.speed / 5;
  const dep = p.wfs / p.speed;
  const width = clamp(5.6 * Math.sqrt(heatIn * 1.6) * (1 + 0.04 * dV), 3.5, 18);
  const height = clamp(((dep * W.d * W.d * 10) / width) * (1 - 0.03 * dV), 0.8, 6);
  const dragF = p.angle < 0 ? 1 + Math.min(20, -p.angle) * 0.012 : 1 - Math.min(25, p.angle) * 0.008;
  const pen = clamp(I / 75 * dragF * (mode === "spray" ? 1.35 : mode === "short" ? 0.75 : 1) * (W.gas === "C1" ? 1.12 : 1) / Math.pow(vR, 0.3), 0.5, 9);

  const d = {
    stick: clamp((-dV - 2.5) / 2.5, 0, 1),
    undercut: clamp((dV - 2.5) / 3, 0, 1) + clamp((vR - 1.6) * 0.9, 0, 1) * 0.7,
    porosity: 0,
    spatter: clamp((-dV - 1.5) / 3, 0, 1) * 0.8 + clamp((dV - 3) / 4, 0, 1) * 0.6 + (mode === "globular" ? 0.45 : 0),
    overlap: clamp((0.6 - vR) * 2.5, 0, 1) + clamp((-dV - 2) / 4, 0, 1) * 0.4,
    lof: (mode === "short" && heatIn < 0.35 ? clamp((0.35 - heatIn) * 4, 0, 1) : 0) + clamp((vR - 1.7) * 0.8, 0, 1) * 0.5,
    slag: W.slag && p.angle > 3 ? clamp(p.angle / 15, 0, 1) : 0,
    burn: clamp((ideal - 4 - p.ctwd) / 3, 0, 1),
    narrow: clamp((vR - 1.6) * 1.2, 0, 1) + clamp((-p.angle - 25) / 10, 0, 1),
  };
  const pores = [];
  if (W.gas) {
    if (p.flow < 9) pores.push(["Debit gas terlalu kecil", clamp((9 - p.flow) / 5, 0, 1)]);
    if (p.flow > 24) pores.push(["Debit gas terlalu besar (turbulen, udara tersedot)", clamp((p.flow - 24) / 5, 0, 1)]);
    if (p.ctwd > ideal + 8) pores.push(["Stickout/CTWD terlalu panjang — gas tidak melindungi", clamp((p.ctwd - ideal - 8) / 6, 0, 1)]);
  } else if (p.ctwd < ideal - 6) {
    pores.push(["Stickout terlalu pendek untuk kawat self-shielded", clamp((ideal - 6 - p.ctwd) / 5, 0, 1)]);
  }
  if (dV > 4.5) pores.push(["Busur terlalu panjang (tegangan tinggi)", clamp((dV - 4.5) / 3, 0, 1)]);
  d.porosity = clamp(pores.reduce((a, [, v]) => a + v, 0), 0, 1);
  for (const k in d) d[k] = clamp(d[k], 0, 1);
  const Wt = { stick: 28, undercut: 24, porosity: 30, spatter: 10, overlap: 22, lof: 28, slag: 22, burn: 20, narrow: 10 };
  let score = 100;
  for (const k in d) score -= d[k] * Wt[k];
  score = Math.round(clamp(score, 0, 100));
  return {
    W, I, dV, mode, heatIn, width, height, pen, d, pores, score,
    ripple: clamp(1.2 * vR, 0.6, 3), chevron: clamp((vR - 1) * 0.9, -0.4, 1.4), aR: 1 + clamp(dV / 6, 0, 0.6),
  };
}

export function diagnoseMig(r, p) {
  const out = [];
  const add = (lvl, title, iso, fix) => out.push({ lvl, title, iso, fix });
  const { d } = r;
  if (d.stick > 0.3) add("bad", "Kawat menumbuk (stubbing), busur tersendat", null, "Tegangan terlalu rendah untuk WFS ini — naikkan tegangan atau turunkan WFS.");
  if (d.burn > 0.3) add("warn", "Stickout terlalu pendek: risiko burnback & spatter menempel di nozzle", null, `Jaga CTWD ± ${ctwdOpt(p.w)} mm.`);
  if (d.porosity > 0.25) add(d.porosity > 0.6 ? "bad" : "warn", "Porositas", "2011", r.pores.map(([t]) => t).join("; ") + ".");
  if (d.undercut > 0.25) add(d.undercut > 0.6 ? "bad" : "warn", "Undercut", "5011", r.dV > 2.5 ? "Tegangan terlalu tinggi — turunkan." : "Jalan terlalu cepat — perlambat.");
  if (d.overlap > 0.25) add(d.overlap > 0.6 ? "bad" : "warn", "Manik cembung / overlap", "506", "Jalan terlalu lambat atau tegangan terlalu rendah.");
  if (d.lof > 0.25) add(d.lof > 0.6 ? "bad" : "warn", "Risiko kurang fusi (cold lap)", "401", r.mode === "short" ? "Masukan panas short circuit terlalu rendah — naikkan WFS & tegangan atau perlambat jalan." : "Perlambat jalan.");
  if (d.slag > 0.25) add("bad", "Risiko inklusi terak — FCAW harus DITARIK (drag)", "301", "“If there's slag, you drag”: pakai sudut tarik 10–20°, jangan didorong.");
  if (d.spatter > 0.35) add("warn", "Spatter berlebihan", "602", r.mode === "globular" ? "Mode globular menghasilkan spatter. Dengan Ar/CO₂, naikkan ke short circuit atau spray yang stabil." : "Atur ulang keseimbangan tegangan & WFS.");
  if (d.narrow > 0.3) add("warn", "Manik sempit & tinggi", null, "Jalan terlalu cepat atau sudut tarik terlalu besar.");
  if (!out.length) add("good", "Manik las bagus!", null, "Tegangan seimbang dengan WFS, CTWD & gas tepat.");
  return out;
}
