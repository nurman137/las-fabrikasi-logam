import { Link } from "react-router-dom";
import { Callout, StdCard } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import Checklist from "../../components/Checklist.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import { HotspotViewer } from "../../components/HotspotViewer.jsx";
import { QUIZ_POTONG } from "../../data/quiz-k3potong.js";
import { CutSim, FlameSim, LightingOrder, PlasmaPrinciple } from "./CutParts.jsx";

const TOC = [
  ["kenalan", "Metode pemotongan"],
  ["peralatan", "Peralatan oxy-fuel 3D"],
  ["torch", "Torch potong"],
  ["nyala", "Jenis nyala"],
  ["menyalakan", "Menyalakan dengan aman"],
  ["simulator", "Simulator potong"],
  ["plasma", "Plasma cutting"],
  ["gouging", "Gouging"],
  ["praktik", "Siap praktik (TK 1)"],
  ["kuis", "Uji cepat"],
];

const SET = {
  HS_O2: ["Tabung oksigen", "Tekanan sangat tinggi (± 150–200 bar penuh). Oksigen bukan bahan bakar, tetapi membuat apa pun terbakar sangat hebat — jangan ada minyak/oli di regulator & sambungan oksigen."],
  HS_C2H2: ["Tabung asetilen", "Berisi bahan berpori & aseton tempat asetilen larut — tabung HARUS tegak. Tekanan kerja jangan melebihi ± 1 bar."],
  HS_RegO2: ["Regulator oksigen", "Dua manometer: tekanan isi tabung & tekanan kerja. Putar sekrup pengatur searah jarum jam untuk menaikkan tekanan kerja."],
  HS_RegC2H2: ["Regulator asetilen", "Skala tekanan kerja kecil (batas merah ± 1 bar). Sambungan bahan bakar umumnya berulir kiri (ada takik pada mur)."],
  HS_Flashback: ["Flashback arrestor", "Penahan nyala balik + check valve. Wajib di kedua regulator (dan dianjurkan juga di torch)."],
  HS_Selang: ["Selang kembar", "Biru = oksigen, merah = bahan bakar. Periksa retak/bocor dengan air sabun — jangan dengan api!"],
  HS_Troli: ["Troli tabung", "Tabung dirantai pada troli agar tidak jatuh dan mudah dipindahkan."],
  HS_Torch: ["Torch potong", "Digantung pada kait saat tidak dipakai — jangan diletakkan di lantai dalam keadaan menyala."],
};
const TORCH = {
  HS_KatupO2: ["Katup oksigen (biru)", "Membuka oksigen ke torch. Pada torch dengan attachment potong, katup ini dibuka penuh dan nyala preheat diatur dengan katup preheat."],
  HS_KatupAsetilen: ["Katup asetilen (merah)", "Dibuka sedikit lebih dulu untuk menyalakan nyala."],
  HS_Gagang: ["Gagang", "Badan torch tempat kedua gas masuk."],
  HS_KatupPreheat: ["Katup oksigen preheat", "Mengatur oksigen untuk nyala pemanasan awal → setel nyala netral."],
  HS_TuasOksigen: ["Tuas oksigen potong", "Ditekan setelah baja mencapai merah terang: melepaskan pancaran oksigen murni yang membakar & meniup baja."],
  HS_PipaCampuran: ["Pipa gas", "Pipa campuran gas preheat & pipa oksigen potong menuju kepala torch."],
  HS_Tip: ["Tip potong (nozzle)", "Ukuran tip dipilih berdasarkan tebal pelat (lihat tabel pabrikan). Bersihkan lubang dengan pembersih tip, bukan kawat sembarang."],
  HS_LubangPotong: ["Lubang preheat & oksigen potong", "Lingkaran lubang kecil = nyala preheat. Lubang tengah = oksigen potong. Lubang tersumbat → nyala tidak rata & potongan buruk."],
};
const PLASMA = {
  HS_Elektroda: ["Elektroda", "Tembaga dengan sisipan hafnium (titik gelap). Sisipan terkikis bertahap — ganti bila lubangnya ± 1,5 mm atau lebih dalam."],
  HS_SwirlRing: ["Swirl ring", "Memutar aliran gas agar plasma stabil di tengah & mendinginkan elektroda."],
  HS_Nozzle: ["Nozzle", "Lubang kecil yang menyempitkan busur menjadi pancaran plasma. Ukuran nozzle harus sesuai arus. Lubang lonjong/aus → potongan miring & lebar."],
  HS_RetainingCap: ["Retaining cap", "Mengikat semua komponen habis pakai pada torch."],
  HS_Shield: ["Shield / drag cup", "Melindungi nozzle dari percikan; beberapa jenis memungkinkan torch diseret menempel di pelat (drag cutting)."],
  HS_BadanTorch: ["Badan torch", "Pelatuk biasanya punya pengaman. Selalu matikan sumber daya sebelum mengganti komponen habis pakai."],
};

export default function PotongModule() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap" style={{ padding: "26px 0" }}>
          <Link to="/modul" className="small">← Peta modul</Link>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
            <span className="pill molten">Minggu 2–3</span>
            <span className="pill">CPMK 2 · Tes Kompetensi 1</span>
            <span className="pill std">ISO 4063 · 81 / 83 · ISO 9013</span>
          </div>
          <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
            Pemotongan <span style={{ color: "var(--molten2)" }}>Logam</span>
          </h1>
          <p className="muted" style={{ fontSize: "1.05rem", maxWidth: 760 }}>
            Setiap konstruksi kapal dimulai dari memotong pelat. Pelajari pemotongan mekanik, oxy-fuel, plasma, dan gouging
            — cara kerja, peralatan, penyetelan, dan cara membaca mutu tepi potong.
          </p>
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="potong" toc={TOC} quizLen={QUIZ_POTONG.length} />
        <div>
          <Section mod="potong" id="kenalan" num="1" title="Metode pemotongan logam" lead="Pilih metode berdasarkan material, tebal, presisi, dan biaya." steps={["Lihat", "Kode & Standar"]}>
            <div className="stdgrid">
              {[
                ["⚙️", "Mekanik", "Gerinda potong, gergaji pita, mesin geser (shear), punch. Tanpa daerah panas; cocok untuk profil & pelat tipis."],
                ["🔥", "Oxy-fuel (ISO 81)", "Baja karbon tebal, peralatan portabel tanpa listrik. Bahan bakar: asetilen, propana, LPG."],
                ["⚡", "Plasma (ISO 83)", "Semua logam konduktif, cepat pada pelat tipis–sedang, daerah panas sempit. Manual atau CNC."],
                ["🪚", "Gouging (ISO 86/87/88)", "Membuat alur: membuang las cacat, back gouging akar. Carbon arc, plasma, atau oxy gouging."],
              ].map(([ic, t, d]) => (
                <div key={t} className="stdtile">
                  <div style={{ fontSize: "1.8rem" }}>{ic}</div>
                  <b>{t}</b>
                  <p className="small muted" style={{ margin: "4px 0 0" }}>{d}</p>
                </div>
              ))}
            </div>
            <StdCard id="iso-4063">Kelompok 8 — pemotongan & gouging: 81 pemotongan nyala (oxy-fuel), 83 pemotongan plasma, 84 laser, 86 gouging nyala, 87 gouging busur (carbon arc), 88 gouging plasma.</StdCard>
          </Section>

          <Section mod="potong" id="peralatan" num="2" title="Peralatan oxy-fuel (3D)" lead="Set tabung, regulator, flashback arrestor, dan selang pada troli — model Blender." steps={["Bedah 3D"]}>
            <HotspotViewer file="oxyfuel_set.glb" info={SET} first="HS_Flashback" camera={{ position: [1.25, 1.3, 2.1], fov: 34 }} target={[0, 0.72, 0]} height={460} shadowY={-0.005} />
          </Section>

          <Section mod="potong" id="torch" num="3" title="Bedah torch potong" lead="Lihat lubang preheat & oksigen potong di ujung tip." steps={["Bedah 3D"]}>
            <HotspotViewer file="cutting_torch.glb" info={TORCH} first="HS_LubangPotong" camera={{ position: [0.46, 0.12, 0.38], fov: 34 }} target={[0.26, -0.01, 0]} height={380} shadowY={-0.1} />
          </Section>

          <Section mod="potong" id="nyala" num="4" title="Jenis nyala oksi-asetilen" lead="Geser katup oksigen dan perhatikan bentuk kerucut dalam." steps={["Simulasi"]}>
            <FlameSim />
          </Section>

          <Section mod="potong" id="menyalakan" num="5" title="Menyalakan torch dengan aman" lead="Susun urutan langkah yang benar." steps={["Simulasi", "Siap Praktik"]}>
            <LightingOrder />
          </Section>

          <Section mod="potong" id="simulator" num="6" title="Simulator potong oxy-fuel" lead="Atur kecepatan, jarak tip, nyala preheat, dan tekanan oksigen. Lihat bentuk tepi potong." steps={["Simulasi", "Kode & Standar"]}>
            <CutSim />
            <StdCard id="iso-9013" />
          </Section>

          <Section mod="potong" id="plasma" num="7" title="Plasma cutting" lead="Prinsip busur pilot & busur dipindah, lalu bongkar komponen habis pakai torch." steps={["Lihat", "Bedah 3D"]}>
            <PlasmaPrinciple />
            <h3 style={{ marginTop: 24 }}>Komponen habis pakai torch plasma</h3>
            <HotspotViewer file="plasma_torch.glb" info={PLASMA} first="HS_Nozzle" explode camera={{ position: [0.13, -0.03, 0.3], fov: 34 }} target={[0.02, -0.08, 0]} height={420} shadowY={-0.35} />
            <Callout type="tip" title="Bengkel ini (RPS): manual plasma & CNC plasma">
              Pada plasma manual, jaga jarak/sudut tegak dan kecepatan stabil (pakai mistar/pemandu). Pada CNC, program
              mengatur kecepatan & tinggi torch; operator memeriksa komponen habis pakai dan mutu potongan.
            </Callout>
          </Section>

          <Section mod="potong" id="gouging" num="8" title="Gouging" lead="Membuat alur — bukan memotong tembus." steps={["Lihat"]}>
            <div className="grid3">
              <div className="card flat"><b>Air carbon arc gouging</b><p className="small muted" style={{ margin: 0 }}>Elektroda karbon berlapis tembaga + udara tekan yang meniup logam cair. Sangat bising & banyak asap — pelindung telinga wajib.</p></div>
              <div className="card flat"><b>Plasma gouging</b><p className="small muted" style={{ margin: 0 }}>Nozzle khusus gouging, torch dimiringkan ± 30–45°. Lebih bersih & tidak menambah karbon.</p></div>
              <div className="card flat"><b>Penggunaan di galangan</b><p className="small muted" style={{ margin: 0 }}>Back gouging akar butt joint sebelum las sisi kedua; membuang cacat las untuk diperbaiki.</p></div>
            </div>
          </Section>

          <Section mod="potong" id="praktik" num="9" title="Siap praktik — Tes Kompetensi 1" lead="Operasional alat potong oxy-fuel & plasma." steps={["Siap Praktik"]}>
            <div className="grid2">
              <Checklist
                id="potong-pre"
                items={[
                  "APD: kacamata las shade 3–6 (oxy-fuel) / helm atau kacamata sesuai arus (plasma), sarung tangan, apron, sepatu",
                  "Area bebas bahan mudah terbakar; APAR siap",
                  "Tabung tegak & dirantai; flashback arrestor terpasang",
                  "Uji kebocoran dengan air sabun",
                  "Tip/nozzle sesuai tebal pelat & bersih",
                  "Garis potong ditandai (penggores/kapur), pelat ditopang agar potongan jatuh aman",
                  "Plasma: udara tekan kering, klem massa terpasang, komponen habis pakai baik",
                ]}
              />
              <div className="card flat">
                <b>Rubrik Tes Kompetensi 1 — Pemotongan logam (RPS)</b>
                <div className="tbl-wrap" style={{ marginTop: 8 }}>
                  <table className="tbl">
                    <tbody>
                      <tr><td>K3</td><td>20%</td></tr>
                      <tr className="hl"><td>Pengaturan alat</td><td>30%</td></tr>
                      <tr className="hl"><td>Teknik pemotongan</td><td>30%</td></tr>
                      <tr><td>Hasil potong</td><td>10%</td></tr>
                      <tr><td>Kemampuan penyampaian</td><td>10%</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="small muted" style={{ margin: "8px 0 0" }}>Bahan (RPS): oxy-fuel cutting, manual plasma, CNC plasma; oksigen & asetilen.</p>
              </div>
            </div>
          </Section>

          <Section mod="potong" id="kuis" num="10" title="Uji cepat (Kuis 2)" lead="12 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="potong" questions={QUIZ_POTONG} title="Kuis Pemotongan Logam" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div><b>Modul berikutnya:</b> SMAW — dasar pengelasan &amp; las busur elektroda.</div>
              <Link to="/modul/smaw" className="btn primary">⚡ SMAW →</Link>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
