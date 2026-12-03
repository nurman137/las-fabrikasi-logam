import { useEffect, useRef } from "react";
import { progress } from "../lib/progress.js";

/** Bagian modul: ditandai "selesai dibaca" setelah terlihat ±4 detik. */
export default function Section({ mod, id, num, title, lead, steps, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    let timer;
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.isIntersecting) timer = setTimeout(() => progress.visit(`${mod}.${id}`, title), 4000);
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [mod, id, title]);
  return (
    <section id={id} className="section" ref={ref}>
      {steps && (
        <div className="stepbar">
          {["Lihat", "Bedah 3D", "Simulasi", "Kode & Standar", "Siap Praktik", "Uji"].map((s) => (
            <span key={s} className={steps.includes(s) ? "on" : ""}>{s}</span>
          ))}
        </div>
      )}
      <div className="section-head">
        <div className="section-num">{num}</div>
        <div>
          <h2>{title}</h2>
          {lead && <p>{lead}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

