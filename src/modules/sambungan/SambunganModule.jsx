import { Link } from "react-router-dom";
import { Callout, StdCard, Term } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import Checklist from "../../components/Checklist.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import Stage from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { JointsViewer } from "../../three/viewers.jsx";
import { QUIZ_SAMBUNGAN } from "../../data/quiz-sambungan.js";
import BevelLab from "./BevelLab.jsx";
import Procedure from "./Procedure.jsx";
import { Distortion, Weaving } from "./Technique.jsx";

const TOC = [
  ["kenalan", "Dari manik ke sambungan"],
  ["bevel", "Bevel Lab"],
  ["fitup", "Fit-up & las ikat"],
  ["prosedur", "Prosedur multipass 3D"],
  ["ayunan", "Pola ayunan"],
  ["distorsi", "Distorsi"],
  ["praktik", "Siap praktik"],
  ["kuis", "Uji cepat"],
];

export default function SambunganModule() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid2" style={{ alignItems: "center", padding: "26px 0" }}>
          <div>
            <Link to="/modul" className="small">← Peta modul</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
              <span className="pill molten">Minggu 10–11</span>
              <span className="pill">CPMK 4</span>
              <span className="pill std">ISO 9692-1 · AWS D1.1</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
              Pengelasan <span style={{ color: "var(--molten2)" }}>Sambungan</span> SMAW
            </h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              Dari manik di atas pelat ke sambungan sungguhan: menyiapkan bevel, fit-up, las ikat, lalu mengisi alur pass
              demi pass pada <b>butt joint</b> dan <b>tee joint</b>, sambil mengendalikan distorsi.
            </p>
            <div className="small muted">⏱ ±60 menit · benda uji sesuai bahan praktikum: pelat strip 9 mm &amp; 6 mm × 3"</div>
          </div>
          <div style={{ position: "relative" }}>
            <Stage height={300} camera={{ position: [0.19, 0.09, 0.15], fov: 34 }} target={[0.05, 0, 0]} autoRotate minDistance={0.08} maxDistance={0.6} shadowY={-0.003}>
              <GltfModel file="butt_procedure.glb" animTime={1} smooth={0.02} />
            </Stage>
            <span className="stage-hint">Butt joint V 9 mm, 4 pass — model Blender</span>
          </div>
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="sambungan" toc={TOC} quizLen={QUIZ_SAMBUNGAN.length} />
        <div>
          <Section mod="sambungan" id="kenalan" num="1" title="Dari manik ke sambungan" lead="Di modul SMAW kamu mengelas manik di atas pelat. Sekarang dua pelat harus menyatu penuh." steps={["Lihat", "Bedah 3D"]}>
            <p>
              Hasil las sambungan harus <Term k="fusi">menyatu</Term> dengan kedua pelat sampai ke <Term k="root">akar</Term>.
              Karena itu tepi pelat yang tebal perlu dibentuk dulu (bevel) supaya elektroda bisa menjangkau dasar sambungan.
              Dua sambungan yang dilatih di bengkel:
            </p>
            <div className="grid2">
              <div className="card flat">
                <b>Butt joint (sambungan tumpul)</b>
                <p className="small muted" style={{ margin: "4px 0 0" }}>Pelat sebidang, dibevel V, dilas tembus penuh beberapa pass. Contoh di kapal: sambungan pelat kulit & geladak (seam/butt).</p>
              </div>
              <div className="card flat">
                <b>Tee joint (sambungan T)</b>
                <p className="small muted" style={{ margin: "4px 0 0" }}>Pelat tegak di atas pelat dasar, dilas fillet. Contoh di kapal: penegar, gading, dan bracket ke pelat.</p>
              </div>
            </div>
            <div style={{ marginTop: 18 }}>
              <JointsViewer />
            </div>
          </Section>

          <Section mod="sambungan" id="bevel" num="2" title="Bevel Lab: merancang alur" lead="Atur tebal, sudut, root face, dan celah. Lihat penampang, kebutuhan logam las, dan peringatannya." steps={["Simulasi", "Kode & Standar"]}>
            <BevelLab />
            <StdCard id="iso-9692" />
            <Callout type="tip" title="Aturan praktis (cek tetap ke WPS / ISO 9692-1)">
              Alur <b>I</b> untuk pelat tipis (±≤ 4 mm satu sisi), alur <b>V</b> 40–60° untuk pelat sedang, dan alur <b>X</b>{" "}
              untuk pelat tebal yang bisa dilas dari dua sisi (setelah <i>back gouging</i> akar sisi pertama).
            </Callout>
          </Section>

          <Section mod="sambungan" id="fitup" num="3" title="Fit-up & las ikat" lead="Las yang bagus dimulai dari penyetelan yang bagus. Separuh cacat las berasal dari persiapan." steps={["Lihat", "Kode & Standar", "Siap Praktik"]}>
            <div className="grid3">
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🧽</div>
                <b>Bersih</b>
                <p className="small muted" style={{ margin: 0 }}>Gerinda ±20 mm dari tepi: karat, cat, minyak, dan terak potong memicu porositas &amp; inklusi.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>📏</div>
                <b>Celah &amp; kelurusan</b>
                <p className="small muted" style={{ margin: 0 }}>Celah akar seragam sepanjang sambungan; pelat sebidang (hi-lo kecil) dan siku untuk tee joint.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>📌</div>
                <b>Las ikat</b>
                <p className="small muted" style={{ margin: 0 }}>10–15 mm, di ujung (dan tengah bila panjang). Bebas retak; ujungnya digerinda meruncing.</p>
              </div>
            </div>
            <StdCard id="aws-d1-1" />
          </Section>

          <Section mod="sambungan" id="prosedur" num="4" title="Prosedur multipass (animasi 3D)" lead="Ikuti langkah demi langkah: pelat datang, dilas ikat, lalu setiap pass mengisi alur. Ketuk langkah atau putar semua." steps={["Bedah 3D", "Siap Praktik"]}>
            <Procedure />
            <Callout type="warn" title="Bersihkan terak SETIAP pass">
              Palu terak + sikat kawat setelah setiap pass. Terak yang tertinggal menjadi <b>inklusi terak</b> (ISO 6520-1 no. 301), salah satu penyebab benda uji gagal saat uji bending/radiografi.
            </Callout>
            <StdCard id="iso-9606" />
          </Section>

          <Section mod="sambungan" id="ayunan" num="5" title="Pola ayunan elektroda" lead="Lurus untuk root, ayunan untuk mengisi. Pilih pola untuk melihat gerakannya." steps={["Lihat"]}>
            <Weaving />
          </Section>

          <Section mod="sambungan" id="distorsi" num="6" title="Distorsi: tebak presetting-nya!" lead="Logam las menyusut saat mendingin dan menarik pelat. Atur presetting agar pelat lurus setelah dilas." steps={["Simulasi"]}>
            <Distortion />
            <Callout type="tip" title="Cara lain mengurangi distorsi">
              Kurangi volume logam las (sudut alur tidak berlebihan), las seimbang di kedua sisi, urutan <b>backstep</b> /
              las loncat, penahan (strongback/klem), dan jangan membuat las lebih besar dari yang diminta gambar.
            </Callout>
          </Section>

          <Section mod="sambungan" id="praktik" num="7" title="Siap praktik: tugas pengelasan sambungan" lead="Checklist fit-up & inspeksi mandiri sebelum menyerahkan benda uji." steps={["Siap Praktik"]}>
            <div className="grid2">
              <Checklist
                id="sambungan-fitup"
                items={[
                  "Bevel 30° ±2,5° tiap pelat, root face 1–2 mm (butt)",
                  "Tepi & ±20 mm area las bersih mengkilap",
                  "Celah akar seragam ±2,5 mm (butt) / rapat ≤ 2 mm (tee)",
                  "Pelat sebidang (hi-lo ≤ 10 % t) / siku 90° (tee)",
                  "Presetting dibuat untuk butt joint",
                  "Las ikat di kedua ujung, ujungnya digerinda",
                  "Elektroda & arus sesuai pass (lihat langkah prosedur)",
                  "APD lengkap, area aman, klem massa di benda uji",
                ]}
              />
              <div className="card flat">
                <b>Inspeksi mandiri setelah selesai</b>
                <ul className="small" style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                  <li>Penetrasi akar tembus merata di sisi belakang (butt), tanpa jebol berlebihan.</li>
                  <li>Capping rata: lebar seragam, tinggi penguat ±1–2 mm, tanpa undercut.</li>
                  <li>Fillet: kaki sama panjang sesuai ukuran, tidak overlap di kaki atas.</li>
                  <li>Tidak ada retak, porositas, atau terak yang terlihat.</li>
                  <li>Distorsi kecil (cek dengan mistar/siku).</li>
                </ul>
                <p className="small muted" style={{ marginTop: 10 }}>Cara mengukur dengan welding gauge dan kriteria diterima/ditolak dibahas di modul berikutnya: <b>Inspeksi Visual</b>.</p>
              </div>
            </div>
          </Section>

          <Section mod="sambungan" id="kuis" num="8" title="Uji cepat" lead="12 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="sambungan" questions={QUIZ_SAMBUNGAN} title="Kuis Sambungan SMAW" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div>
                <b>Modul berikutnya:</b> Inspeksi Visual (welding gauge &amp; kriteria keberterimaan).
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link to="/modul/inspeksi" className="btn primary">🔍 Inspeksi Visual →</Link>
                <Link to="/standar" className="btn">📚 Peta Standar</Link>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
