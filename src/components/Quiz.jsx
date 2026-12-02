import { useState } from "react";
import { progress } from "../lib/progress.js";

export default function Quiz({ id, questions, title = "Uji Cepat" }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]);
  const done = answers.length === questions.length && picked === null;
  const score = answers.filter(Boolean).length;

  const q = questions[i];
  const choose = (k) => {
    if (picked !== null) return;
    setPicked(k);
  };
  const next = () => {
    const ok = picked === q.a;
    const all = [...answers, ok];
    setAnswers(all);
    setPicked(null);
    if (i + 1 < questions.length) setI(i + 1);
    else progress.quizResult(id, all.filter(Boolean).length, questions.length);
  };
  const restart = () => {
    setI(0);
    setPicked(null);
    setAnswers([]);
  };

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="card center">
        <div style={{ fontSize: "3rem" }}>{pct >= 80 ? "🏅" : pct >= 60 ? "👍" : "🔁"}</div>
        <h3>
          Skor kamu: {score}/{questions.length} ({pct}%)
        </h3>
        <p className="muted">
          {pct >= 80
            ? "Mantap! Kamu siap untuk tes kompetensi SMAW."
            : pct >= 60
            ? "Sudah baik. Ulangi bagian yang masih salah, lalu coba lagi."
            : "Pelajari lagi materi di atas, lalu coba kuis ini sekali lagi."}
        </p>
        <button className="btn primary" onClick={restart}>Ulangi kuis</button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="quiz-bar" aria-hidden="true">
        {questions.map((_, k) => (
          <i key={k} className={k < answers.length ? (answers[k] ? "r" : "w") : k === i ? "c" : ""} />
        ))}
      </div>
      <div className="small muted">
        {title} · Soal {i + 1} dari {questions.length}
        {q.std && <span className="pill std" style={{ marginLeft: 8 }}>{q.std}</span>}
      </div>
      <div className="quiz-q">{q.q}</div>
      <div className="quiz-opts">
        {q.opts.map((o, k) => (
          <button
            key={k}
            className={`quiz-opt ${picked !== null && k === q.a ? "right" : ""} ${picked === k && k !== q.a ? "wrong" : ""}`}
            disabled={picked !== null}
            onClick={() => choose(k)}
          >
            {String.fromCharCode(65 + k)}. {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className={`callout ${picked === q.a ? "tip" : "warn"}`} style={{ marginBottom: 0 }}>
          <div className="ic">{picked === q.a ? "✅" : "❌"}</div>
          <div>
            <b>{picked === q.a ? "Benar!" : "Belum tepat."}</b> {q.why}
            <div style={{ marginTop: 10 }}>
              <button className="btn primary sm" onClick={next}>
                {i + 1 < questions.length ? "Soal berikutnya →" : "Lihat hasil"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
