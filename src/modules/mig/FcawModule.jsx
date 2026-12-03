import { Link } from "react-router-dom";
import { Callout, StdCard } from "../../components/ui.jsx";
import Quiz from "../../components/Quiz.jsx";
import Checklist from "../../components/Checklist.jsx";
import ModuleToc from "../../components/ModuleToc.jsx";
import Section from "../../components/Section.jsx";
import Stage from "../../three/Stage.jsx";
import GltfModel from "../../three/GltfModel.jsx";
import { QUIZ_FCAW } from "../../data/quiz-mig.js";
import { MigSetupViewer, WiresViewer } from "./MigViewers.jsx";
import WireDecoder from "./WireDecoder.jsx";
import MigSim from "./MigSim.jsx";

const TOC = [
  ["kenalan", "Kenalan dengan FCAW"],
  ["kawat", "Kawat berinti fluks"],
  ["jenis", "FCAW-G vs FCAW-S"],
  ["peralatan", "Peralatan & polaritas"],
  ["teknik", "Teknik: drag!"],
  ["simulator", "Simulator FCAW"],
  ["praktik", "Siap praktik"],
  ["kuis", "Uji cepat"],
];

export default function FcawModule() {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid2" style={{ alignItems: "center", padding: "26px 0" }}>
          <div>
            <Link to="/modul" className="small">← Peta modul</Link>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
              <span className="pill molten">Minggu 13</span>
              <span className="pill">CPMK 7</span>
              <span className="pill std">ISO 4063 · 136 / 114</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.9rem,4vw,3rem)" }}>
              Flux Cored <span style={{ color: "var(--molten2)" }}>Arc</span> Welding
            </h1>
            <p className="muted" style={{ fontSize: "1.05rem" }}>
              FCAW memakai mesin seperti MIG, tetapi kawatnya berbentuk pipa berisi fluks. Hasilnya adalah gabungan
              produktivitas GMAW dan perlindungan fluks SMAW. Proses ini sangat populer di galangan kapal untuk las fillet
              semua posisi.
            </p>
            <div className="small muted">⏱ ±50 menit · 8 bagian · 10 soal kuis</div>
          </div>
          <div style={{ position: "relative" }}>
            <Stage height={280} camera={{ position: [0.1, 0.06, 0.13], fov: 34 }} target={[0.07, 0, 0]} autoRotate minDistance={0.04} maxDistance={0.5} shadowY={-0.01}>
              <GltfModel file="wires.glb" />
            </Stage>
            <span className="stage-hint">Kawat solid vs kawat berinti fluks — model Blender</span>
          </div>
        </div>
      </div>

      <div className="wrap mod">
        <ModuleToc mod="fcaw" toc={TOC} quizLen={QUIZ_FCAW.length} />
        <div>
          <Section mod="fcaw" id="kenalan" num="1" title="Kenalan dengan FCAW" lead="Mesin seperti GMAW, perlindungan seperti SMAW." steps={["Lihat", "Kode & Standar"]}>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th></th><th>SMAW</th><th>FCAW</th><th>GMAW</th></tr></thead>
                <tbody>
                  <tr><td>Pengisi</td><td>Batang elektroda</td><td><b>Kawat tubular berinti fluks</b></td><td>Kawat solid</td></tr>
                  <tr><td>Pelindung</td><td>Fluks</td><td><b>Fluks (+ gas pada FCAW-G)</b></td><td>Gas</td></tr>
                  <tr><td>Terak</td><td>Tebal</td><td><b>Ada, tipis–sedang</b></td><td>Hampir tidak ada</td></tr>
                  <tr><td>Deposisi</td><td>Rendah</td><td><b>Tinggi</b></td><td>Tinggi</td></tr>
                  <tr><td>Semua posisi</td><td>Ya</td><td><b>Ya (E71T-…)</b>, deposisi tetap tinggi</td><td>Short circuit/pulsa</td></tr>
                  <tr><td>Angin</td><td>Tahan</td><td><b>FCAW-S tahan</b>, FCAW-G sensitif</td><td>Sensitif</td></tr>
                </tbody>
              </table>
            </div>
            <StdCard id="iso-4063">136 = FCAW dengan gas aktif (FCAW-G) · 114 = FCAW self-shielded (FCAW-S) · 135 = MAG kawat solid.</StdCard>
          </Section>

          <Section mod="fcaw" id="kawat" num="2" title="Kawat berinti fluks" lead="Bedah kawatnya, lalu uraikan kodenya." steps={["Bedah 3D", "Kode & Standar"]}>
            <WiresViewer />
            <div style={{ marginTop: 20 }}>
              <WireDecoder initial="E71T-1C" filter={(c) => c.includes("T")} />
            </div>
            <StdCard id="aws-a5-20" />
            <Callout type="warn" title="Kawat “E70T Ø0,9 mm” di daftar bahan RPS">
              Kode lengkapnya (mis. E71T-11, E70T-4, atau E71T-1C) tertera di label spool. Baca label sebelum praktik — angka
              setelah T menentukan perlu gas atau tidak, dan polaritasnya.
            </Callout>
          </Section>

          <Section mod="fcaw" id="jenis" num="3" title="FCAW-G vs FCAW-S" lead="Dengan gas atau tanpa gas?" steps={["Lihat"]}>
            <div className="grid2">
              <div className="card flat">
                <span className="pill std">ISO 136 · FCAW-G</span>
                <h3 style={{ marginTop: 8 }}>Gas-shielded (E71T-1C/-1M)</h3>
                <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                  <li>Gas CO₂ atau Ar/CO₂ + fluks</li>
                  <li>Polaritas <b>DCEP</b></li>
                  <li>Busur halus, spatter sedikit, terak mudah lepas</li>
                  <li>Ketangguhan baik — umum di galangan (di dalam bengkel/blok)</li>
                </ul>
              </div>
              <div className="card flat">
                <span className="pill molten">ISO 114 · FCAW-S</span>
                <h3 style={{ marginTop: 8 }}>Self-shielded (E71T-11, E71T-8)</h3>
                <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                  <li><b>Tanpa tabung gas</b> — fluks menghasilkan gas sendiri</li>
                  <li>Umumnya <b>DCEN</b> (T-7, T-8, T-11)</li>
                  <li>Tahan angin, peralatan ringkas — cocok untuk lapangan/erection</li>
                  <li>Asap lebih banyak; stickout lebih panjang (± 15–25 mm)</li>
                </ul>
              </div>
            </div>
          </Section>

          <Section mod="fcaw" id="peralatan" num="4" title="Peralatan & polaritas" lead="Mesinnya sama dengan GMAW. Ganti mode proses untuk melihat perbedaannya." steps={["Bedah 3D"]}>
            <MigSetupViewer process="FCAW" />
            <Callout type="tip" title="Ganti dari GMAW ke FCAW">
              (1) Ganti spool kawat, (2) ganti <b>drive roll</b> ke alur V bergerigi (knurled), (3) ganti contact tip sesuai
              diameter, (4) cek polaritas menurut kode kawat, (5) FCAW-S: tutup tabung gas.
            </Callout>
          </Section>

          <Section mod="fcaw" id="teknik" num="5" title="Teknik: “if there's slag, you drag”" lead="Proses yang menghasilkan terak dilas dengan sudut tarik." steps={["Lihat", "Siap Praktik"]}>
            <div className="grid3">
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>↖️</div>
                <b>Sudut tarik 10–20°</b>
                <p className="small muted" style={{ margin: 0 }}>Torch condong ke belakang, ujung kawat menunjuk ke manik yang sudah jadi. Terak tertinggal di belakang kawah.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>📏</div>
                <b>Stickout lebih panjang</b>
                <p className="small muted" style={{ margin: 0 }}>FCAW-G ± 15–20 mm, FCAW-S ± 20–25 mm (lihat label kawat). Stickout memanaskan awal kawat & fluks.</p>
              </div>
              <div className="card flat">
                <div style={{ fontSize: "1.6rem" }}>🧹</div>
                <b>Bersihkan terak</b>
                <p className="small muted" style={{ margin: 0 }}>Seperti SMAW: buang terak setiap pass sebelum pass berikutnya.</p>
              </div>
            </div>
          </Section>

          <Section mod="fcaw" id="simulator" num="6" title="Simulator FCAW" lead="Coba dorong torch dan lihat apa yang terjadi. Bandingkan FCAW-G dan FCAW-S." steps={["Simulasi"]}>
            <MigSim proc="fcaw" />
          </Section>

          <Section mod="fcaw" id="praktik" num="7" title="Siap praktik" lead="Checklist sebelum mengelas dengan FCAW." steps={["Siap Praktik"]}>
            <Checklist
              id="fcaw-pre"
              items={[
                "APD lengkap + ventilasi (asap FCAW lebih banyak)",
                "Kode kawat dibaca di label spool",
                "Drive roll knurled, tekanan secukupnya (kawat tidak pipih)",
                "Polaritas sesuai kode kawat (T-1: DCEP, T-11: DCEN)",
                "FCAW-G: debit gas ± 15–20 L/min; FCAW-S: tanpa gas",
                "Stickout sesuai label kawat",
                "Sudut tarik 10–20°",
                "Palu terak & sikat kawat tersedia",
              ]}
            />
            <p className="small muted" style={{ marginTop: 10 }}>Tes Kompetensi 4 (FCAW &amp; GMAW) dan rubriknya ada di modul <Link to="/modul/gmaw">GMAW</Link>.</p>
          </Section>

          <Section mod="fcaw" id="kuis" num="8" title="Uji cepat (Kuis 6)" lead="10 soal. Setiap jawaban benar memberi 10 XP." steps={["Uji"]}>
            <Quiz id="fcaw" questions={QUIZ_FCAW} title="Kuis FCAW" />
            <div className="card flat" style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <div><b>Modul berikutnya:</b> GMAW — Gas Metal Arc Welding.</div>
              <Link to="/modul/gmaw" className="btn primary">🔵 GMAW →</Link>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
