import { useEffect, useState } from "react";

const KEY = "lfl-vt-report-v1";
const ITEMS = [
  "Retak",
  "Porositas permukaan",
  "Undercut",
  "Overlap",
  "Penguat (tinggi)",
  "Alur tidak terisi",
  "Kawah / retak kawah",
  "Spatter",
  "Arc strike",
  "Misalignment",
  "Ukuran kaki fillet",
];
const blank = {
  benda: "", juru: "", proses: "SMAW (111)", posisi: "PA (1G)", tebal: "9", mutu: "C", sambungan: "Butt V",
  rows: ITEMS.map((n) => ({ n, ukur: "", hasil: "" })),
  catatan: "", inspektur: "", tanggal: new Date().toISOString().slice(0, 10), lux: "", alat: "Bridge cam gauge, fillet gauge, senter, kaca pembesar",
};

/** Form laporan inspeksi visual — tersimpan di browser & bisa dicetak. */
export default function ReportForm() {
  const [f, setF] = useState(() => {
    try {
      return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    } catch {
      return blank;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(f));
    } catch {
      /* abaikan */
    }
  }, [f]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setRow = (i, k, v) => setF({ ...f, rows: f.rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)) });
  const anyReject = f.rows.some((r) => r.hasil === "Tolak");
  const allDone = f.rows.every((r) => r.hasil);
  const field = (label, k, w = 160) => (
    <label className="rf-field">
      <span>{label}</span>
      <input type="text" value={f[k]} onChange={set(k)} style={{ width: w }} />
    </label>
  );
  return (
    <div className="card flat print-area">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <h3 style={{ margin: 0 }}>Laporan Inspeksi Visual (VT)</h3>
        <div className="no-print" style={{ display: "flex", gap: 8 }}>
          <button className="btn sm" onClick={() => window.print()}>🖨️ Cetak / PDF</button>
          <button className="btn sm ghost" onClick={() => confirm("Kosongkan form?") && setF(blank)}>Kosongkan</button>
        </div>
      </div>
      <div className="small muted">Las &amp; Fabrikasi Logam — Politeknik Negeri Batam · acuan: ISO 17637, tingkat mutu ISO 5817</div>
      <div className="rf-grid">
        {field("No. benda uji", "benda")}
        {field("Juru las", "juru")}
        {field("Proses", "proses")}
        {field("Posisi", "posisi")}
        {field("Sambungan", "sambungan")}
        {field("Tebal (mm)", "tebal", 80)}
        {field("Tingkat mutu", "mutu", 60)}
        {field("Pencahayaan (lux)", "lux", 80)}
        {field("Alat ukur", "alat", 280)}
      </div>
      <div className="tbl-wrap" style={{ marginTop: 10 }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Pemeriksaan</th>
              <th>Hasil ukur / lokasi</th>
              <th>Keputusan</th>
            </tr>
          </thead>
          <tbody>
            {f.rows.map((r, i) => (
              <tr key={r.n}>
                <td>{r.n}</td>
                <td>
                  <input type="text" value={r.ukur} onChange={(e) => setRow(i, "ukur", e.target.value)} placeholder="mis. 0,4 mm @ 120 mm / tidak ada" style={{ width: "100%" }} />
                </td>
                <td>
                  <select value={r.hasil} onChange={(e) => setRow(i, "hasil", e.target.value)}>
                    <option value="">—</option>
                    <option>Terima</option>
                    <option>Tolak</option>
                    <option>N/A</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <label className="rf-field" style={{ marginTop: 10, display: "block" }}>
        <span>Catatan / sketsa lokasi cacat</span>
        <textarea value={f.catatan} onChange={set("catatan")} rows={3} style={{ width: "100%" }} />
      </label>
      <div className="rf-grid" style={{ marginTop: 8 }}>
        <div className="rf-field">
          <span>Kesimpulan</span>
          <b style={{ color: !allDone ? "var(--muted)" : anyReject ? "var(--bad)" : "var(--ok)" }}>
            {!allDone ? "(lengkapi semua baris)" : anyReject ? "DITOLAK — perlu perbaikan" : "DITERIMA"}
          </b>
        </div>
        {field("Inspektur", "inspektur")}
        {field("Tanggal", "tanggal", 120)}
      </div>
    </div>
  );
}
