import { Link } from "react-router-dom";
import { Callout, StdCard } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import Stage from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { QUIZ_INSPEKSI } from "../../data/quiz-inspeksi.js";
import DefectExplorer from "./DefectExplorer.jsx";
import { CamGauge, FilletGauge } from "./Gauges.jsx";
import { AcceptanceTrainer, LimitsTable } from "./Acceptance.jsx";
import ReportForm from "./ReportForm.jsx";

const TOC = [
  ["kenalan", "Mengapa inspeksi visual"],
  ["cacat", "Katalog cacat 3D"],
  ["gauge", "Welding gauge"],
  ["kriteria", "Kriteria keberterimaan"],
  ["putuskan", "Latihan memutuskan"],
  ["prosedur", "Prosedur & laporan VT"],
  ["kuis", "Uji cepat"],
];

export default function InspeksiModule() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid2" style={{ alignItems: "center", padding: "26px 0" }}>
          <div>
            <Link to="/modul" className="small">← Peta modul</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
              <span className="pill molten">Minggu 12</span>
              <span className="pill">CPMK 6 · Tes Kompetensi 3</span>
              <span className="pill std">ISO 17637 · ISO 5817</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
              Inspeksi <span style={{ color: "var(--molten2)" }}>Visual</span>
            </h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              Mata yang terlatih adalah alat NDT pertama. Di modul ini kamu belajar mengenali cacat las, mengukurnya
              dengan welding gauge, memutuskan diterima atau ditolak, lalu menuliskannya di laporan.
            </p>
            <div className="small muted">⏱ ±50 menit · game temukan cacat · latihan gauge · form laporan bisa dicetak</div>
          </div>
          <div style={{ position: "relative" }}>
            <Stage height={300} camera={{ position: [0.12, 0.11, 0.16], fov: 34 }} target={[0.0, 0, 0]} autoRotate minDistance={0.06} maxDistance={0.6} shadowY={-0.001}>
              <GltfModel file="vt_specimen.glb" />
            </Stage>
            <span className="stage-hint">Spesimen butt joint dengan 9 cacat — model Blender</span>
          </div>
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="inspeksi" toc={TOC} quizLen={QUIZ_INSPEKSI.length} extra={(p) => <>XP latihan: <b>{Object.entries(p.awards || {}).filter(([k]) => k.startsWith("inspeksi.")).reduce((a, [, v]) => a + v, 0)}</b></>} />
        <div>
          <Section mod="inspeksi" id="kenalan" num="1" title="Mengapa inspeksi visual?" lead="Paling murah, paling cepat, dan menemukan sebagian besar masalah sebelum menjadi mahal." steps={["Lihat", "Kode & Standar"]}>
            <div className="grid3">
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>📐</div>
                <b>Sebelum las</b>
                <p className="small muted" style={{ margin: 0 }}>Bahan & nomor heat, bevel, celah akar, kesejajaran, kebersihan, elektroda yang benar & kering.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🔥</div>
                <b>Selama las</b>
                <p className="small muted" style={{ margin: 0 }}>Parameter sesuai WPS, pembersihan terak tiap pass, suhu antarpass, back gouging.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🔍</div>
                <b>Sesudah las</b>
                <p className="small muted" style={{ margin: 0 }}>Cacat permukaan, ukuran & profil las, distorsi — lalu laporan.</p>
              </div>
            </div>
            <StdCard id="iso-17637" />
            <Callout type="info" title="Alat inspektur visual">
              Senter/lampu (≥ 350 lx), kaca pembesar 2–5×, cermin inspeksi, mistar & meteran, <b>bridge cam gauge</b>,{" "}
              <b>fillet gauge</b>, kapur/spidol penanda, kamera, dan form laporan.
            </Callout>
          </Section>

          <Section mod="inspeksi" id="cacat" num="2" title="Katalog cacat 3D" lead="Pelajari 9 cacat pada spesimen, lalu uji matamu di mode “Temukan cacatnya!”." steps={["Bedah 3D", "Simulasi", "Kode & Standar"]}>
            <DefectExplorer />
            <StdCard id="iso-6520" />
          </Section>

          <Section mod="inspeksi" id="gauge" num="3" title="Welding gauge virtual" lead="Latih cara memakai dan membaca alat ukur las sebelum memegang aslinya." steps={["Simulasi", "Siap Praktik"]}>
            <h3>a. Bridge cam gauge</h3>
            <CamGauge />
            <h3 style={{ marginTop: 26 }}>b. Fillet gauge (ukuran kaki)</h3>
            <FilletGauge />
          </Section>

          <Section mod="inspeksi" id="kriteria" num="4" title="Kriteria keberterimaan (ISO 5817)" lead="Ukuran cacat dibandingkan dengan batas tingkat mutu yang ditetapkan di gambar/WPS." steps={["Kode & Standar"]}>
            <LimitsTable />
            <StdCard id="iso-5817" />
            <Callout type="warn" title="Standar lain, batas lain">
              Proyek berbasis AWS memakai kriteria visual AWS D1.1 (mis. batas undercut menurut tebal & jenis beban);
              kapal mengikuti aturan klas (mis. BKI). Selalu cek kriteria yang tertulis di dokumen proyek.
            </Callout>
          </Section>

          <Section mod="inspeksi" id="putuskan" num="5" title="Latihan: diterima atau ditolak?" lead="Kasus acak. Bandingkan hasil ukur dengan batas tingkat mutu, lalu putuskan." steps={["Simulasi", "Uji"]}>
            <AcceptanceTrainer />
          </Section>

          <Section mod="inspeksi" id="prosedur" num="6" title="Prosedur & laporan inspeksi visual" lead="Urutan kerja Tes Kompetensi 3 dan form laporan yang bisa langsung dipakai." steps={["Siap Praktik"]}>
            <div className="grid2">
              <div className="steps">
                {[
                  ["Persiapan K3", "APD (kacamata safety, sarung tangan), benda uji sudah dingin, area aman."],
                  ["Siapkan alat & cahaya", "Gauge, senter, kaca pembesar. Cek pencahayaan ≥ 350 lx."],
                  ["Bersihkan permukaan", "Buang terak & spatter dengan palu terak dan sikat kawat agar cacat tidak tertutup."],
                  ["Amati menyeluruh", "Sepanjang las DAN pelat di sekitarnya, dari beberapa sudut; mata ≤ 600 mm, sudut ≥ 30°."],
                  ["Ukur", "Tinggi penguat, lebar, undercut, kaki fillet, misalignment, ukuran pori."],
                  ["Tandai & catat", "Tandai lokasi cacat dengan kapur; tulis jenis, ukuran, dan posisi (jarak dari ujung)."],
                  ["Putuskan & laporkan", "Bandingkan dengan tingkat mutu; terima atau tolak, tanda tangani laporan."],
                ].map(([t, d], i) => (
                  <div className="step" key={t}>
                    <div className="n">{i + 1}</div>
                    <div>
                      <h4>{t}</h4>
                      <p>{d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="card flat">
                <b>Rubrik Tes Kompetensi 3 — Inspeksi visual (RPS)</b>
                <div className="tbl-wrap" style={{ marginTop: 8 }}>
                  <table className="tbl">
                    <tbody>
                      <tr><td>K3</td><td>20%</td></tr>
                      <tr className="hl"><td>Prosedur inspeksi visual</td><td>50%</td></tr>
                      <tr><td>Kriteria keberterimaan</td><td>20%</td></tr>
                      <tr><td>Kemampuan penyampaian</td><td>10%</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="small muted" style={{ margin: "8px 0 0" }}>Separuh nilai ada di prosedur — ikuti urutan di samping dan isi laporan dengan rapi.</p>
              </div>
            </div>
            <div style={{ marginTop: 18 }}>
              <ReportForm />
            </div>
          </Section>

          <Section mod="inspeksi" id="kuis" num="7" title="Uji cepat" lead="12 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="inspeksi" questions={QUIZ_INSPEKSI} title="Kuis Inspeksi Visual" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div>
                <b>Modul berikutnya:</b> FCAW — Flux Cored Arc Welding (segera hadir).
              </div>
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
