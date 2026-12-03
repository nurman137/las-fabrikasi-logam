// Model kualitatif hubungan parameter SMAW -> bentuk manik & cacat.
// Bukan model fisika eksak: dibuat agar kecenderungannya sesuai praktik bengkel.

export const ELECTRODES = {
  "E6013-2.6": { label: "E6013 Ø2,6 mm", d: 2.6, lo: 60, hi: 90, lowH: false },
  "E7018-2.6": { label: "E7018 Ø2,6 mm", d: 2.6, lo: 70, hi: 100, lowH: true },
  "E7018-3.2": { label: "E7018 Ø3,2 mm", d: 3.2, lo: 90, hi: 140, lowH: true },
};

export const DEFAULTS = { el: "E6013-2.6", amp: 75, arc: 2.6, speed: 3, angle: 15 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * amp (A), arc (mm), speed (mm/s), angle (derajat drag; 0 = tegak lurus)
 */
export function simulate({ el, amp, arc, speed, angle }) {
  const E = ELECTRODES[el];
  const mid = (E.lo + E.hi) / 2;
  const half = (E.hi - E.lo) / 2;
  const iN = (amp - mid) / half; // -1..1 di dalam kisaran
  const aR = arc / E.d; // rasio panjang busur / diameter
  const vR = speed / 3.2; // 1 = kecepatan ideal ±3 mm/s
  const g = clamp(iN, -1.5, 1.5); // dipakai untuk geometri agar bentuk tetap wajar
  const heat = (1 + 0.45 * g) / Math.pow(vR, 0.85);

  const width = clamp(E.d * 2.6 * Math.pow(heat, 0.55) * (1 + 0.12 * (aR - 1)), E.d * 1.3, E.d * 5);
  const height = clamp(E.d * 0.85 * (1 - 0.28 * g) * Math.pow(1 / vR, 0.35) * (1 - 0.06 * (aR - 1)), 0.6, E.d * 1.5);
  const angPen = angle < 3 ? 0.85 : angle > 30 ? 1 - (angle - 30) / 40 : 1;
  const pen = clamp(E.d * 0.55 * (1 + 0.6 * g) * Math.pow(heat, 0.3) * (1 - 0.18 * (aR - 1)) * angPen, 0.2, 8);
  const ripple = clamp(1.6 * vR, 0.7, 4); // jarak riak (mm)
  const chevron = clamp((vR - 1) * 0.9, -0.4, 1.4); // riak runcing bila terlalu cepat

  const d = {
    undercut: clamp((iN - 0.55) * 2.2, 0, 1) + clamp((vR - 1.45) * 0.9, 0, 1) * 0.7 + clamp((aR - 1.6) * 0.8, 0, 1) * 0.5,
    overlap: clamp((-iN - 0.45) * 2, 0, 1) + clamp((0.62 - vR) * 2.4, 0, 1) * 0.8,
    porosity: clamp((aR - 1.5) * 1.3, 0, 1) * (E.lowH ? 1.3 : 1),
    spatter: clamp((iN - 0.45) * 1.6, 0, 1) + clamp((aR - 1.3) * 1.2, 0, 1),
    lof: clamp((-iN - 0.35) * 1.6, 0, 1) + clamp((vR - 1.5) * 0.8, 0, 1) * 0.6 + clamp((angle - 32) / 15, 0, 1) * 0.5,
    slag: clamp((3 - angle) / 3, 0, 1) * 0.8 + clamp((-iN - 0.6) * 1.5, 0, 1) * 0.5,
    stick: clamp((-iN - 0.85) * 4, 0, 1) + clamp((0.45 - aR) * 4, 0, 1),
    burn: clamp((iN - 0.9) * 4, 0, 1) * clamp((0.8 - vR) * 4 + 0.3, 0, 1),
    narrow: clamp((vR - 1.6) * 1.2, 0, 1),
  };
  for (const k in d) d[k] = clamp(d[k], 0, 1);

  const W = { undercut: 26, overlap: 22, porosity: 28, spatter: 12, lof: 28, slag: 20, stick: 30, burn: 35, narrow: 10 };
  let score = 100;
  for (const k in d) score -= d[k] * W[k];
  score = Math.round(clamp(score, 0, 100));

  return { E, iN, aR, vR, width, height, pen, ripple, chevron, d, score };
}

/** Diagnosis yang mudah dipahami + nomor ISO 6520-1 + saran perbaikan */
export function diagnose(r, p) {
  const out = [];
  const { d } = r;
  const add = (lvl, title, iso, fix) => out.push({ lvl, title, iso, fix });
  if (d.stick > 0.3) add("bad", "Elektroda lengket / busur sering mati", null, r.aR < 0.5 ? "Busur terlalu pendek — angkat sedikit elektroda (≈ diameter kawat inti)." : "Arus terlalu rendah — naikkan arus.");
  if (d.burn > 0.3) add("bad", "Risiko tembus (burn-through)", "510", "Arus terlalu tinggi dan jalan terlalu lambat untuk tebal pelat ini.");
  if (d.undercut > 0.25)
    add(d.undercut > 0.6 ? "bad" : "warn", "Undercut di kaki las", "5011", r.iN > 0.55 ? "Turunkan arus." : r.vR > 1.45 ? "Perlambat kecepatan jalan." : "Perpendek busur.");
  if (d.porosity > 0.25)
    add(d.porosity > 0.6 ? "bad" : "warn", "Porositas (pori gas)", "2011", `Busur terlalu panjang (${p.arc} mm). Jaga ≈ ${r.E.d} mm. ${r.E.lowH ? "E7018 sangat peka: busur harus pendek dan elektroda kering (oven)." : ""}`);
  if (d.spatter > 0.3) add("warn", "Spatter berlebihan", "602", r.iN > 0.45 ? "Arus terlalu tinggi — turunkan." : "Busur terlalu panjang — perpendek.");
  if (d.overlap > 0.25)
    add(d.overlap > 0.6 ? "bad" : "warn", "Overlap / manik terlalu cembung", "506", r.iN < -0.45 ? "Arus terlalu rendah — naikkan." : "Jalan terlalu lambat — percepat.");
  if (d.lof > 0.25) add(d.lof > 0.6 ? "bad" : "warn", "Kurang fusi / penetrasi dangkal", "401 / 402", r.iN < -0.35 ? "Naikkan arus." : r.vR > 1.5 ? "Perlambat jalan." : "Kurangi sudut elektroda (10–20°).");
  if (d.slag > 0.25) add("warn", "Risiko inklusi terak", "301", p.angle < 3 ? "Elektroda terlalu tegak/didorong — beri sudut tarik (drag) 10–20° agar terak tertinggal di belakang." : "Naikkan arus agar terak sempat mengapung.");
  if (d.narrow > 0.3) add("warn", "Manik sempit & riak runcing (bentuk V)", null, "Tanda jalan terlalu cepat — perlambat.");
  if (!out.length) add("good", "Manik las bagus!", null, "Lebar rata, riak halus, dan penetrasi cukup. Pertahankan parameter ini.");
  return out;
}
