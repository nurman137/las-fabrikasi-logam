import { lengthText, PROCESS, sizeText } from "./spec.js";

/**
 * Penggambar simbol las (SVG) untuk AWS A2.4 dan ISO 2553 sistem A.
 * highlight: kunci bagian yang disorot; onPart(k): klik bagian.
 */
const J = { x: 140, y: 110 }; // pertemuan panah & garis referensi
const END = 400;
const TIP = { x: 40, y: 190 };
const SX = 222; // posisi simbol
const K = 24; // tinggi simbol

function shape(type, y0, d, x) {
  const y1 = y0 + d * K;
  const st = { fill: "none", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };
  switch (type) {
    case "fillet":
      return <path d={`M${x - 11} ${y0} L${x - 11} ${y1} L${x + 13} ${y0}`} {...st} />;
    case "square":
      return <path d={`M${x - 6} ${y0} V${y1} M${x + 6} ${y0} V${y1}`} {...st} />;
    case "v":
      return <path d={`M${x - 14} ${y1} L${x} ${y0} L${x + 14} ${y1}`} {...st} />;
    case "bevel":
      return <path d={`M${x - 9} ${y0} V${y1} M${x - 9} ${y0} L${x + 11} ${y1}`} {...st} />;
    case "u": {
      const yc = y0 + d * 11;
      return <path d={`M${x - 10} ${y1} V${yc} A10 10 0 0 ${d > 0 ? 1 : 0} ${x + 10} ${yc} V${y1} M${x} ${y0} V${y0 + d}`} {...st} />;
    }
    case "j": {
      return <path d={`M${x - 10} ${y0} V${y1} M${x - 10} ${y0 + d * 2} Q${x + 10} ${y0 + d * 2} ${x + 10} ${y1}`} {...st} />;
    }
    default:
      return null;
  }
}

export default function WeldSymbol({ s, highlight, onPart, width = "100%", compact = false }) {
  const iso = s.std === "ISO";
  const both = s.side === "both";
  // garis putus-putus ISO (sistem A) di bawah garis menerus, hanya bila las tidak simetris
  const dash = iso && !both;
  const dashY = J.y + 9;
  const groups = [];
  const sideList = both ? ["arrow", "other"] : [s.side];
  for (const side of sideList) {
    let y0;
    let d;
    if (!iso) {
      y0 = J.y;
      d = side === "arrow" ? 1 : -1; // AWS: bawah = sisi panah
    } else if (both) {
      y0 = J.y;
      d = side === "arrow" ? -1 : 1;
    } else if (side === "arrow") {
      y0 = J.y; // ISO: di garis menerus (sisi luar)
      d = -1;
    } else {
      y0 = dashY; // ISO: di garis putus-putus
      d = 1;
    }
    groups.push({ side, y0, d });
  }

  const hl = (k) => (highlight === k ? "sym-hl" : "");
  const click = (k) => () => onPart?.(k);
  const size = sizeText(s);
  const len = lengthText(s);
  const proc = s.tail ? (iso ? PROCESS[s.tail].iso : PROCESS[s.tail].name) : "";

  return (
    <svg viewBox="0 0 470 220" width={width} className="weldsym" role="img" aria-label="Simbol las">
      {/* panah */}
      <g className={`sym-part ${hl("arrow")}`} onClick={click("arrow")}>
        <line x1={J.x} y1={J.y} x2={TIP.x + 6} y2={TIP.y - 5} />
        <path d={`M${TIP.x} ${TIP.y} l 20 -6 l -9 -10 Z`} className="fillstroke" />
        <line x1={J.x} y1={J.y} x2={TIP.x} y2={TIP.y} stroke="transparent" strokeWidth="16" />
      </g>
      {/* garis referensi */}
      <g className={`sym-part ${hl("ref")}`} onClick={click("ref")}>
        <line x1={J.x} y1={J.y} x2={END} y2={J.y} />
        <line x1={J.x} y1={J.y} x2={END} y2={J.y} stroke="transparent" strokeWidth="14" />
      </g>
      {dash && (
        <g className={`sym-part ${hl("dash")}`} onClick={click("dash")}>
          <line x1={J.x + 20} y1={dashY} x2={END - 10} y2={dashY} strokeDasharray="10 7" />
          <line x1={J.x + 20} y1={dashY} x2={END - 10} y2={dashY} stroke="transparent" strokeWidth="10" />
        </g>
      )}
      {/* simbol dasar + ukuran */}
      {groups.map((g) => {
        const tY = g.y0 + g.d * K * 0.55 + 5;
        return (
          <g key={g.side}>
            <g className={`sym-part ${hl("symbol")}`} onClick={click("symbol")}>
              {shape(s.type, g.y0, g.d, SX)}
              <rect x={SX - 18} y={Math.min(g.y0, g.y0 + g.d * K)} width="36" height={K} fill="transparent" />
            </g>
            {size && (
              <text x={SX - 20} y={tY} textAnchor="end" className={`sym-text sym-part ${hl("size")}`} onClick={click("size")}>
                {size}
              </text>
            )}
            {s.type !== "fillet" && s.type !== "square" && (
              <text x={SX} y={g.y0 + g.d * (K + 12) + 5} textAnchor="middle" className={`sym-text small ${hl("size")}`} onClick={click("size")}>
                {s.angle}°
              </text>
            )}
            {s.type !== "fillet" && (
              <text x={SX} y={g.y0 + g.d * K * 0.62 + 4} textAnchor="middle" className={`sym-text tiny sym-part ${hl("root")}`} onClick={click("root")}>
                {s.root}
              </text>
            )}
            {len && (
              <text x={SX + (s.type === "fillet" ? 22 : 48)} y={tY} className={`sym-text sym-part ${hl("length")}`} onClick={click("length")}>
                {len}
              </text>
            )}
          </g>
        );
      })}
      {/* las keliling */}
      {s.allAround && (
        <g className={`sym-part ${hl("allAround")}`} onClick={click("allAround")}>
          <circle cx={J.x} cy={J.y} r="9" fill="none" />
        </g>
      )}
      {/* las lapangan */}
      {s.field && (
        <g className={`sym-part ${hl("field")}`} onClick={click("field")}>
          <line x1={J.x} y1={J.y} x2={J.x} y2={J.y - 44} />
          <path d={`M${J.x} ${J.y - 44} L${J.x + 24} ${J.y - 37} L${J.x} ${J.y - 30} Z`} className="fillstroke" />
        </g>
      )}
      {/* ekor */}
      {proc && (
        <g className={`sym-part ${hl("tail")}`} onClick={click("tail")}>
          <path d={`M${END} ${J.y} L${END + 18} ${J.y - 16} M${END} ${J.y} L${END + 18} ${J.y + 16}`} />
          <text x={END + 22} y={J.y + 5} className="sym-text">{proc}</text>
        </g>
      )}
      {!compact && (
        <>
          <text x={TIP.x - 4} y={TIP.y + 22} className="sym-note">sambungan</text>
          {!iso && (
            <>
              <text x={END - 4} y={J.y + 40} textAnchor="end" className="sym-note">↓ sisi panah</text>
              <text x={END - 4} y={J.y - 30} textAnchor="end" className="sym-note">↑ sisi lain</text>
            </>
          )}
          {iso && !both && (
            <>
              <text x={END - 4} y={J.y - 30} textAnchor="end" className="sym-note">garis menerus = sisi panah</text>
              <text x={END - 4} y={dashY + 34} textAnchor="end" className="sym-note">garis putus = sisi lain</text>
            </>
          )}
        </>
      )}
    </svg>
  );
}
