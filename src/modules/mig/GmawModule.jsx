import { useState } from "react";
import { Link } from "react-router-dom";
import { Callout, StdCard } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import Checklist from "../../components/Checklist.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import { QUIZ_GMAW } from "../../data/quiz-mig.js";
import { GunExplode, MigSetupViewer } from "./MigViewers.jsx";
import TransferModes from "./TransferModes.jsx";
import WireDecoder from "./WireDecoder.jsx";
import MigSim from "./MigSim.jsx";

const TOC = [
  ["kenalan", "Kenalan dengan GMAW"],
  ["peralatan", "Peralatan & aliran kawat"],
  ["torch", "Bedah torch MIG"],
  ["kawat", "Kawat & gas"],
  ["transfer", "Mode transfer logam"],
  ["simulator", "Simulator GMAW"],
  ["masalah", "Troubleshooting"],
  ["praktik", "Siap praktik (TK 4)"],
  ["kuis", "Uji cepat"],
];

const TROUBLE = [
  ["Porositas", ["Debit gas salah / tabung habis", "Angin atau kipas di area las", "Nozzle tersumbat spatter", "CTWD terlalu panjang", "Pelat berkarat/berminyak", "Selang/sambungan gas bocor"]],
  ["Kawat kusut di roll (birdnesting)", ["Tekanan drive roll terlalu besar", "Liner kotor, terlipat, atau salah ukuran", "Contact tip salah ukuran/tersumbat", "Kabel torch ditekuk tajam"]],
  ["Burnback (kawat menempel di tip)", ["CTWD terlalu pendek", "Tegangan terlalu tinggi untuk WFS", "Kawat tersendat sesaat", "Tip aus"]],
  ["Busur tidak stabil / tersendat", ["Tip aus (lubang lonjong)", "Tekanan roll terlalu kecil → kawat slip", "Rem spool terlalu kencang", "Klem massa longgar/kotor"]],
  ["Spatter banyak", ["Tegangan terlalu rendah/tinggi untuk WFS", "Mode globular (CO₂ arus tinggi)", "Polaritas salah (harus DCEP)", "CTWD terlalu panjang"]],
  ["Penetrasi kurang / cold lap", ["Masukan panas short circuit terlalu kecil di pelat tebal", "Jalan terlalu cepat", "Sudut dorong berlebihan", "Busur di atas kawah (bukan di tepi depan kawah)"]],
];

function Trouble() {
  const [o, setO] = useState(0);
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.3fr)" }}>
      <div className="chips" style={{ flexDirection: "column", alignItems: "stretch" }}>
        {TROUBLE.map(([t], i) => (
          <button key={t} className={`chip ${o === i ? "on" : ""}`} style={{ textAlign: "left", borderRadius: 12 }} onClick={() => setO(i)}>{t}</button>
        ))}
      </div>
      <div className="card flat info-panel">
        <h3>{TROUBLE[o][0]}: periksa…</h3>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {TROUBLE[o][1].map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>
    </div>
  );
}

export default function GmawModule() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid2" style={{ alignItems: "center", padding: "26px 0" }}>
          <div>
            <Link to="/modul" className="small">← Peta modul</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
              <span className="pill molten">Minggu 14–15</span>
              <span className="pill">CPMK 8 · Tes Kompetensi 4</span>
              <span className="pill std">ISO 4063 · 135 (MAG)</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
              Gas Metal <span style={{ color: "var(--arc)" }}>Arc</span> Welding
            </h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              Las MIG/MAG: kawat diumpankan terus-menerus dari spool, dilindungi gas. Cepat, bersih tanpa terak, dan
              paling banyak dipakai di fabrikasi blok kapal. Pelajari mesinnya, mode transfer logam, dan cara menyetel
              tegangan &amp; kecepatan kawat.
            </p>
            <div className="small muted">⏱ ±70 menit · 9 bagian · 12 soal kuis</div>
          </div>
          <div className="card flat" style={{ padding: 10 }}>
            <TransferModes compactMode="spray" />
          </div>
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="gmaw" toc={TOC} quizLen={QUIZ_GMAW.length} />
        <div>
          <Section mod="gmaw" id="kenalan" num="1" title="Kenalan dengan GMAW" lead="MIG atau MAG? Dan apa bedanya dengan SMAW?" steps={["Lihat", "Kode & Standar"]}>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th></th><th>SMAW (111)</th><th>GMAW (135/131)</th></tr></thead>
                <tbody>
                  <tr><td>Logam pengisi</td><td>Elektroda batang ±350 mm, diganti-ganti</td><td>Kawat menerus dari spool</td></tr>
                  <tr><td>Pelindung</td><td>Fluks salutan → gas + terak</td><td>Gas eksternal (CO₂ / Ar-CO₂)</td></tr>
                  <tr><td>Mesin</td><td>Arus konstan (CC)</td><td>Tegangan konstan (CV) + wire feeder</td></tr>
                  <tr><td>Terak</td><td>Ada, wajib dibersihkan</td><td>Hampir tidak ada</td></tr>
                  <tr><td>Produktivitas</td><td>Rendah–sedang</td><td>Tinggi (busur menyala lebih lama)</td></tr>
                  <tr><td>Angin/lapangan</td><td>Tahan</td><td>Sensitif — gas mudah tertiup</td></tr>
                </tbody>
              </table>
            </div>
            <Callout type="info" title="MIG vs MAG">
              <b>MIG</b> (Metal Inert Gas, ISO 131) memakai gas inert (argon/helium) — untuk aluminium dll. <b>MAG</b> (Metal
              Active Gas, ISO 135) memakai gas aktif (CO₂ atau Ar + CO₂) — untuk baja karbon seperti di galangan. Sehari-hari
              keduanya sering disebut “las MIG”.
            </Callout>
            <StdCard id="iso-4063">135 = MAG kawat solid · 131 = MIG · 136 = FCAW dengan gas · 114 = FCAW self-shielded · 138 = metal-cored.</StdCard>
          </Section>

          <Section mod="gmaw" id="peralatan" num="2" title="Peralatan & aliran kawat (3D)" lead="Tekan pelatuk: kawat keluar dari spool lewat drive roll dan kabel torch, gas mengalir dari tabung." steps={["Bedah 3D", "Simulasi"]}>
            <MigSetupViewer process="GMAW" />
          </Section>

          <Section mod="gmaw" id="torch" num="3" title="Bedah torch MIG" lead="Komponen habis pakai di ujung torch menentukan kestabilan busur." steps={["Bedah 3D"]}>
            <GunExplode />
          </Section>

          <Section mod="gmaw" id="kawat" num="4" title="Kawat & gas pelindung" lead="Uraikan kode kawat ER70S-6 dan kenali kode gas." steps={["Kode & Standar"]}>
            <WireDecoder initial="ER70S-6" filter={(c) => c.startsWith("ER") || c.startsWith("E70C")} />
            <StdCard id="aws-a5-18" />
            <StdCard id="iso-14175" />
          </Section>

          <Section mod="gmaw" id="transfer" num="5" title="Mode transfer logam" lead="Bagaimana tetesan logam berpindah dari kawat ke kawah — animasi gerak lambat dengan grafik arus." steps={["Lihat", "Simulasi"]}>
            <TransferModes initial="short" />
          </Section>

          <Section mod="gmaw" id="simulator" num="6" title="Simulator GMAW" lead="Setel WFS, tegangan, stickout, sudut, gas, dan kecepatan. Lihat mode transfer & manik yang terbentuk." steps={["Simulasi"]}>
            <MigSim proc="gmaw" />
            <Callout type="tip" title="Cara menyetel mesin CV">
              (1) Pilih WFS sesuai tebal pelat/arus yang diinginkan → (2) naikkan/turunkan tegangan sampai busur terdengar
              halus seperti “bacon digoreng” (short circuit) → (3) jaga CTWD tetap. Coba sendiri di simulator!
            </Callout>
          </Section>

          <Section mod="gmaw" id="masalah" num="7" title="Troubleshooting" lead="Masalah yang paling sering ditemui di bengkel dan apa yang harus diperiksa." steps={["Siap Praktik"]}>
            <Trouble />
          </Section>

          <Section mod="gmaw" id="praktik" num="8" title="Siap praktik — Tes Kompetensi 4 (FCAW & GMAW)" lead="Pengelasan garis dengan proses FCAW/GMAW." steps={["Siap Praktik"]}>
            <div className="grid2">
              <Checklist
                id="gmaw-pre"
                items={[
                  "APD lengkap; tabung gas tegak & dirantai",
                  "Ukuran drive roll, liner, dan contact tip sesuai diameter kawat",
                  "Tekanan drive roll cukup (kawat tidak slip, tidak pipih)",
                  "Polaritas: torch (+) / DCEP untuk ER70S-6",
                  "Katup tabung dibuka perlahan, debit gas ± 12–18 L/min",
                  "Nozzle bersih dari spatter, semprot anti-spatter",
                  "Tegangan & WFS disetel, dicoba di pelat bekas",
                  "Benda kerja bersih, klem massa terpasang, area bebas angin",
                ]}
              />
              <div className="card flat">
                <b>Rubrik Tes Kompetensi 4 — FCAW &amp; GMAW (RPS)</b>
                <div className="tbl-wrap" style={{ marginTop: 8 }}>
                  <table className="tbl">
                    <tbody>
                      <tr><td>K3</td><td>20%</td></tr>
                      <tr><td>Pengaturan alat</td><td>20%</td></tr>
                      <tr><td>Preparasi bahan</td><td>20%</td></tr>
                      <tr><td>Teknik pengelasan</td><td>20%</td></tr>
                      <tr><td>Hasil las</td><td>10%</td></tr>
                      <tr><td>Kemampuan penyampaian</td><td>10%</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="small muted" style={{ margin: "8px 0 0" }}>Bahan praktik (RPS): kawat ER70S-6 Ø1,2 mm, gas CO₂ dan Ar/CO₂ mix, pelat strip 6 &amp; 9 mm.</p>
              </div>
            </div>
          </Section>

          <Section mod="gmaw" id="kuis" num="9" title="Uji cepat (Kuis 7)" lead="12 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="gmaw" questions={QUIZ_GMAW} title="Kuis GMAW" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div><b>Modul berikutnya:</b> GTAW — Gas Tungsten Arc Welding (segera hadir).</div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link to="/modul/fcaw" className="btn">🌀 FCAW</Link>
                <Link to="/standar" className="btn">📚 Peta Standar</Link>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
