import { progress, useProgress } from "../lib/progress.js";

export default function Checklist({ id, items }) {
  const p = useProgress();
  const done = items.filter((_, k) => p.checks[`${id}.${k}`]).length;
  return (
    <div className="card flat">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <b>
          Checklist sebelum menyalakan busur ({done}/{items.length})
        </b>
        <button className="btn sm ghost" onClick={() => window.print()}>🖨️ Cetak</button>
      </div>
      <div style={{ marginTop: 8 }}>
        {items.map((it, k) => {
          const key = `${id}.${k}`;
          const on = !!p.checks[key];
          return (
            <label key={key} className={`check ${on ? "done" : ""}`}>
              <input type="checkbox" checked={on} onChange={(e) => progress.check(key, e.target.checked)} />
              <span>{it}</span>
            </label>
          );
        })}
      </div>
      {done === items.length && <div className="pill ok" style={{ marginTop: 8 }}>✔ Semua siap — aman untuk mulai mengelas</div>}
    </div>
  );
}
