import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Callout, StdCard, Term } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import Checklist from "../../components/Checklist.jsx";
import { AnatomyViewer, HolderExplode, JointsViewer, PositionsViewer, SetupViewer } from "../../three/viewers.jsx";
import Stage from "../../three/Stage.jsx";
import HeroWeld from "../../three/HeroWeld.jsx";
import { QUIZ_SMAW } from "../../data/quiz-smaw.js";
import { useProgress } from "../../lib/progress.js";
import ArcDiagram from "./ArcDiagram.jsx";
import Decoder from "./Decoder.jsx";
import Simulator from "./Simulator.jsx";
import { ProcessTemp, Section, StrikeAnim } from "./parts.jsx";

const TOC = [
  ["kenalan", "Kenalan dengan SMAW"],
  ["dasar", "Dasar pengelasan"],
  ["prinsip", "Prinsip kerja SMAW"],
  ["peralatan", "Peralatan & rangkaian"],
  ["elektroda", "Kode elektroda"],
  ["simulator", "Simulator manik las"],
  ["praktik", "Siap praktik"],
  ["kuis", "Uji cepat"],
];

function Toc() {
  const p = useProgress();
  const [act, setAct] = useState("kenalan");
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAct(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    TOC.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  const done = TOC.filter(([id]) => p.visited[`smaw.${id}`]).length;
  return (
    <nav className="toc" aria-label="Daftar isi modul">
      <div className="small muted">Progres modul</div>
      <div className="progress">
        <div style={{ width: `${(done / TOC.length) * 100}%` }} />
      </div>
      <ol>
        {TOC.map(([id, t], i) => (
          <li key={id}>
            <a href={`#/modul/smaw`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }} className={`${act === id ? "active" : ""} ${p.visited[`smaw.${id}`] ? "done" : ""}`}>
              <span className="dot">{p.visited[`smaw.${id}`] ? "✓" : i + 1}</span>
              {t}
            </a>
          </li>
        ))}
      </ol>
      <div className="small muted" style={{ marginTop: 14 }}>
        Kuis terbaik: <b>{p.quiz.smaw ?? "–"}</b>/{QUIZ_SMAW.length}
        <br />
        Simulator terbaik: <b>{p.sim.best || "–"}</b>
      </div>
    </nav>
  );
}

export default function SmawModule() {
  return (
    <>
      <div style={{ position: "relative", borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid2" style={{ alignItems: "center", padding: "26px 0" }}>
          <div>
            <Link to="/" className="small">← Peta modul</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
              <span className="pill molten">Minggu 4–6</span>
              <span className="pill">CPMK 3 &amp; 4</span>
              <span className="pill std">ISO 4063 · proses 111</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
              Shielded Metal <span style={{ color: "var(--molten2)" }}>Arc</span> Welding
            </h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              Las busur elektroda terbungkus, alias las listrik atau <i>stick welding</i>, adalah proses las paling banyak
              dipakai di galangan kapal dan konstruksi baja. Modul ini mencakup dasar pengelasan, prinsip SMAW, standar
              elektroda, dan latihan mengatur parameter.
            </p>
            <div className="small muted">⏱ ±60 menit · 8 bagian · 12 soal kuis</div>
          </div>
          <div>
            <Stage height={300} camera={{ position: [0.16, 0.2, 0.52], fov: 34 }} target={[-0.02, 0.1, 0]} shadow={false} minDistance={0.15} maxDistance={0.9}>
              <HeroWeld />
            </Stage>
          </div>
        </div>
      </div>

      <div className="wrap mod">
        <Toc />
        <div>
          {/* 1 ------------------------------------------------------------ */}
          <Section id="kenalan" num="1" title="Kenalan dengan SMAW" lead="Apa itu SMAW, kapan dipakai, dan apa kelebihannya." steps={["Lihat", "Kode & Standar"]}>
            <p>
              Pada <Term k="smaw">SMAW</Term>, panas berasal dari <Term k="busur">busur listrik</Term> yang menyala di antara
              ujung <Term k="elektroda">elektroda terbungkus</Term> dan benda kerja. Busur melelehkan ujung elektroda dan
              permukaan logam induk sehingga terbentuk <Term k="kawah">kawah las</Term>. Salutan <Term k="fluks">fluks</Term>{" "}
              terbakar menjadi gas pelindung dan <Term k="terak">terak</Term> yang menjaga logam cair dari udara.
            </p>
            <div className="grid3">
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🚢</div>
                <b>Di galangan kapal</b>
                <p className="small muted" style={{ margin: 0 }}>Reparasi lambung, las gading &amp; penegar, pekerjaan di lokasi sempit dan di luar ruangan.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>✅</div>
                <b>Kelebihan</b>
                <p className="small muted" style={{ margin: 0 }}>Peralatan sederhana &amp; murah, portabel, tanpa tabung gas, bisa semua posisi, tahan angin.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>⚠️</div>
                <b>Keterbatasan</b>
                <p className="small muted" style={{ margin: 0 }}>Laju deposisi rendah, sering ganti elektroda, terak harus dibersihkan, sangat bergantung pada keterampilan juru las.</p>
              </div>
            </div>
            <StdCard id="iso-4063">
              Setiap proses las punya nomor: <b>111 = SMAW</b> (Manual Metal Arc), 135 = MAG (GMAW), 136 = FCAW berpelindung
              gas, 141 = TIG (GTAW), 311 = las oksi-asetilen. Nomor ini muncul di WPS dan sertifikat juru las.
            </StdCard>
          </Section>

          {/* 2 ------------------------------------------------------------ */}
          <Section id="dasar" num="2" title="Dasar pengelasan" lead="Welding vs brazing vs soldering, jenis sambungan, bagian las, dan posisi pengelasan." steps={["Lihat", "Bedah 3D", "Kode & Standar"]}>
            <h3>a. Welding, brazing, atau soldering?</h3>
            <p>Ketiganya menyambung logam, tetapi berbeda pada <b>apa yang mencair</b>. Geser suhunya:</p>
            <ProcessTemp />
            <StdCard id="aws-a3">
              AWS A3.0 mendefinisikan <b>brazing</b> dan <b>soldering</b> berdasarkan suhu cair logam pengisi: di atas atau
              di bawah <b>450 °C (840 °F)</b>, keduanya tanpa melelehkan logam induk. Standar yang sama juga menamai 5 jenis
              sambungan dasar dan bagian-bagian las.
            </StdCard>

            <h3 style={{ marginTop: 30 }}>b. Lima jenis sambungan dasar</h3>
            <JointsViewer />

            <h3 style={{ marginTop: 30 }}>c. Bagian-bagian las</h3>
            <p>
              Inspektur dan WPS memakai nama-nama ini. Ketuk label pada potongan las berikut. Perhatikan{" "}
              <Term k="toe">kaki las (toe)</Term>, <Term k="throat">leher (throat)</Term>, dan <Term k="haz">HAZ</Term>.
            </p>
            <AnatomyViewer />

            <h3 style={{ marginTop: 30 }}>d. Posisi pengelasan</h3>
            <p>Huruf <b>G</b> = groove (las tumpul), <b>F</b> = fillet (las sudut). Angka 1–4 menunjukkan posisi dari datar sampai atas kepala.</p>
            <PositionsViewer />
            <StdCard id="iso-6947">
              <b>1G = PA</b>, 2G = PC, 3G = PF/PG, 4G = PE · <b>1F = PA</b>, <b>2F = PB</b>, 3F = PF/PG, 4F = PD. Kode posisi
              ini tercantum di sertifikat juru las: lulus uji 3G misalnya berarti juru las kompeten untuk posisi tertentu.
            </StdCard>
          </Section>

          {/* 3 ------------------------------------------------------------ */}
          <Section id="prinsip" num="3" title="Prinsip kerja SMAW" lead="Apa yang terjadi di dalam busur? Ketuk tiap bagian diagram." steps={["Lihat", "Bedah 3D"]}>
            <ArcDiagram />
            <Callout type="tip" title="Ingat 4 fungsi fluks">
              (1) Membentuk <b>gas pelindung</b>, (2) membentuk <b>terak</b> yang melindungi &amp; memperlambat pendinginan, (3)
              <b> menstabilkan busur</b>, (4) menambah <b>unsur paduan</b> / deoksidator ke logam las.
            </Callout>
          </Section>

          {/* 4 ------------------------------------------------------------ */}
          <Section id="peralatan" num="4" title="Peralatan & rangkaian listrik" lead="Ikuti aliran arus dari mesin ke busur dan kembali lagi. Coba ganti polaritasnya." steps={["Bedah 3D", "Simulasi"]}>
            <SetupViewer />
            <Callout type="warn" title="Polaritas: SMAW berbeda dengan GTAW">
              Pada SMAW, <Term k="dcep">DCEP</Term> memberi penetrasi lebih dalam. Pada GTAW (TIG) justru <Term k="dcen">DCEN</Term>{" "}
              yang dipakai untuk baja. Jangan tertukar saat masuk modul GTAW nanti.
            </Callout>
            <h3 style={{ marginTop: 30 }}>Bongkar stang las</h3>
            <p>Model dari Blender ini bisa dibongkar. Geser slider atau tekan tombol <b>Bongkar</b>.</p>
            <HolderExplode />
          </Section>

          {/* 5 ------------------------------------------------------------ */}
          <Section id="elektroda" num="5" title="Kode elektroda (AWS A5.1)" lead="Setiap huruf dan angka di batang elektroda punya arti. Uraikan sendiri." steps={["Bedah 3D", "Kode & Standar"]}>
            <Decoder />
            <StdCard id="aws-a5-1">
              Format umum <code>E XX Y Z</code>: <b>XX</b> = kekuatan tarik minimum (ksi), <b>Y</b> = posisi, <b>YZ</b> = jenis
              salutan &amp; arus. Akhiran opsional: <code>-1</code> (ketangguhan impak), <code>H4/H8/H16</code> (batas
              hidrogen), <code>R</code> (tahan lembap).
            </StdCard>
            <StdCard id="iso-2560" />
            <Callout type="danger" title="E7018 harus kering!">
              Elektroda <Term k="lowhydrogen">hidrogen rendah</Term> (E7016/E7018) menyerap uap air dari udara. Hidrogen dari
              salutan yang lembap dapat menyebabkan <b>retak dingin</b> beberapa jam setelah dilas. Setelah kemasan dibuka,
              simpan di <b>oven pemanas (holding oven)</b>. Batas waktu di udara terbuka dan suhu pengeringan ulang
              (re-baking) mengikuti AWS D1.1 dan rekomendasi pabrik.
            </Callout>
            <StdCard id="bki" />
          </Section>

          {/* 6 ------------------------------------------------------------ */}
          <Section id="simulator" num="6" title="Simulator manik las" lead="Atur arus, panjang busur, kecepatan, dan sudut. Lihat manik terbentuk dan temukan penyebab cacat." steps={["Simulasi", "Kode & Standar"]}>
            <Simulator />
            <Callout type="info" title="Model kualitatif">
              Simulator ini menunjukkan <i>kecenderungan</i> yang dialami di bengkel, bukan perhitungan fisika eksak. Hasil
              nyata juga dipengaruhi tebal pelat, kebersihan, posisi, dan ayunan tangan.
            </Callout>
            <StdCard id="iso-6520" />
            <StdCard id="iso-5817" />
          </Section>

          {/* 7 ------------------------------------------------------------ */}
          <Section id="praktik" num="7" title="Siap praktik di bengkel" lead="Langkah kerja Tes Kompetensi 2 — SMAW: pengelasan capping pada pelat." steps={["Siap Praktik", "Kode & Standar"]}>
            <div className="grid2">
              <div>
                <h3>APD wajib</h3>
                <div className="tbl-wrap">
                  <table className="tbl">
                    <tbody>
                      <tr><td>🪖</td><td><b>Helm las</b> dengan kaca filter sesuai arus</td></tr>
                      <tr><td>🥽</td><td><b>Kacamata safety</b> di bawah helm (saat membersihkan terak &amp; menggerinda)</td></tr>
                      <tr><td>🧤</td><td><b>Sarung tangan las</b> kulit, kering</td></tr>
                      <tr><td>🧥</td><td><b>Apron / jaket las</b> kulit, pakaian katun lengan panjang</td></tr>
                      <tr><td>🥾</td><td><b>Sepatu safety</b>, celana menutupi sepatu</td></tr>
                      <tr><td>😷</td><td><b>Ventilasi / masker</b> asap las</td></tr>
                    </tbody>
                  </table>
                </div>
                <StdCard id="aws-f2-2">
                  Panduan shade untuk SMAW: <b>&lt; 60 A</b> → min. 7 · <b>60–160 A</b> → min. 8, disarankan <b>10</b> ·{" "}
                  <b>160–250 A</b> → min. 10, disarankan 12. Mulai dari shade yang gelap, lalu turunkan bila kawah tidak terlihat.
                </StdCard>
              </div>
              <div>
                <h3>Checklist pra-las</h3>
                <Checklist
                  id="smaw-pre"
                  items={[
                    "APD lengkap & dalam kondisi baik (helm, kaca filter tidak retak)",
                    "Area bebas bahan mudah terbakar; APAR tersedia",
                    "Kabel elektroda & massa tidak terkelupas; steker terkunci",
                    "Klem massa terpasang di logam bersih, dekat area las",
                    "Polaritas sesuai elektroda (mis. E7018 → DCEP)",
                    "Arus disetel sesuai diameter elektroda",
                    "Pelat bersih dari karat, cat, minyak; garis kapur dibuat",
                    "Elektroda kering (E7018 diambil dari oven)",
                    "Palu terak, sikat kawat, dan tang penjepit tersedia",
                    "Rekan kerja di sekitar terlindung tirai las",
                  ]}
                />
              </div>
            </div>
            <StdCard id="ansi-z49" />

            <h3 style={{ marginTop: 26 }}>Langkah kerja pengelasan capping pelat</h3>
            <div className="grid2">
              <div className="steps">
                {[
                  ["Persiapan bahan", "Potong & bersihkan pelat (gerinda sampai mengkilap ±20 mm dari jalur las). Buat garis panduan dengan kapur."],
                  ["Atur mesin", "Pasang steker sesuai polaritas, setel arus (mis. E6013 Ø2,6 mm → ±70–80 A). Uji dulu di pelat bekas."],
                  ["Nyalakan busur", "Gores atau ketuk di awal jalur las, lalu angkat sampai panjang busur ≈ diameter elektroda."],
                  ["Jalan & jaga busur", "Sudut tarik 10–20°, sudut kerja 90° (pelat datar). Kecepatan tetap sehingga lebar manik ±2–3× diameter elektroda."],
                  ["Sambung manik (restart)", "Bersihkan terak di ujung kawah, nyalakan ±10 mm di depan kawah, kembali ke kawah, lalu lanjutkan."],
                  ["Akhiri & isi kawah", "Di ujung jalur, berhenti sejenak atau ayun mundur untuk mengisi kawah agar tidak terjadi retak kawah (crater crack)."],
                  ["Bersihkan & periksa", "Tunggu agak dingin, buang terak dengan palu terak (pakai kacamata!), sikat kawat, lalu periksa visual."],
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
              <div>
                <StrikeAnim />
                <div className="card flat" style={{ marginTop: 14 }}>
                  <b>Rubrik Tes Kompetensi 2 — SMAW (RPS)</b>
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
                  <p className="small muted" style={{ margin: "8px 0 0" }}>K3 bernilai 20% — sama besarnya dengan teknik pengelasan!</p>
                </div>
              </div>
            </div>
          </Section>

          {/* 8 ------------------------------------------------------------ */}
          <Section id="kuis" num="8" title="Uji cepat (Kuis 3 & 4)" lead="12 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="smaw" questions={QUIZ_SMAW} title="Kuis SMAW" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div>
                <b>Modul berikutnya:</b> Welding Symbol (AWS A2.4 &amp; ISO 2553) — segera hadir.
                <div className="small muted">Lihat koleksi kartu standar kamu di halaman Peta Standar.</div>
              </div>
              <Link to="/standar" className="btn">📚 Peta Standar</Link>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
