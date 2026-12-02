import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { levelOf, onToast, useProgress } from "../lib/progress.js";

function Logo() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#131b24" stroke="#243140" />
      <path d="M14 46 L40 20" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
      <circle cx="44" cy="17" r="6" fill="#fff7d6" />
      <circle cx="44" cy="17" r="12" fill="#ff7a18" opacity=".35" />
      <path d="M10 52h44" stroke="#ff7a18" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function Toasts() {
  const [list, setList] = useState([]);
  useEffect(
    () =>
      onToast((t) => {
        setList((l) => [...l.slice(-2), t]);
        setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), 2800);
      }),
    []
  );
  return (
    <div className="toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

export default function Layout({ children }) {
  const p = useProgress();
  const lv = levelOf(p.xp);
  const loc = useLocation();
  useEffect(() => {
    if (!loc.hash) window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-in">
          <Link to="/" className="brand">
            <Logo />
            <span className="brand-name">
              Las &amp; Fabrikasi Logam
              <small>Belajar interaktif · KP 102</small>
            </span>
          </Link>
          <nav className="nav">
            <NavLink to="/" end>Beranda</NavLink>
            <NavLink to="/modul/smaw">SMAW</NavLink>
            <NavLink to="/modul/simbol">Simbol</NavLink>
            <NavLink to="/standar">Standar</NavLink>
          </nav>
          <div className="xpchip" title={`Level: ${lv.name}${lv.next ? ` · ${lv.next.min - p.xp} XP lagi ke ${lv.next.name}` : ""}`}>
            <span className="lvl">{lv.short}</span>
            <span className="t">{lv.name}</span>
            <b>{p.xp} XP</b>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="wrap">
          <p>
            Media pembelajaran mata kuliah <b>Las dan Fabrikasi Logam (KP 102)</b> — Program Studi Teknologi Rekayasa
            Konstruksi Perkapalan, Politeknik Negeri Batam.
          </p>
          <p className="small">
            Ringkasan standar disajikan untuk pengenalan; selalu rujuk dokumen standar resmi, WPS, dan datasheet pabrik
            untuk pekerjaan nyata. Model 3D dibuat dengan Blender (skrip di folder <code>blender/</code>).
          </p>
        </div>
      </footer>
      <Toasts />
    </>
  );
}
