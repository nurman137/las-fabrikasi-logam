import { useState } from "react";
import { AMPS, COMMON, parseElectrode } from "../../data/electrodes.js";
import { ELECTRODE_INFO, ElectrodeViewer } from "../../three/viewers.jsx";

/** Dekoder kode elektroda AWS A5.1 interaktif + model 3D elektroda. */
export default function Decoder() {
  const [raw, setRaw] = useState("E7018");
  const [part, setPart] = useState("str");
  const [hs, setHs] = useState("HS_Kode");
  const r = parseElectrode(raw);

  const parts = r
    ? [
        { k: "e", cls: "c1", txt: "E", t: "Elektroda", d: "Huruf E = electrode, yaitu elektroda las busur yang mengalirkan arus." },
        { k: "str", cls: "c2", txt: r.code.slice(1, 3), t: `Kekuatan tarik min. ${r.strength.ksi} ksi`, d: `≈ ${r.strength.mpa} MPa. Logam las hasil elektroda ini minimal sekuat itu (ksi = 1.000 psi).` },
        { k: "pos", cls: "c3", txt: r.code[3], t: r.position.label, d: r.position.detail },
        { k: "coat", cls: "c4", txt: r.code.slice(3, 5), t: r.coating.coat, d: `Arus: ${r.coating.current.join(" / ")}. ${r.coating.note}` },
        ...r.suffix.map((s) => ({ k: s.key, cls: "c5", txt: s.key, t: `Akhiran ${s.key}`, d: s.text })),
      ]
    : [];
  const sel = parts.find((p) => p.k === part) || parts[1];
  const amps = r && AMPS[r.code];

  return (
    <div>
      <div className="decoder-input">
        <label htmlFor="ecode" className="small muted">Ketik kode atau pilih:</label>
        <input id="ecode" type="text" value={raw} onChange={(e) => setRaw(e.target.value)} maxLength={14} style={{ width: 160, fontFamily: "var(--mono)", fontWeight: 700 }} />
        <div className="chips">
          {COMMON.map((c) => (
            <button key={c.code} className={`chip ${r?.code === c.code ? "on" : ""}`} onClick={() => setRaw(c.code)} title={c.use}>
              {c.code}
              {c.lab && " 🏭"}
            </button>
          ))}
          <button className="chip" onClick={() => setRaw("E7018-1 H4R")}>E7018-1 H4R</button>
        </div>
      </div>
      <div className="small muted" style={{ marginTop: 6 }}>🏭 = tersedia di bengkel (sesuai daftar bahan praktikum RPS)</div>

      {!r ? (
        <div className="callout warn" style={{ marginTop: 16 }}>
          <div className="ic">🤔</div>
          <div>
            Kode <b>{raw || "(kosong)"}</b> tidak dikenali sebagai elektroda baja karbon AWS A5.1. Contoh format: <code>E6013</code>,{" "}
            <code>E7018</code>, <code>E7018-1 H4R</code>.
          </div>
        </div>
      ) : (
        <div className="grid2" style={{ marginTop: 6 }}>
          <div>
            <div className="code-big" aria-label={`Kode ${r.full}`}>
              {[
                ["e", "c1", "E"],
                ["str", "c2", r.code.slice(1, 3)],
                ["pos", "c3", r.code[3]],
                ["coat", "c4", r.code[4]],
                ...r.suffix.map((x) => [x.key, "c5", x.key]),
              ].map(([k, cls, txt]) => (
                <button key={k} className={`${cls} ${part === k ? "on" : ""}`} onClick={() => setPart(k)}>
                  {txt}
                </button>
              ))}
            </div>
            <p className="small muted" style={{ marginTop: -6 }}>Ketuk tiap bagian kode. Digit ke-3 &amp; ke-4 dibaca bersama untuk jenis salutan &amp; arus.</p>
            <div className="decode-rows">
              {parts.map((p) => (
                <div key={p.k} className={`decode-row ${part === p.k ? "on" : ""}`} onClick={() => setPart(p.k)}>
                  <div className={`k ${p.cls}`}>{p.txt}</div>
                  <div className="v">
                    <b>{p.t}</b>
                    <span>{p.d}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="card flat">
              <span className="pill std">Padanan ISO 2560-B / AWS A5.1M</span>
              <div style={{ fontFamily: "var(--mono)", fontSize: "2rem", fontWeight: 800, margin: "6px 0" }}>{r.iso}</div>
              <p className="small muted" style={{ margin: 0 }}>
                Sistem metrik: {r.strength.iso} = {r.strength.mpa} MPa. Digit lainnya sama dengan kode AWS. Banyak kemasan
                mencantumkan kedua kode sekaligus.
              </p>
            </div>
            {sel && (
              <div className="card flat" style={{ marginTop: 12 }}>
                <b>Yang sedang dibahas:</b> {sel.t}
                <p className="small" style={{ margin: "6px 0 0" }}>{sel.d}</p>
              </div>
            )}
            {amps && (
              <div className="tbl-wrap" style={{ marginTop: 12 }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Ø kawat inti</th>
                      <th>Kisaran arus umum</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(amps).map(([d, [a, b]]) => (
                      <tr key={d} className={d === "2.6" ? "hl" : ""}>
                        <td>{d.replace(".", ",")} mm</td>
                        <td>
                          {a}–{b} A
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="small muted" style={{ padding: "8px 10px" }}>Kisaran umum — selalu ikuti datasheet pabrik &amp; WPS. Untuk posisi vertikal/atas kepala, pakai sisi bawah kisaran.</div>
              </div>
            )}
          </div>
        </div>
      )}

      <h3 style={{ marginTop: 28 }}>Bedah elektroda (model 3D)</h3>
      <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }}>
        <div style={{ position: "relative" }}>
          <ElectrodeViewer active={hs} onPick={setHs} />
          <span className="stage-hint">Zoom dengan cubit/scroll untuk melihat kawat inti</span>
        </div>
        <div className="card flat info-panel">
          <h3>{ELECTRODE_INFO[hs][0]}</h3>
          <p style={{ margin: 0 }}>{ELECTRODE_INFO[hs][1]}</p>
        </div>
      </div>
    </div>
  );
}
