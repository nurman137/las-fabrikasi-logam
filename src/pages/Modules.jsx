import ModuleGrid from "../components/ModuleGrid.jsx";

export default function Modules() {
  return (
    <div className="wrap" style={{ padding: "36px 0 60px" }}>
      <h1 style={{ fontSize: "clamp(1.9rem,4vw,2.8rem)" }}>Peta Modul</h1>
      <p className="muted" style={{ maxWidth: 720 }}>
        Urutan modul mengikuti RPS Las &amp; Fabrikasi Logam (KP 102). Modul yang belum tersedia akan menyusul.
      </p>
      <ModuleGrid />
    </div>
  );
}
