// Model data simbol las + penerjemah ke kalimat Bahasa Indonesia.
// Ringkasan aturan AWS A2.4 & ISO 2553 (sistem A) untuk pengenalan.

export const TYPES = {
  fillet: { name: "Fillet (las sudut)", short: "las sudut (fillet)", groove: false },
  square: { name: "Square groove (alur persegi / I)", short: "las tumpul alur persegi (I)", groove: true },
  v: { name: "V-groove (alur V)", short: "las tumpul alur V", groove: true },
  bevel: { name: "Bevel groove (alur tirus satu sisi)", short: "las tumpul alur bevel", groove: true },
  u: { name: "U-groove (alur U)", short: "las tumpul alur U", groove: true },
  j: { name: "J-groove (alur J)", short: "las tumpul alur J", groove: true },
};

export const SIDES = {
  arrow: "sisi panah",
  other: "sisi lain",
  both: "kedua sisi",
};

export const PROCESS = {
  SMAW: { iso: "111", name: "SMAW" },
  FCAW: { iso: "136", name: "FCAW (dengan gas)" },
  GMAW: { iso: "135", name: "GMAW / MAG" },
  GTAW: { iso: "141", name: "GTAW / TIG" },
};

export const DEFAULT_SPEC = {
  std: "AWS",
  type: "fillet",
  side: "arrow",
  size: 6,
  isoPrefix: "z", // a = tebal leher, z = panjang kaki
  angle: 60,
  root: 2,
  inter: false,
  len: 50,
  pitch: 150,
  allAround: false,
  field: false,
  tail: "SMAW",
};

export const PLATE_LEN = 300; // mm, panjang benda uji di model 3D

/** jumlah segmen las terputus pada panjang PLATE_LEN */
export function segCount(s) {
  if (s.n) return s.n;
  return Math.max(1, Math.floor((PLATE_LEN - 20 - s.len) / s.pitch) + 1);
}

export function sizeText(s) {
  if (s.type !== "fillet") return s.std === "AWS" ? "" : "";
  return s.std === "AWS" ? `${s.size}` : `${s.isoPrefix}${s.size}`;
}

export function lengthText(s) {
  if (!s.inter) return "";
  if (s.std === "AWS") return `${s.len}-${s.pitch}`;
  return `${segCount(s)}×${s.len} (${s.pitch - s.len})`;
}

/** Terjemahan lengkap simbol ke kalimat */
export function describe(s) {
  const T = TYPES[s.type];
  const parts = [];
  let side = s.side === "both" ? "di kedua sisi sambungan" : s.side === "arrow" ? "di sisi panah" : "di sisi lain (seberang panah)";
  if (s.type === "v" && s.side === "both") parts.push("Las tumpul alur X (V ganda), dilas dari kedua sisi");
  else if ((s.type === "bevel") && s.side === "both") parts.push("Las tumpul alur K (bevel ganda), dilas dari kedua sisi");
  else parts.push(`${cap(T.short)} ${side}`);

  if (s.type === "fillet") {
    if (s.std === "AWS") parts.push(`ukuran kaki ${s.size} mm`);
    else parts.push(s.isoPrefix === "a" ? `tebal leher a = ${s.size} mm` : `panjang kaki z = ${s.size} mm`);
  } else if (s.type !== "square") {
    parts.push(`sudut alur ${s.angle}°`);
  }
  if (T.groove) parts.push(`celah akar ${s.root} mm`);
  if (s.inter) {
    if (s.std === "AWS") parts.push(`terputus: tiap segmen ${s.len} mm dengan jarak antarpusat (pitch) ${s.pitch} mm`);
    else parts.push(`terputus: ${segCount(s)} segmen × ${s.len} mm dengan jarak antarsegmen ${s.pitch - s.len} mm`);
    if (s.side === "both") parts.push("segmen kedua sisi sejajar (chain)");
  } else parts.push("menerus sepanjang sambungan");
  if (s.allAround) parts.push("dilas keliling (all around)");
  if (s.field) parts.push("dikerjakan di lapangan/saat erection (field weld)");
  if (s.tail) parts.push(`proses ${PROCESS[s.tail].name}${s.std === "ISO" ? ` (ISO 4063: ${PROCESS[s.tail].iso})` : ""}`);
  return parts.join(", ") + ".";
}

/** Kalimat pendek untuk pilihan jawaban latihan */
export function describeShort(s) {
  const bits = [];
  if (s.type === "v" && s.side === "both") bits.push("Alur X, kedua sisi");
  else bits.push(`${cap(TYPES[s.type].short)}, ${SIDES[s.side]}`);
  if (s.type === "fillet") bits.push(s.std === "ISO" && s.isoPrefix === "a" ? `leher ${s.size} mm` : `kaki ${s.size} mm`);
  if (s.inter) bits.push(s.std === "AWS" ? `terputus ${s.len} mm, pitch ${s.pitch} mm` : `terputus ${segCount(s)}×${s.len} mm, jarak ${s.pitch - s.len} mm`);
  if (s.allAround) bits.push("keliling");
  if (s.field) bits.push("las lapangan");
  return bits.join(" · ");
}

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ------------------------------------------------------------------ latihan acak
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function randomSpec() {
  const type = pick(["fillet", "fillet", "fillet", "v", "bevel", "square", "u"]);
  const side = pick(["arrow", "other", "both"]);
  const inter = type === "fillet" && Math.random() < 0.4;
  const len = pick([50, 75, 100]);
  return {
    ...DEFAULT_SPEC,
    std: pick(["AWS", "ISO"]),
    type,
    side,
    size: pick([4, 5, 6, 8, 10]),
    isoPrefix: pick(["a", "z"]),
    angle: type === "bevel" ? 45 : 60,
    inter,
    len,
    pitch: len + pick([50, 100, 150]),
    allAround: type === "fillet" && !inter && Math.random() < 0.2,
    field: Math.random() < 0.25,
  };
}

/** 4 pilihan: 1 benar + 3 pengecoh yang mengubah satu atribut */
export function makeQuestion() {
  const s = randomSpec();
  const right = describeShort(s);
  const muts = [
    (x) => ({ ...x, side: x.side === "arrow" ? "other" : x.side === "other" ? "arrow" : "arrow" }),
    (x) => ({ ...x, side: x.side === "both" ? "other" : "both" }),
    (x) => ({ ...x, type: x.type === "fillet" ? "v" : "fillet" }),
    (x) => ({ ...x, size: x.size + 2 }),
    (x) => ({ ...x, field: !x.field }),
    (x) => (x.inter ? { ...x, pitch: x.pitch + 50 } : { ...x, allAround: !x.allAround }),
  ];
  const opts = new Set([right]);
  let guard = 0;
  while (opts.size < 4 && guard++ < 50) opts.add(describeShort(pick(muts)(s)));
  const list = [...opts].sort(() => Math.random() - 0.5);
  return { spec: s, opts: list, a: list.indexOf(right) };
}
