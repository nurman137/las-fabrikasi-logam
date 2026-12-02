import { useState } from "react";

// Diagram animasi proses SMAW (potongan melintang), arah las ke kanan, teknik tarik (drag).
const PARTS = {
  inti: { t: "Kawat inti", d: "Menghantarkan arus dan mencair menjadi tetesan logam pengisi.", c: "#cbd5e1" },
  fluks: { t: "Salutan fluks", d: "Terbakar dan terurai di busur menjadi gas pelindung dan terak cair. Ujungnya membentuk corong yang mengarahkan busur.", c: "#d6cfbf" },
  busur: { t: "Busur listrik", d: "Plasma bersuhu ribuan °C yang melelehkan ujung elektroda dan logam induk.", c: "#bfe3ff" },
  tetesan: { t: "Tetesan logam", d: "Logam dari kawat inti berpindah melintasi busur ke kawah las.", c: "#ffd27a" },
  gas: { t: "Gas pelindung", d: "Gas (CO₂, CO, H₂ — tergantung jenis fluks) mengusir udara sehingga oksigen dan nitrogen tidak mencemari logam cair.", c: "#7dd3fc" },
  kawah: { t: "Kawah las (weld pool)", d: "Logam induk dan logam pengisi yang mencair bersama, lalu membeku menjadi logam las.", c: "#ff9a3d" },
  terakcair: { t: "Terak cair", d: "Fluks cair yang lebih ringan mengapung di atas kawah, melindungi dan memperlambat pendinginan.", c: "#c2562a" },
  terak: { t: "Terak padat (slag)", d: "Lapisan seperti kaca yang dibersihkan dengan palu terak dan sikat kawat setelah las dingin.", c: "#5a4636" },
  logamlas: { t: "Logam las", d: "Hasil pembekuan kawah. Garis putus-putus menunjukkan batas fusi (penetrasi) ke logam induk.", c: "#9ca3af" },
  induk: { t: "Logam induk", d: "Benda kerja (base metal).", c: "#64748b" },
};

export default function ArcDiagram() {
  const [on, setOn] = useState("gas");
  const hi = (k) => (on === k ? 1 : 0.35);
  const L = ({ k, x, y, tx, ty, anchor = "start" }) => (
    <g style={{ cursor: "pointer" }} onClick={() => setOn(k)} onMouseEnter={() => setOn(k)}>
      <line className="leader" x1={x} y1={y} x2={tx} y2={ty} opacity={on === k ? 1 : 0.6} />
      <circle cx={x} cy={y} r={3} fill={PARTS[k].c} />
      <text className="lbl" x={tx + (anchor === "end" ? -6 : 6)} y={ty + 4} textAnchor={anchor} fill={on === k ? "#ffb057" : "#e6ebf1"}>
        {PARTS[k].t}
      </text>
    </g>
  );
  return (
    <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)" }}>
      <div className="card flat" style={{ padding: 10 }}>
        <svg className="arcdiag" viewBox="0 0 760 400" role="img" aria-label="Diagram proses SMAW">
          <defs>
            <linearGradient id="gPool" x1="0" x2="1">
              <stop offset="0" stopColor="#ff7a18" />
              <stop offset="0.7" stopColor="#ffd27a" />
              <stop offset="1" stopColor="#fff3c4" />
            </linearGradient>
            <radialGradient id="gArc" cx="0.5" cy="0.2" r="0.8">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.4" stopColor="#bfe3ff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#5aa9ff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="gBase" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6b7684" />
              <stop offset="1" stopColor="#465160" />
            </linearGradient>
            <filter id="blur4"><feGaussianBlur stdDeviation="4" /></filter>
          </defs>

          {/* logam induk */}
          <rect x="20" y="268" width="720" height="110" fill="url(#gBase)" opacity={0.5 + hi("induk") * 0.5} />
          {/* logam las (padat) dengan batas fusi */}
          <path d="M40 268 Q 60 300 240 302 L 420 302 Q 470 300 470 268 Z" fill="#9ca3af" opacity={0.45 + hi("logamlas") * 0.55} />
          <path d="M40 268 Q 60 300 240 302 L 420 302 Q 470 300 470 268" fill="none" stroke="#e5e7eb" strokeDasharray="5 5" opacity="0.7" />
          {/* manik di atas permukaan */}
          <path d="M40 268 Q 50 250 120 248 L 400 248 Q 440 249 460 260 L 470 268 Z" fill="#a1a7b0" opacity={0.45 + hi("logamlas") * 0.55} />
          {[...Array(14)].map((_, i) => (
            <path key={i} d={`M${70 + i * 26} 250 q 10 8 0 18`} stroke="#d1d5db" strokeWidth="1.2" fill="none" opacity="0.5" />
          ))}
          {/* terak padat */}
          <path d="M40 252 Q 52 232 120 230 L 380 230 Q 420 232 440 244 L 446 250 Q 420 246 400 246 L 120 246 Q 60 248 40 262 Z" fill="#5a4636" opacity={0.4 + hi("terak") * 0.6} />
          {/* terak cair */}
          <path d="M380 231 Q 430 228 470 240 Q 490 248 492 262 Q 470 250 440 247 Q 410 244 380 246 Z" fill="#c2562a" opacity={0.4 + hi("terakcair") * 0.6}>
            <animate attributeName="opacity" values="0.7;1;0.7" dur="1.2s" repeatCount="indefinite" />
          </path>
          {/* kawah las */}
          <ellipse cx="505" cy="270" rx="62" ry="26" fill="url(#gPool)" opacity={0.5 + hi("kawah") * 0.5}>
            <animate attributeName="rx" values="60;64;60" dur="0.6s" repeatCount="indefinite" />
          </ellipse>
          <rect x="430" y="240" width="160" height="28" fill="transparent" />

          {/* gas pelindung */}
          <g opacity={0.25 + hi("gas") * 0.6} filter="url(#blur4)">
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={505 + (i - 1) * 8} cy="215" rx="85" ry="48" fill="#7dd3fc" opacity="0.18">
                <animate attributeName="rx" values="78;92;78" dur={`${1.4 + i * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="cy" values="218;208;218" dur={`${1.7 + i * 0.2}s`} repeatCount="indefinite" />
              </ellipse>
            ))}
          </g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} r="3" fill="#7dd3fc" opacity={0.25 + hi("gas") * 0.5}>
              <animateMotion dur={`${1.6 + (i % 3) * 0.4}s`} repeatCount="indefinite" begin={`${i * 0.3}s`} path={`M${495 + (i - 2.5) * 10} 235 q ${(i - 2.5) * 22} -40 ${(i - 2.5) * 40} -90`} />
            </circle>
          ))}

          {/* busur */}
          <path d="M488 196 L 470 262 L 545 262 L 506 196 Z" fill="url(#gArc)" opacity={0.55 + hi("busur") * 0.45}>
            <animate attributeName="opacity" values="0.8;1;0.7;1" dur="0.25s" repeatCount="indefinite" />
          </path>
          {/* tetesan */}
          {[0, 1, 2].map((i) => (
            <circle key={i} r="4.5" fill="#ffd27a" opacity={0.5 + hi("tetesan") * 0.5}>
              <animateMotion dur="0.9s" begin={`${i * 0.3}s`} repeatCount="indefinite" path="M497 198 L 503 258" />
            </circle>
          ))}

          {/* elektroda (miring ke arah jalan, ujung menghadap manik) */}
          <g transform="rotate(16 497 196)">
            <rect x="482" y="0" width="30" height="190" rx="3" fill="#d6cfbf" opacity={0.5 + hi("fluks") * 0.5} />
            <rect x="491" y="0" width="12" height="194" fill="#cbd5e1" opacity={0.5 + hi("inti") * 0.5} />
            <path d="M482 190 L 491 196 L 491 186 Z M512 190 L 503 196 L 503 186 Z" fill="#a8a092" />
          </g>

          {/* arah las */}
          <g>
            <line x1="590" y1="120" x2="690" y2="120" stroke="#ffb057" strokeWidth="3" />
            <path d="M690 120 l -12 -7 v 14 Z" fill="#ffb057" />
            <text className="lbl-s" x="596" y="110">Arah pengelasan</text>
            <text className="lbl-s" x="560" y="40">Sudut tarik (drag) 10–20°</text>
            <path d="M548 50 A 70 70 0 0 1 560 58" stroke="#93a1b2" fill="none" />
          </g>

          {/* label */}
          <L k="inti" x={540} y={60} tx={600} ty={70} />
          <L k="fluks" x={526} y={110} tx={600} ty={150} />
          <L k="gas" x={430} y={205} tx={300} ty={160} anchor="end" />
          <L k="busur" x={505} y={230} tx={640} ty={205} />
          <L k="tetesan" x={503} y={248} tx={640} ty={240} />
          <L k="kawah" x={540} y={278} tx={640} ty={300} />
          <L k="terakcair" x={455} y={242} tx={330} ty={205} anchor="end" />
          <L k="terak" x={250} y={238} tx={200} ty={200} anchor="end" />
          <L k="logamlas" x={200} y={285} tx={120} ty={345} anchor="end" />
          <L k="induk" x={600} y={340} tx={650} ty={360} />
        </svg>
      </div>
      <div className="card flat info-panel">
        <span className="pill molten">Ketuk label di diagram</span>
        <h3 style={{ marginTop: 10 }}>{PARTS[on].t}</h3>
        <p>{PARTS[on].d}</p>
        <div className="chips">
          {Object.entries(PARTS).map(([k, v]) => (
            <button key={k} className={`chip ${on === k ? "on" : ""}`} onClick={() => setOn(k)}>
              {v.t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
