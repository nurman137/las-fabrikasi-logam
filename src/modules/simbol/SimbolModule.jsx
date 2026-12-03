import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Callout, StdCard } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import { QUIZ_SIMBOL } from "../../data/quiz-simbol.js";
import WeldSymbol from "./WeldSymbol.jsx";
import Builder from "./Builder.jsx";
import WeldMap from "./WeldMap.jsx";
import { BasicGallery, SideCompare, SymbolAnatomy, Trainer } from "./parts.jsx";
import { DEFAULT_SPEC, describe } from "./spec.js";

const TOC = [
  ["kenalan", "Bahasa gambar las"],
  ["anatomi", "Anatomi simbol"],
  ["dasar", "Simbol dasar"],
  ["sisi", "Sisi panah vs sisi lain"],
  ["builder", "Symbol Builder 3D"],
  ["latihan", "Latihan membaca"],
  ["map", "Welding map kapal"],
  ["kuis", "Uji cepat"],
];

const DEMO = [
  { type: "fillet", side: "arrow", size: 6 },
  { type: "fillet", side: "both", size: 5, inter: true, len: 75, pitch: 200, std: "ISO" },
  { type: "v", side: "arrow", angle: 60, root: 2 },
  { type: "fillet", side: "arrow", size: 8, allAround: true, field: true },
  { type: "bevel", side: "other", angle: 45, root: 3, std: "ISO" },
  { type: "v", side: "both", angle: 60, root: 2 },
];

function LiveSymbol() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % DEMO.length), 3200);
    return () => clearInterval(t);
  }, []);
  const s = { ...DEFAULT_SPEC, ...DEMO[i] };
  return (
    <div className="card flat" style={{ padding: 14 }}>
      <WeldSymbol s={s} compact />
      <div className="small" style={{ marginTop: 10, minHeight: 44 }}>
        <span className={`pill ${s.std === "AWS" ? "molten" : "std"}`}>{s.std}</span> {describe(s)}
      </div>
    </div>
  );
}

export default function SimbolModule() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid2" style={{ alignItems: "center", padding: "26px 0" }}>
          <div>
            <Link to="/modul" className="small">← Peta modul</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
              <span className="pill molten">Minggu 7</span>
              <span className="pill">CPMK 5</span>
              <span className="pill std">AWS A2.4 · ISO 2553</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
              Welding <span style={{ color: "var(--molten2)" }}>Symbol</span>
            </h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              Simbol las adalah bahasa singkat di gambar kerja. Satu simbol kecil menjawab: las jenis apa, di sisi mana,
              berapa ukurannya, menerus atau terputus, dan dikerjakan di mana. Di modul ini kamu belajar membaca simbol AWS
              dan ISO, lalu membaca welding map panel kapal.
            </p>
            <div className="small muted">⏱ ±45 menit · 8 bagian · latihan acak · 12 soal kuis</div>
          </div>
          <LiveSymbol />
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="simbol" toc={TOC} quizLen={QUIZ_SIMBOL.length} extra={(p) => <>XP latihan: <b>{p.awards?.["simbol.trainer"] || 0}</b>/60</>} />
        <div>
          <Section mod="simbol" id="kenalan" num="1" title="Bahasa gambar las" lead="Kenapa juru las, drafter, dan inspektur butuh simbol yang sama." steps={["Lihat", "Kode & Standar"]}>
            <p>
              Bayangkan menuliskan instruksi ini di gambar: <i>“las sudut di sisi yang ditunjuk, kaki 6 mm, terputus 50 mm
              setiap 150 mm, dikerjakan di lapangan dengan SMAW.”</i> Pada gambar blok kapal ada ratusan sambungan, jadi
              instruksi itu diringkas menjadi satu simbol.
            </p>
            <div className="grid3">
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>📐</div>
                <b>Drafter / desainer</b>
                <p className="small muted" style={{ margin: 0 }}>Menuliskan kebutuhan las di gambar kerja & welding map.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>👷</div>
                <b>Juru las &amp; fitter</b>
                <p className="small muted" style={{ margin: 0 }}>Membaca simbol untuk menyiapkan bevel, celah, dan ukuran las yang benar.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🔍</div>
                <b>Inspektur QC</b>
                <p className="small muted" style={{ margin: 0 }}>Mencocokkan hasil las dengan simbol (ukuran kaki, panjang, sisi).</p>
              </div>
            </div>
            <Callout type="info" title="Weld symbol vs welding symbol">
              Dalam AWS A2.4, <b>weld symbol</b> adalah simbol dasar jenis las (mis. segitiga fillet). <b>Welding symbol</b>{" "}
              adalah susunan lengkapnya: panah, garis referensi, simbol dasar, ukuran, ekor, dan seterusnya.
            </Callout>
            <StdCard id="aws-a2-4" />
          </Section>

          <Section mod="simbol" id="anatomi" num="2" title="Anatomi simbol las" lead="Ketuk setiap bagian simbol. Bandingkan versi AWS dan ISO." steps={["Lihat", "Kode & Standar"]}>
            <SymbolAnatomy />
          </Section>

          <Section mod="simbol" id="dasar" num="3" title="Simbol dasar (basic weld symbols)" lead="Bentuk simbol mirip penampang lasnya." steps={["Lihat"]}>
            <BasicGallery />
            <Callout type="tip" title="Trik mengingat">
              Bentuk simbol = bentuk penampang alur/las yang dilihat dari ujung sambungan. Segitiga = penampang fillet, V =
              penampang alur V.
            </Callout>
          </Section>

          <Section mod="simbol" id="sisi" num="4" title="Sisi panah vs sisi lain" lead="Kesalahan paling sering: las dikerjakan di sisi yang salah. Pahami aturannya di kedua standar." steps={["Lihat", "Kode & Standar"]}>
            <SideCompare />
            <Callout type="danger" title="Jangan tertukar!">
              Pada AWS, posisi simbol (atas/bawah garis) menentukan sisi. Pada ISO sistem A, yang menentukan adalah{" "}
              <b>garis mana yang ditempeli simbol</b> (menerus atau putus-putus), bukan atas/bawah. Selalu cek standar yang
              tertulis di kepala gambar.
            </Callout>
            <StdCard id="iso-2553" />
          </Section>

          <Section mod="simbol" id="builder" num="5" title="Symbol Builder 3D" lead="Susun simbolmu sendiri. Model 3D sambungan berubah langsung mengikuti simbol." steps={["Bedah 3D", "Simulasi", "Kode & Standar"]}>
            <Builder />
          </Section>

          <Section mod="simbol" id="latihan" num="6" title="Latihan membaca simbol" lead="Simbol acak AWS & ISO. Pilih arti yang benar dan kejar skor beruntun!" steps={["Simulasi", "Uji"]}>
            <Trainer />
          </Section>

          <Section mod="simbol" id="map" num="7" title="Membaca welding map kapal" lead="Panel geladak dengan penegar, web frame, dan padeye (model Blender). Klik W1–W6." steps={["Bedah 3D", "Kode & Standar", "Siap Praktik"]}>
            <WeldMap />
            <Callout type="tip" title="Welding map di galangan">
              Welding map (weld map) adalah gambar yang memberi nomor setiap sambungan, lengkap dengan simbol, WPS yang
              dipakai, dan kebutuhan inspeksinya. Nomor ini dipakai juga di laporan QC dan pelacakan juru las.
            </Callout>
          </Section>

          <Section mod="simbol" id="kuis" num="8" title="Uji cepat (Kuis 5)" lead="12 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="simbol" questions={QUIZ_SIMBOL} title="Kuis Welding Symbol" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div>
                <b>Modul berikutnya:</b> Sambungan SMAW (tee-joint &amp; butt-joint).
                <div className="small muted">Kembali ke SMAW untuk mengulang simulator, atau lihat koleksi kartu standar.</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link to="/modul/sambungan" className="btn primary">🧩 Sambungan SMAW →</Link>
                <Link to="/standar" className="btn">📚 Peta Standar</Link>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
