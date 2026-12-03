// Data klasifikasi elektroda baja karbon SMAW menurut AWS A5.1/A5.1M.
// Padanan A5.1M / ISO 2560-B ditulis dalam MPa (mis. E7018 = E4918).

export const STRENGTH = {
  60: { ksi: 60, mpa: 430, iso: "43" },
  70: { ksi: 70, mpa: 490, iso: "49" },
};

export const POSITION = {
  1: { label: "Semua posisi", detail: "Datar (F), horizontal (H), vertikal (V), atas kepala (OH)", icon: "↻" },
  2: { label: "Datar & fillet horizontal", detail: "Hanya posisi datar (1G/1F) dan fillet horizontal (2F)", icon: "⟶" },
  4: { label: "Datar, horizontal, atas kepala, vertikal turun", detail: "Khusus vertikal turun (mis. E7048)", icon: "↓" },
};

// dua digit terakhir: jenis salutan & arus
export const COATING = {
  10: { coat: "Selulosa tinggi – natrium", current: ["DCEP"], note: "Busur keras, penetrasi dalam; populer untuk akar pipa." },
  11: { coat: "Selulosa tinggi – kalium", current: ["AC", "DCEP"], note: "Mirip E6010 tetapi bisa dipakai dengan mesin AC." },
  12: { coat: "Titania tinggi – natrium", current: ["AC", "DCEN"], note: "Busur lunak, penetrasi sedang, mudah celah lebar." },
  13: { coat: "Titania tinggi – kalium", current: ["AC", "DCEP", "DCEN"], note: "Busur halus & stabil, terak mudah lepas, manik rapi. Favorit untuk latihan & pelat tipis." },
  14: { coat: "Titania + serbuk besi", current: ["AC", "DCEP", "DCEN"], note: "Deposisi lebih cepat dari E6013." },
  15: { coat: "Hidrogen rendah – natrium", current: ["DCEP"], note: "Hidrogen rendah; harus disimpan kering." },
  16: { coat: "Hidrogen rendah – kalium", current: ["AC", "DCEP"], note: "Hidrogen rendah; bisa AC. Untuk baja struktur & kapal." },
  18: { coat: "Hidrogen rendah – kalium + serbuk besi", current: ["AC", "DCEP"], note: "Paling banyak dipakai untuk struktur, kapal & bejana tekan. Logam las ulet; wajib disimpan di oven." },
  19: { coat: "Oksida besi titania – kalium", current: ["AC", "DCEP", "DCEN"], note: "Serbaguna, penetrasi sedang." },
  20: { coat: "Oksida besi tinggi", current: ["AC", "DCEN"], note: "Fillet horizontal & datar; deposisi tinggi." },
  24: { coat: "Titania + serbuk besi (tinggi)", current: ["AC", "DCEP", "DCEN"], note: "Deposisi sangat tinggi untuk fillet datar/horizontal." },
  27: { coat: "Oksida besi + serbuk besi", current: ["AC", "DCEN"], note: "Deposisi tinggi, fillet datar/horizontal." },
  28: { coat: "Hidrogen rendah – kalium + serbuk besi (tinggi)", current: ["AC", "DCEP"], note: "Versi deposisi tinggi E7018 untuk posisi datar/horizontal." },
  48: { coat: "Hidrogen rendah – kalium + serbuk besi", current: ["AC", "DCEP"], note: "Hidrogen rendah yang bisa vertikal turun." },
};

export const SUFFIX = {
  "-1": "Ketangguhan impak (Charpy) lebih baik pada suhu rendah.",
  H4: "Hidrogen difusi maks. 4 mL/100 g logam las.",
  H8: "Hidrogen difusi maks. 8 mL/100 g logam las.",
  H16: "Hidrogen difusi maks. 16 mL/100 g logam las.",
  R: "Salutan tahan lembap (moisture resistant).",
  M: "Klasifikasi khusus dengan persyaratan lebih ketat (militer).",
};

// Elektroda yang lazim (& tersedia di bengkel sesuai RPS)
export const COMMON = [
  { code: "E6010", use: "Akar pipa, penetrasi dalam", lab: false },
  { code: "E6011", use: "Akar/reparasi, bisa mesin AC", lab: false },
  { code: "E6013", use: "Latihan, pelat tipis, konstruksi ringan", lab: true },
  { code: "E7014", use: "Konstruksi umum, deposisi cepat", lab: false },
  { code: "E7016", use: "Struktur & kapal (hidrogen rendah, AC)", lab: true },
  { code: "E7018", use: "Struktur, kapal, bejana tekan", lab: true },
  { code: "E7024", use: "Fillet datar cepat", lab: false },
];

// Kisaran arus UMUM (A) — selalu ikuti datasheet pabrik elektroda.
export const AMPS = {
  E6013: { "2.0": [45, 70], "2.6": [60, 90], "3.2": [90, 130], "4.0": [120, 170] },
  E7016: { "2.6": [60, 90], "3.2": [90, 130], "4.0": [120, 170] },
  E7018: { "2.6": [70, 100], "3.2": [90, 140], "4.0": [130, 180] },
};

// Kombinasi yang memang ada di AWS A5.1 (baja karbon)
const VALID = { 60: [10, 11, 12, 13, 18, 19, 20, 27], 70: [14, 15, 16, 18, 24, 27, 28, 48] };

/** Urai kode AWS A5.1 seperti "E7018-1 H4R". Mengembalikan null bila tidak valid. */
export function parseElectrode(raw) {
  const s = raw.toUpperCase().replace(/\s+/g, "");
  const m = s.match(/^E(60|70)(1|2|4)(\d)(-1)?(M)?(H4|H8|H16)?(R)?$/);
  if (!m) return null;
  const [, str, pos, last, minus1, mil, h, r] = m;
  const key = Number(pos + last);
  if (!VALID[str]?.includes(key)) return null;
  const coating = COATING[key];
  if (!coating || !STRENGTH[str] || !POSITION[pos]) return null;
  const suffix = [minus1, mil, h, r].filter(Boolean);
  return {
    code: `E${str}${pos}${last}`,
    full: `E${str}${pos}${last}${minus1 || ""}${mil || ""}${h ? " " + h : ""}${r || ""}`,
    strength: STRENGTH[str],
    position: { key: pos, ...POSITION[pos] },
    coating: { key: `${pos}${last}`, ...coating },
    suffix: suffix.map((k) => ({ key: k, text: SUFFIX[k] })),
    iso: `E${STRENGTH[str].iso}${pos}${last}`,
  };
}
