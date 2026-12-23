/**
 * Banner de YouTube en el estilo de siluetas:
 *   npx remotion still BannerSiluetas ../marca/banner.png   (2560×1440)
 * Celular: solo se ve el centro (x 507-2053, y 508-932). Computador: todo el ancho de esa misma franja.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { azar } from "../tres/comun";
import { estiloTexto } from "../tres/Short3D";
import { AMARILLO, Brillo, Silueta } from "./comun";
import { Criatura, Ysra } from "./figuras";
import { fontFamily } from "./Varnholt";

const W = 2560, H = 1440, TINTA = "#0b0820";

export const BannerSiluetas: React.FC = () => {
  const r = azar(64);
  return (
    <AbsoluteFill style={{ background: "#05040a" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="bc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06051a" /><stop offset="0.6" stopColor="#371364" /><stop offset="1" stopColor="#07050f" /></linearGradient>
          <radialGradient id="bt"><stop offset="0" stopColor="#0a0618" stopOpacity={0.72} /><stop offset="1" stopColor="#0a0618" stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bc)" />
        {Array.from({ length: 150 }, (_, i) => { const l = 3 + r() * 5; return <rect key={i} x={r() * W} y={r() * 760} width={l} height={l} fill="#d9c9ff" opacity={0.15 + r() * 0.55} />; })}
        <Brillo id="b-cria" x={1890} y={740} r={900} color="#9a3ff0" />
        <Brillo id="b-izq" x={420} y={800} r={720} color="#5b2fb0" op={0.7} />
        {/* cerro y abadía, al fondo a la izquierda */}
        <Silueta id="b-abadia" luz="#b98aff" dx={-5} dy={6}>
          <path d="M-20 960 C120 900 220 800 300 780 L520 780 C640 820 800 900 1000 930 L1000 1460 L-20 1460 Z M306 785 V650 L334 560 L362 650 V705 L405 662 L448 705 V600 L482 480 L516 600 V785 Z" fill="#0b0a1e" />
        </Silueta>
        <path d="M468 690 V656 C468 636 496 636 496 656 V690 Z" fill="#f3dcff" />
        {Array.from({ length: 34 }, (_, i) => { const x = 40 + r() * 620, y = 860 + r() * 110; return <g key={i}><circle cx={x} cy={y} r={17} fill="#ffb03a" opacity={0.22} /><rect x={x - 4} y={y - 4} width={8} height={8} fill="#ffe08a" /></g>; })}
        <g transform="translate(1880 1140) scale(0.55)"><Criatura t={2.2} luz="#b45cff" abre={0.55} ojos={1} /></g>
        <Silueta id="b-suelo" luz="#7a4fc0" dx={0} dy={5} fuerza={0.7}><path d="M-20 1000 C500 930 760 905 1000 915 C1500 935 2000 950 2580 900 L2580 1460 L-20 1460 Z" fill="#07060f" /></Silueta>
        <ellipse cx={1290} cy={715} rx={620} ry={300} fill="url(#bt)" />
        <g transform="translate(770 920) scale(0.355)"><Ysra t={0.4} luz="#ffb547" luzAtras="#a65cf0" /></g>
        {/* píxeles que suben: la firma del canal */}
        {Array.from({ length: 90 }, (_, i) => { const l = 5 + Math.floor(r() * 4) * 5, x = r() * W, y = 940 + r() * 460; return <rect key={i} x={x} y={y} width={l} height={l} fill={["#a855f7", AMARILLO, "#e9c9ff"][Math.floor(r() * 3)]} opacity={0.12 + r() * 0.4} />; })}
      </svg>
      <div style={{ position: "absolute", left: 850, width: 880, top: 520, height: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 0.98 }}>
        <span style={estiloTexto(132, "#fff", TINTA)}>PIXEL</span>
        <span style={estiloTexto(132, AMARILLO, TINTA)}>LEYENDAS</span>
        <span style={{ fontFamily, fontWeight: 700, fontSize: 55, color: "#efe4ff", marginTop: 24, textShadow: "0 3px 14px #000, 0 2px 4px #000" }}>Historias originales en 3 partes</span>
      </div>
    </AbsoluteFill>
  );
};
