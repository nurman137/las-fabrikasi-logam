// Klasifikasi kawat GMAW (AWS A5.18) & FCAW (AWS A5.20) serta gas pelindung (ISO 14175).
// Ringkasan untuk pengenalan — kode lengkap & parameter selalu dari kemasan / datasheet.

export const A518_COMP = {
  2: "Tripel deoksidasi (Al, Ti, Zr) — baik untuk pelat sedikit kotor & akar pipa.",
  3: "Deoksidator Mn & Si sedang — untuk baja bersih.",
  4: "Mn & Si sedikit lebih tinggi dari S-3.",
  6: "Mn & Si tinggi — paling populer, toleran terhadap mill scale & karat tipis, manik lebih basah (wetting).",
  7: "Mn lebih tinggi — manik lebih rata, kekuatan sedikit lebih tinggi.",
  G: "Komposisi kesepakatan pemasok & pembeli (general).",
};

/** ER70S-6, ER70S-6 H4, E70C-6M */
export function parseA518(raw) {
  const s = raw.toUpperCase().replace(/\s+/g, "");
  const m = s.match(/^(ER|E)(70|48)(S|C)-?(2|3|4|6|7|G)(M|C)?(H4|H8|H16)?$/);
  if (!m) return null;
  const [, pre, str, form, comp, gas, h] = m;
  const metric = str === "48";
  return {
    std: "AWS A5.18",
    code: `${pre}${str}${form}-${comp}${gas || ""}${h ? " " + h : ""}`,
    parts: [
      { k: "pre", cls: "c1", txt: pre, t: pre === "ER" ? "Electrode + Rod" : "Electrode", d: pre === "ER" ? "Dapat dipakai sebagai elektroda (GMAW) maupun batang pengisi (rod) untuk GTAW." : "Hanya sebagai elektroda (umumnya kawat metal-cored)." },
      { k: "str", cls: "c2", txt: str, t: `Kekuatan tarik min. ${metric ? "490 MPa" : "70 ksi (≈ 490 MPa)"}`, d: metric ? "Versi metrik AWS A5.18M (ER48S-6 = ER70S-6)." : "Logam las minimal sekuat ini." },
      { k: "form", cls: "c3", txt: form, t: form === "S" ? "Solid (kawat pejal)" : "Composite / metal-cored", d: form === "S" ? "Kawat pejal tanpa inti — proses GMAW murni." : "Kawat tubular berisi serbuk logam (bukan fluks pembentuk terak)." },
      { k: "comp", cls: "c4", txt: comp, t: "Kelompok komposisi kimia", d: A518_COMP[comp] },
      ...(gas ? [{ k: "gas", cls: "c5", txt: gas, t: gas === "C" ? "Diuji dengan gas 100% CO₂" : "Diuji dengan gas campuran Ar/CO₂ (75–80% Ar)", d: "Huruf gas dipakai pada kawat metal-cored." }] : []),
      ...(h ? [{ k: "h", cls: "c5", txt: h, t: `Hidrogen difusi maks. ${h.slice(1)} mL/100 g`, d: "Akhiran opsional untuk aplikasi peka retak hidrogen." }] : []),
    ],
    iso: comp === "6" ? "ISO 14341-A: G3Si1 (setara umum ER70S-6)" : comp === "3" ? "ISO 14341-A: G2Si (setara umum ER70S-3)" : "Lihat tabel padanan ISO 14341 di datasheet",
    polarity: "DCEP",
    gas: "Wajib gas pelindung eksternal (CO₂ atau campuran Ar/CO₂)",
  };
}

export const A520_USE = {
  1: { shield: "Gas (C / M)", pol: "DCEP", txt: "Fluks rutil, transfer seperti spray, multi-pass, semua posisi (bila digit posisi 1). Paling umum di galangan.", self: false },
  2: { shield: "Gas", pol: "DCEP", txt: "Hanya untuk las satu pass (single pass).", self: false },
  4: { shield: "Tanpa gas (self-shielded)", pol: "DCEP", txt: "Deposisi tinggi, posisi datar & horizontal, penetrasi dangkal.", self: true },
  5: { shield: "Gas", pol: "DCEP (beberapa DCEN)", txt: "Fluks basa (hidrogen rendah), ketangguhan tinggi, posisi datar/horizontal (versi -1 semua posisi).", self: false },
  6: { shield: "Tanpa gas", pol: "DCEP", txt: "Penetrasi dalam, terak mudah lepas, multi-pass datar/horizontal.", self: true },
  7: { shield: "Tanpa gas", pol: "DCEN", txt: "Deposisi tinggi, multi-pass.", self: true },
  8: { shield: "Tanpa gas", pol: "DCEN", txt: "Ketangguhan baik, semua posisi — banyak dipakai di struktur lapangan.", self: true },
  9: { shield: "Gas", pol: "DCEP", txt: "Mirip T-1 dengan persyaratan ketangguhan impak lebih tinggi.", self: false },
  11: { shield: "Tanpa gas", pol: "DCEN", txt: "Serbaguna untuk pelat tipis–sedang, satu atau beberapa pass, semua posisi. Populer untuk pekerjaan lapangan & bengkel kecil.", self: true },
  12: { shield: "Gas", pol: "DCEP", txt: "Mirip T-1 dengan kekerasan & kandungan Mn lebih terkendali.", self: false },
};

/** E71T-1C, E71T-1M-H8, E71T-11, E70T-4 */
export function parseA520(raw) {
  const s = raw.toUpperCase().replace(/\s+/g, "");
  const m = s.match(/^E(6|7)(0|1)T-?(1|2|4|5|6|7|8|9|11|12)(C|M)?(J)?(-?H4|-?H8|-?H16)?$/);
  if (!m) return null;
  const [, str, pos, use, gas, j, h] = m;
  const U = A520_USE[use];
  const parts = [
    { k: "e", cls: "c1", txt: "E", t: "Elektroda", d: "Kawat las yang mengalirkan arus." },
    { k: "str", cls: "c2", txt: str, t: `Kekuatan tarik min. ${str}0 ksi (≈ ${str === "7" ? 490 : 430} MPa)`, d: "Satu digit × 10 ksi (berbeda dengan SMAW yang dua digit)." },
    { k: "pos", cls: "c3", txt: pos, t: pos === "1" ? "Semua posisi" : "Datar & horizontal saja", d: "0 = datar & fillet horizontal; 1 = semua posisi." },
    { k: "t", cls: "c1", txt: "T", t: "Tubular (berinti fluks)", d: "Kawat berbentuk pipa berisi fluks." },
    { k: "use", cls: "c4", txt: use, t: `Kelompok penggunaan T-${use}`, d: `${U.shield} · ${U.pol}. ${U.txt}` },
  ];
  if (gas) parts.push({ k: "gas", cls: "c5", txt: gas, t: gas === "C" ? "Gas 100% CO₂ (ISO 14175 C1)" : "Gas campuran 75–80% Ar + CO₂ (ISO 14175 M21)", d: "Gas yang dipakai saat klasifikasi — gunakan gas yang sama." });
  if (j) parts.push({ k: "j", cls: "c5", txt: "J", t: "Ketangguhan impak pada suhu lebih rendah", d: "Persyaratan Charpy tambahan." });
  if (h) parts.push({ k: "h", cls: "c5", txt: h.replace("-", ""), t: `Hidrogen difusi maks. ${h.replace("-", "").slice(1)} mL/100 g`, d: "Akhiran opsional." });
  return {
    std: "AWS A5.20",
    code: `E${str}${pos}T-${use}${gas || ""}${j || ""}${h ? "-" + h.replace("-", "") : ""}`,
    parts,
    polarity: U.pol,
    gas: U.self ? "Tanpa gas eksternal (self-shielded / FCAW-S, ISO 4063: 114)" : `Dengan gas eksternal (FCAW-G, ISO 4063: 136)${gas ? "" : " — kode gas C/M biasanya dicantumkan"}`,
    self: U.self,
    iso: "Padanan internasional: ISO 17632 (mis. T 46 x x P M21 / T 42 x x R C1)",
  };
}

export const GASES = [
  { iso: "C1", mix: "100% CO₂", use: "GMAW (MAG) & FCAW-G. Murah, penetrasi dalam, spatter lebih banyak, tidak bisa spray.", lab: true },
  { iso: "M21", mix: "Ar + 15–25% CO₂ (mis. 80/20, 82/18)", use: "GMAW serbaguna: busur halus, spatter sedikit, bisa spray pada arus tinggi; FCAW-G (kode “M”).", lab: true },
  { iso: "M20", mix: "Ar + 5–15% CO₂", use: "Spray & pulsa pada baja karbon, manik halus.", lab: false },
  { iso: "I1", mix: "100% Argon", use: "GTAW & MIG aluminium. TIDAK untuk GMAW baja karbon (busur tidak stabil, manik buruk).", lab: true },
];

export const COMMON_WIRES = ["ER70S-6", "ER70S-3", "ER70S-2", "E70C-6M", "E71T-1C", "E71T-1M", "E71T-11", "E70T-4", "E71T-8"];
