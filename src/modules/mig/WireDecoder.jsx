import { useState } from "react";
import { COMMON_WIRES, GASES, parseA518, parseA520 } from "../../data/wires.js";

/** Dekoder kawat GMAW (A5.18) & FCAW (A5.20). */
export default function WireDecoder({ initial = "ER70S-6", filter }) {
  const [raw, setRaw] = useState(initial);
  const r = parseA518(raw) || parseA520(raw);
  const [part, setPart] = useState(null);
  const list = filter ? COMMON_WIRES.filter(filter) : COMMON_WIRES;
  const sel = r?.parts.find((p) => p.k === part) || r?.parts[r.parts.length > 3 ? 3 : 0];
  return (
    <div>
      <div className="decoder-input">
        <label htmlFor="wcode" className="small muted">Ketik kode kawat:</label>
        <input id="wcode" type="text" value={raw} onChange={(e) => { setRaw(e.target.value); setPart(null); }} maxLength={16} style={{ width: 160, fontFamily: "var(--mono)", fontWeight: 700 }} />
        <div className="chips">
          {list.map((c) => (
            <button key={c} className={`chip ${r?.code?.replace("-", "") === c.replace("-", "") ? "on" : ""}`} onClick={() => { setRaw(c); setPart(null); }}>
              {c}
            </button>
          ))}
        </div>
      </div>
      {!r ? (
        <div className="callout warn" style={{ marginTop: 14 }}>
          <div className="ic">🤔</div>
          <div>
            Kode <b>{raw || "(kosong)"}</b> belum dikenali. Contoh: <code>ER70S-6</code> (A5.18, kawat solid), <code>E71T-1C</code> atau{" "}
            <code>E71T-11</code> (A5.20, kawat berinti fluks).
          </div>
        </div>
      ) : (
        <div className="grid2" style={{ marginTop: 6 }}>
          <div>
            <span className="pill std">{r.std}</span>
            <div className="code-big" aria-label={`Kode ${r.code}`}>
              {r.parts.map((p) => (
                <button key={p.k} className={`${p.cls} ${sel?.k === p.k ? "on" : ""}`} onClick={() => setPart(p.k)}>
                  {p.txt}
                </button>
              ))}
            </div>
            <div className="decode-rows">
              {r.parts.map((p) => (
                <div key={p.k} className={`decode-row ${sel?.k === p.k ? "on" : ""}`} onClick={() => setPart(p.k)}>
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
              <div className="tbl-wrap">
                <table className="tbl">
                  <tbody>
                    <tr><td>Polaritas</td><td><b>{r.polarity}</b></td></tr>
                    <tr><td>Pelindung</td><td>{r.gas}</td></tr>
                    <tr><td>Padanan ISO</td><td className="small">{r.iso}</td></tr>
                  </tbody>
                </table>
              </div>
              {r.self && (
                <p className="small" style={{ margin: "10px 0 0" }}>
                  ⚠️ Kawat self-shielded biasanya <b>DCEN</b>: pindahkan kabel jumper di mesin dari (+) ke (−) dan klem massa ke (+).
                </p>
              )}
            </div>
            <h3 style={{ marginTop: 18 }}>Gas pelindung (ISO 14175)</h3>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Kode</th><th>Campuran</th><th>Pemakaian</th></tr></thead>
                <tbody>
                  {GASES.map((g) => (
                    <tr key={g.iso}>
                      <td className="mono"><b>{g.iso}</b>{g.lab ? " 🏭" : ""}</td>
                      <td>{g.mix}</td>
                      <td className="small">{g.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="small muted" style={{ marginTop: 6 }}>🏭 = tersedia di bengkel (daftar bahan RPS: CO₂, Ar/CO₂ mix, Argon)</div>
          </div>
        </div>
      )}
    </div>
  );
}
