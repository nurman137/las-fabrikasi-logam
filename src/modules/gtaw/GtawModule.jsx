import { Link } from "react-router-dom";
import { Callout, StdCard } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import Checklist from "../../components/Checklist.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import Stage from "../../three/Stage.jsx";
import TigHero from "../../three/TigHero.jsx";
import { QUIZ_GTAW } from "../../data/quiz-gtaw.js";
import WireDecoder from "../mig/WireDecoder.jsx";
import { Dabbing, GrindTip, TigPolarity, TigTorchExplode, TungstenSelector } from "./TigParts.jsx";
import TigSim from "./TigSim.jsx";

const TOC = [
  ["kenalan", "Kenalan dengan GTAW"],
  ["torch", "Bedah torch TIG"],
  ["tungsten", "Tungsten & kode warna"],
  ["polaritas", "Polaritas & gas"],
  ["teknik", "Teknik celup pengisi"],
  ["simulator", "Simulator TIG"],
  ["praktik", "Siap praktik (TK 5)"],
  ["kuis", "Uji cepat"],
];

export default function GtawModule() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid2" style={{ alignItems: "center", padding: "26px 0" }}>
          <div>
            <Link to="/modul" className="small">← Peta modul</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
              <span className="pill molten">Minggu 16</span>
              <span className="pill">CPMK 9 · Tes Kompetensi 5</span>
              <span className="pill std">ISO 4063 · 141</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
              Gas Tungsten <span style={{ color: "var(--arc)" }}>Arc</span> Welding
            </h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              Las TIG adalah proses paling presisi dan paling bersih: tanpa spatter, tanpa terak, dengan busur yang tenang.
              Tangan kiri menambahkan pengisi, tangan kanan mengatur busur. Butuh koordinasi, tetapi hasilnya indah seperti
              tumpukan koin.
            </p>
            <div className="small muted">⏱ ±60 menit · 8 bagian · 12 soal kuis</div>
          </div>
          <div>
            <Stage height={300} camera={{ position: [0.12, 0.13, 0.3], fov: 34 }} target={[0, 0.03, 0]} shadow={false} minDistance={0.1} maxDistance={0.7}>
              <TigHero />
            </Stage>
          </div>
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="gtaw" toc={TOC} quizLen={QUIZ_GTAW.length} />
        <div>
          <Section mod="gtaw" id="kenalan" num="1" title="Kenalan dengan GTAW" lead="Elektroda yang tidak mencair dan pengisi yang ditambahkan terpisah." steps={["Lihat", "Kode & Standar"]}>
            <div className="grid3">
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>✨</div>
                <b>Kelebihan</b>
                <p className="small muted" style={{ margin: 0 }}>Las paling bersih & presisi, tanpa spatter/terak, semua posisi, hampir semua logam (baja, stainless, aluminium, tembaga, titanium).</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🐢</div>
                <b>Keterbatasan</b>
                <p className="small muted" style={{ margin: 0 }}>Lambat (deposisi rendah), butuh keterampilan tinggi, sensitif angin & kotoran.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🚢</div>
                <b>Di galangan</b>
                <p className="small muted" style={{ margin: 0 }}>Root pass pipa (sistem bahan bakar, hidrolik), pipa stainless & tembaga-nikel, aluminium superstruktur kapal.</p>
              </div>
            </div>
            <StdCard id="iso-4063">141 = TIG dengan batang/kawat pengisi solid. Bandingkan: 111 SMAW, 135 MAG, 136 FCAW-G.</StdCard>
          </Section>

          <Section mod="gtaw" id="torch" num="2" title="Bedah torch TIG" lead="Collet harus sesuai diameter tungsten; cup menentukan luas payung gas." steps={["Bedah 3D"]}>
            <TigTorchExplode />
          </Section>

          <Section mod="gtaw" id="tungsten" num="3" title="Tungsten & kode warna" lead="Pilih tungsten berdasarkan warna pitanya, lalu siapkan ujungnya." steps={["Bedah 3D", "Kode & Standar"]}>
            <TungstenSelector />
            <StdCard id="aws-a5-12" />
            <h3 style={{ marginTop: 24 }}>Menggerinda ujung tungsten</h3>
            <GrindTip />
          </Section>

          <Section mod="gtaw" id="polaritas" num="4" title="Polaritas, gas & pengisi" lead="Di mana panas terkumpul? Lihat aliran elektronnya." steps={["Lihat", "Kode & Standar"]}>
            <TigPolarity />
            <Callout type="info" title="Gas & pengisi untuk praktik">
              Gas <b>argon 100%</b> (ISO 14175 I1) ± 7–12 L/menit untuk cup #6–8, dengan pre-flow dan <b>post-flow</b> (gas tetap
              mengalir beberapa detik setelah busur padam untuk melindungi tungsten & kawah). Batang pengisi baja karbon:{" "}
              <b>ER70S-6 Ø2,4 mm</b> — kode yang sama dengan kawat GMAW (huruf R = rod).
            </Callout>
            <WireDecoder initial="ER70S-6" filter={(c) => c.startsWith("ER")} />
          </Section>

          <Section mod="gtaw" id="teknik" num="5" title="Teknik celup pengisi (dabbing)" lead="Ritme yang konsisten menghasilkan riak “tumpukan koin”." steps={["Lihat", "Siap Praktik"]}>
            <Dabbing />
            <div className="grid3" style={{ marginTop: 16 }}>
              <div className="card flat">
                <b>Menyalakan busur</b>
                <p className="small muted" style={{ margin: 0 }}><b>HF start</b> (frekuensi tinggi, tanpa sentuh) atau <b>lift arc</b> (sentuh ringan lalu angkat). Hindari scratch start pada baja — merusak tungsten & menimbulkan inklusi.</p>
              </div>
              <div className="card flat">
                <b>Mengakhiri</b>
                <p className="small muted" style={{ margin: 0 }}>Turunkan arus perlahan (slope down / pedal) untuk mengisi kawah, tahan torch di tempat selama post-flow.</p>
              </div>
              <div className="card flat">
                <b>Kebersihan</b>
                <p className="small muted" style={{ margin: 0 }}>TIG sangat peka kotoran: gerinda & lap pelat dan batang pengisi (aseton) sebelum mengelas.</p>
              </div>
            </div>
          </Section>

          <Section mod="gtaw" id="simulator" num="6" title="Simulator TIG" lead="Atur arus, busur, ritme celup, kecepatan, dan gas. Coba juga polaritas & tungsten yang salah." steps={["Simulasi"]}>
            <TigSim />
          </Section>

          <Section mod="gtaw" id="praktik" num="7" title="Siap praktik — Tes Kompetensi 5 (GTAW)" lead="Pengelasan garis dengan proses GTAW." steps={["Siap Praktik"]}>
            <div className="grid2">
              <Checklist
                id="gtaw-pre"
                items={[
                  "APD lengkap — busur TIG memancarkan UV sangat kuat (shade ± 10–12)",
                  "Tabung argon tegak & dirantai, debit ± 7–12 L/menit",
                  "Polaritas DCEN (torch ke −) untuk baja",
                  "Tungsten Ø2,4 jenis tepat (bukan hijau untuk DC), digerinda memanjang",
                  "Collet & collet body sesuai Ø tungsten, back cap kencang",
                  "Stickout tungsten ± 3–6 mm dari cup",
                  "Pelat & batang pengisi bersih (gerinda/aseton)",
                  "Post-flow disetel, uji busur di pelat bekas",
                ]}
              />
              <div className="card flat">
                <b>Rubrik Tes Kompetensi 5 — GTAW (RPS)</b>
                <div className="tbl-wrap" style={{ marginTop: 8 }}>
                  <table className="tbl">
                    <tbody>
                      <tr><td>K3</td><td>20%</td></tr>
                      <tr className="hl"><td>Pengaturan alat</td><td>25%</td></tr>
                      <tr><td>Preparasi bahan</td><td>10%</td></tr>
                      <tr className="hl"><td>Teknik pengelasan</td><td>25%</td></tr>
                      <tr><td>Hasil las</td><td>10%</td></tr>
                      <tr><td>Kemampuan penyampaian</td><td>10%</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="small muted" style={{ margin: "8px 0 0" }}>Bahan praktik (RPS): mesin GTAW (3 unit), argon, batang ER70S-6 Ø2,4 mm.</p>
              </div>
            </div>
          </Section>

          <Section mod="gtaw" id="kuis" num="8" title="Uji cepat (Kuis/Tugas 8)" lead="12 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="gtaw" questions={QUIZ_GTAW} title="Kuis GTAW" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div><b>Semua proses las selesai!</b> Ulangi simulator atau lihat koleksi kartu standarmu.</div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link to="/modul" className="btn">🗺️ Peta modul</Link>
                <Link to="/standar" className="btn">📚 Peta Standar</Link>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
