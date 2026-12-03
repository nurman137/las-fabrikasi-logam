import { Link } from "react-router-dom";
import { MODULE_NAMES, STANDARDS, STD_ORDER } from "../data/standards.js";
import { GLOSSARY } from "../data/glossary.js";
import { useProgress } from "../lib/progress.js";

export default function Standards() {
  const p = useProgress();
  const got = STD_ORDER.filter((id) => p.cards[id]).length;
  return (
    <div className="wrap" style={{ padding: "36px 0 60px" }}>
      <span className="pill std">Koleksi kartu: {got}/{STD_ORDER.length}</span>
      <h1 style={{ fontSize: "clamp(1.9rem,4vw,2.8rem)", marginTop: 12 }}>Peta Standar Pengelasan</h1>
      <p className="muted" style={{ maxWidth: 720 }}>
        Kartu standar terbuka otomatis saat kamu menemukannya di modul. Kartu yang masih terkunci ada di bagian modul yang
        belum kamu baca.
      </p>
      <div className="stdgrid" style={{ marginTop: 20 }}>
        {STD_ORDER.map((id) => {
          const s = STANDARDS[id];
          const open = p.cards[id];
          return (
            <div key={id} className={`stdtile ${open ? "" : "locked"}`}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div className="stdcard" style={{ margin: 0, padding: 0, border: 0, background: "none" }}>
                  <div className="badge" style={{ whiteSpace: "pre-line" }}>{open ? s.badge : "🔒"}</div>
                </div>
                <div>
                  <div className="mono small" style={{ color: "#ddd6fe" }}>{s.code}</div>
                  <b>{s.title}</b>
                </div>
              </div>
              {open ? (
                <>
                  <p className="small" style={{ margin: "10px 0 6px" }}>{s.what}</p>
                  <p className="small muted" style={{ margin: 0 }}>{s.why}</p>
                </>
              ) : (
                <p className="small muted" style={{ margin: "10px 0 0" }}>
                  Temukan di <Link to={`/modul/${s.module}`}>modul {MODULE_NAMES[s.module]}</Link> bagian “{s.section}”.
                </p>
              )}
            </div>
          );
        })}
      </div>

      <h2 style={{ marginTop: 50 }}>Glosarium Indonesia ↔ English</h2>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>English</th>
              <th>Penjelasan</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(GLOSSARY)
              .sort((a, b) => a.en.localeCompare(b.en))
              .map((g) => (
                <tr key={g.en}>
                  <td style={{ whiteSpace: "nowrap" }}><b>{g.en}</b></td>
                  <td>{g.id}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="small muted" style={{ marginTop: 20 }}>
        Ringkasan ini untuk pengenalan dan tidak menggantikan dokumen standar resmi. Gunakan edisi standar yang berlaku
        dan dokumen proyek (WPS, aturan klas) untuk pekerjaan nyata.
      </p>
    </div>
  );
}
