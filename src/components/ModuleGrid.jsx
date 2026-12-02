import { Link } from "react-router-dom";
import { MODULES } from "../data/modules.js";
import { useProgress } from "../lib/progress.js";

export default function ModuleGrid() {
  const p = useProgress();
  return (
    <div className="modgrid">
          {MODULES.map((m) =>
            m.live ? (
              <Link key={m.id} to={`/modul/${m.id}`} className="modcard live">
                <div className="ic">{m.icon}</div>
                <div className="wk">{m.week} · CPMK {m.cpmk}</div>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
                <span className="pill molten">{p.quiz[m.id] ? `Skor kuis ${p.quiz[m.id]} · buka lagi →` : "Buka modul →"}</span>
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
  );
}
