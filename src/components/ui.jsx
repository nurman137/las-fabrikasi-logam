import { useEffect, useRef, useState } from "react";
import { GLOSSARY } from "../data/glossary.js";
import { STANDARDS } from "../data/standards.js";
import { progress, useProgress } from "../lib/progress.js";

/** Istilah dengan pop-up glosarium (ID ↔ EN). */
export function Term({ k, children }) {
  const [open, setOpen] = useState(false);
  const g = GLOSSARY[k];
  if (!g) return children;
  return (
    <span
      className="term"
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={() => setOpen((o) => !o)}
    >
      {children}
      {open && (
        <span className="term-pop" role="tooltip">
          <b>{g.en}</b>
          <i>EN</i>
          {g.id}
        </span>
      )}
    </span>
  );
}

export function Callout({ type = "tip", icon, title, children }) {
  const ic = icon || { tip: "💡", warn: "⚠️", danger: "⛔", info: "📘" }[type];
  return (
    <div className={`callout ${type}`}>
      <div className="ic" aria-hidden="true">{ic}</div>
      <div>
        {title && <b>{title}</b>}
        {title && <br />}
        {children}
      </div>
    </div>
  );
}

/** Kartu standar: otomatis "terbuka" (masuk koleksi) saat terlihat di layar. */
export function StdCard({ id, children }) {
  const s = STANDARDS[id];
  const ref = useRef();
  const p = useProgress();
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (progress.unlockCard(id, s.code)) setFresh(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id]);
  if (!s) return null;
  return (
    <aside className="stdcard" ref={ref}>
      <div className="badge" style={{ whiteSpace: "pre-line" }}>{s.badge}</div>
      <div>
        <span className="pill std">Kartu Standar</span>
        <h4 style={{ marginTop: 6 }}>
          {s.title} <span className="code">· {s.code}</span>
        </h4>
        <p>{children || s.what}</p>
        <p className="small muted" style={{ marginTop: 4 }}>Mengapa penting? {s.why}</p>
      </div>
      {fresh && p.cards[id] && <span className="pill ok new">Baru!</span>}
    </aside>
  );
}

export function Seg({ options, value, onChange, label }) {
  return (
    <div className="seg" role="tablist" aria-label={label}>
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const l = typeof o === "string" ? o : o.label;
        return (
          <button key={v} role="tab" aria-selected={value === v} className={value === v ? "on" : ""} onClick={() => onChange(v)}>
            {l}
          </button>
        );
      })}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, unit = "", onChange, scale, help }) {
  return (
    <div className="slider">
      <div className="slider-top">
        <label>{label}</label>
        <b>
          {value}
          {unit}
        </b>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} />
      {scale && (
        <div className="slider-scale">
          {scale.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      )}
      {help && <div className="small muted">{help}</div>}
    </div>
  );
}
