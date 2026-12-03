import { Link } from "react-router-dom";
import { Callout, StdCard } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import Checklist from "../../components/Checklist.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import { HuntScene } from "../../components/HotspotViewer.jsx";
import { QUIZ_K3 } from "../../data/quiz-k3potong.js";
import { ApdDressUp, ControlHierarchy, DANGERS, HAZARDS, RiskMatrix, ShadeSelector } from "./K3Parts.jsx";

const TOC = [
  ["kenalan", "Mengapa K3"],
  ["bahaya", "Bahaya dalam pengelasan"],
  ["hunt", "Hazard Hunt 3D"],
  ["risiko", "Menilai risiko"],
  ["kendali", "Hierarki pengendalian"],
  ["apd", "APD & kaca filter"],
  ["prosedur", "Prosedur K3 bengkel"],
  ["kuis", "Uji cepat"],
];

export default function K3Module() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap" style={{ padding: "26px 0" }}>
          <Link to="/modul" className="small">← Peta modul</Link>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
            <span className="pill molten">Minggu 1</span>
            <span className="pill">CPMK 1 · Tugas 1 makalah K3</span>
            <span className="pill std">ANSI Z49.1 · AWS F2.2</span>
          </div>
          <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
            K3 <span style={{ color: "var(--ok)" }}>Pengelasan</span>
          </h1>
          <p className="muted" style={{ fontSize: "1.05rem", maxWidth: 760 }}>
            Sebelum menyalakan busur pertama: kenali bahaya di bengkel las, nilai risikonya, kendalikan, dan pakai APD
            yang benar. Di semua tes kompetensi RPS, <b>K3 bernilai 20%</b>.
          </p>
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="k3" toc={TOC} quizLen={QUIZ_K3.length} />
        <div>
          <Section mod="k3" id="kenalan" num="1" title="Mengapa K3?" lead="Kecelakaan las hampir selalu bisa dicegah." steps={["Lihat", "Kode & Standar"]}>
            <p>
              Pengelasan menggabungkan listrik, panas ribuan derajat, radiasi, asap logam, dan gas bertekanan dalam satu
              pekerjaan. Di galangan kapal, bahayanya bertambah: ruang terbatas, bekerja di ketinggian, dan banyak tim
              bekerja bersamaan.
            </p>
            <StdCard id="ansi-z49" />
            <StdCard id="uu-1-1970" />
            <StdCard id="iso-45001" />
          </Section>

          <Section mod="k3" id="bahaya" num="2" title="Bahaya dalam pengelasan" lead="Delapan kelompok bahaya yang harus dikenali juru las." steps={["Lihat"]}>
            <div className="stdgrid">
              {DANGERS.map(([ic, t, d]) => (
                <div key={t} className="stdtile">
                  <div style={{ fontSize: "1.8rem" }}>{ic}</div>
                  <b>{t}</b>
                  <p className="small muted" style={{ margin: "4px 0 0" }}>{d}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section mod="k3" id="hunt" num="3" title="Hazard Hunt: temukan 8 bahaya!" lead="Bengkel las 3D (model Blender). Seperti inspeksi K3 sungguhan: periksa setiap sudut." steps={["Bedah 3D", "Simulasi"]}>
            <HuntScene
              file="bengkel_k3.glb"
              items={HAZARDS}
              camera={{ position: [1.5, 2.6, 3.8], fov: 40 }}
              target={[-0.3, 0.5, 0.2]}
              xpKey="k3.hunt"
              intro="Bengkel ini punya 8 kondisi tidak aman — dan beberapa benda yang justru AMAN (mis. tabung yang dirantai, penghisap asap, kotak P3K). Klik langsung pada benda yang berbahaya."
            />
          </Section>

          <Section mod="k3" id="risiko" num="4" title="Menilai risiko" lead="Risiko = kemungkinan × keparahan. Klik sel matriks atau geser nilainya." steps={["Simulasi"]}>
            <RiskMatrix />
          </Section>

          <Section mod="k3" id="kendali" num="5" title="Hierarki pengendalian" lead="Selalu mulai dari puncak piramida — APD adalah pertahanan terakhir." steps={["Lihat"]}>
            <ControlHierarchy />
          </Section>

          <Section mod="k3" id="apd" num="6" title="APD & kaca filter" lead="Pakaikan APD yang benar, lalu pilih gelap kaca filter sesuai proses & arus." steps={["Simulasi", "Kode & Standar", "Siap Praktik"]}>
            <ApdDressUp />
            <h3 style={{ marginTop: 24 }}>Pemilih kaca filter (shade)</h3>
            <ShadeSelector />
            <StdCard id="aws-f2-2" />
          </Section>

          <Section mod="k3" id="prosedur" num="7" title="Prosedur K3 bengkel las" lead="Checklist harian sebelum, selama, dan sesudah bekerja." steps={["Siap Praktik"]}>
            <div className="grid2">
              <Checklist
                id="k3-harian"
                items={[
                  "APD lengkap & tidak rusak (kaca filter tidak retak)",
                  "Area bersih dari bahan mudah terbakar ± 10 m; APAR dekat & terjangkau",
                  "Lantai kering; kabel tidak terkelupas & tidak melintang jalan",
                  "Tabung gas tegak, diikat, regulator & selang baik",
                  "Ventilasi / penghisap asap menyala",
                  "Tirai las tertutup; rekan di sekitar diberi tahu",
                  "Jalur & pintu darurat bebas",
                  "Selesai: matikan mesin, tutup tabung, cek bara api ± 30 menit",
                ]}
              />
              <div>
                <Callout type="danger" title="Jika terjadi kecelakaan">
                  Sengatan listrik: matikan sumber listrik dulu, jangan sentuh korban langsung. Luka bakar: dinginkan dengan
                  air mengalir ± 10–20 menit. Arc eye / benda masuk mata: jangan digosok, segera ke P3K/dokter. Laporkan
                  ke dosen/teknisi bengkel.
                </Callout>
                <div className="card flat">
                  <b>Tugas 1 — makalah K3 pengelasan (RPS)</b>
                  <ol className="small" style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                    <li>Identifikasi hazard &amp; risk di bengkel (gunakan matriks risiko di atas).</li>
                    <li>Prosedur K3 pengelasan.</li>
                  </ol>
                  <p className="small muted" style={{ margin: "6px 0 0" }}>Tip: pakai hasil Hazard Hunt sebagai contoh, lalu lakukan pengamatan nyata di bengkel kampus.</p>
                </div>
              </div>
            </div>
          </Section>

          <Section mod="k3" id="kuis" num="8" title="Uji cepat (Kuis 1)" lead="10 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="k3" questions={QUIZ_K3} title="Kuis K3 Pengelasan" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div><b>Modul berikutnya:</b> Pemotongan Logam (oxy-fuel, plasma, gouging).</div>
              <Link to="/modul/potong" className="btn primary">🔥 Pemotongan Logam →</Link>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
