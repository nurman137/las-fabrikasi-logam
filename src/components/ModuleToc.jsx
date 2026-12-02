import { useEffect, useState } from "react";
import { useProgress } from "../lib/progress.js";

/** Daftar isi modul dengan penanda bagian yang sudah dibaca. */
export default function ModuleToc({ mod, toc, quizLen, extra }) {
  const p = useProgress();
  const [act, setAct] = useState(toc[0][0]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAct(e.target.id)), {
      rootMargin: "-40% 0px -55% 0px",
    });
    toc.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [toc]);
  const key = (id) => `${mod}.${id}`;
  const done = toc.filter(([id]) => p.visited[key(id)]).length;
  return (
    <nav className="toc" aria-label="Daftar isi modul">
      <div className="small muted">Progres modul</div>
      <div className="progress">
        <div style={{ width: `${(done / toc.length) * 100}%` }} />
      </div>
      <ol>
        {toc.map(([id, t], i) => (
          <li key={id}>
            <a
              href={`#/modul/${mod}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
              }}
              className={`${act === id ? "active" : ""} ${p.visited[key(id)] ? "done" : ""}`}
            >
              <span className="dot">{p.visited[key(id)] ? "✓" : i + 1}</span>
              {t}
            </a>
          </li>
        ))}
      </ol>
      <div className="small muted" style={{ marginTop: 14 }}>
        Kuis terbaik: <b>{p.quiz[mod] ?? "–"}</b>/{quizLen}
        {extra && (
          <>
            <br />
            {extra(p)}
          </>
        )}
      </div>
    </nav>
  );
}
