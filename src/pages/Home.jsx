import { Link } from "react-router-dom";
import Stage from "../three/Stage.jsx";
import HeroWeld from "../three/HeroWeld.jsx";
import { MODULES } from "../data/modules.js";
import { STD_ORDER } from "../data/standards.js";
import { levelOf, useProgress } from "../lib/progress.js";

export default function Home() {
  const p = useProgress();
  const lv = levelOf(p.xp);
  const cards = Object.keys(p.cards).length;
  return (
    <>
      <section className="hero">
        <div className="hero-canvas">
          <Stage
            height="100%"
            camera={{ position: [0.16, 0.2, 0.52], fov: 34 }}
            target={[-0.08, 0.1, 0]}
            controls
            shadow={false}
            minDistance={0.12}
            maxDistance={0.9}
          >
            <HeroWeld />
          </Stage>
        </div>
        <div className="hero-shade" />
        <div className="wrap hero-content">
          <span className="pill molten">Mata Kuliah KP 102 · Semester 1</span>
          <h1 style={{ marginTop: 14 }}>
            Belajar <span className="glow">Las &amp; Fabrikasi Logam</span>
            <br />
            dengan 3D &amp; simulasi
          </h1>
          <p className="hero-lead">
            Lihat busur menyala, bongkar peralatan dalam 3D, uraikan kode elektroda, dan coba sendiri mengatur arus
            pada simulator manik las — sebelum masuk bengkel.
          </p>
          <div className="hero-badges">
            <span className="pill arc">Model 3D Blender</span>
            <span className="pill std">AWS · ISO · BKI</span>
            <span className="pill">Kuis &amp; XP</span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link to="/modul/smaw" className="btn primary">⚡ Mulai Modul SMAW</Link>
            <Link to="/standar" className="btn">📚 Peta Standar</Link>
          </div>
          <div className="scroll-cue">
            <i /> Geser layar untuk memutar sudut pandang
          </div>
        </div>
      </section>

      <section className="wrap" style={{ padding: "30px 0 10px" }}>
        <div className="card flat" style={{ display: "flex", justifyContent: "space-between", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
          <div className="stat-row">
            <div>
              <b>{p.xp}</b>
              <span>XP terkumpul</span>
            </div>
            <div>
              <b>{lv.name}</b>
              <span>Level kamu</span>
            </div>
            <div>
              <b>
                {cards}/{STD_ORDER.length}
              </b>
              <span>Kartu standar</span>
            </div>
            <div>
              <b>{p.quiz.smaw ? `${p.quiz.smaw}/12` : "–"}</b>
              <span>Skor terbaik kuis SMAW</span>
            </div>
          </div>
          <div style={{ minWidth: 220, flex: "0 1 300px" }}>
            <div className="small muted">
              {lv.next ? `${lv.next.min - p.xp} XP lagi menuju ${lv.next.name}` : "Level tertinggi tercapai!"}
            </div>
            <div className="toc">
              <div className="progress">
                <div style={{ width: `${Math.round(lv.pct * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ padding: "30px 0" }}>
        <h2>Peta Modul</h2>
        <p className="muted">Urutan modul mengikuti RPS. Setiap modul: Lihat → Bedah 3D → Simulasi → Kode &amp; Standar → Siap Praktik → Uji Cepat.</p>
        <div className="modgrid">
          {MODULES.map((m) =>
            m.live ? (
              <Link key={m.id} to={`/modul/${m.id}`} className="modcard live">
                <div className="ic">{m.icon}</div>
                <div className="wk">{m.week} · CPMK {m.cpmk}</div>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
                <span className="pill molten">Buka modul →</span>
              </Link>
            ) : (
              <div key={m.id} className="modcard soon" aria-disabled="true">
                <div className="ic">{m.icon}</div>
                <div className="wk">{m.week} · CPMK {m.cpmk}</div>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
                <span className="pill">Segera hadir</span>
              </div>
            )
          )}
        </div>
      </section>
    </>
  );
}
