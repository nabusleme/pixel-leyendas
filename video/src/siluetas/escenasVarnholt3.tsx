/** Escenas de la parte 3 de "La campana de Varnholt". t = segundos desde que empieza la escena. */
import React from "react";
import { Easing } from "remotion";
import { azar } from "../tres/comun";
import { AMARILLO, Brillo, Capa, Cielo, Corte, Estallido, mezcla, Motas, Niebla, Onda, REBOTA, Silueta, SUAVE, tramo, VIOLETA } from "./comun";
import { EscenaCalle, LETRAS, NEGRO, Nombre } from "./escenasVarnholt";
import { Llave, Mujer, Nieve, Teo } from "./escenasVarnholt2";
import { Campana, Criatura, Vecino, Ysra } from "./figuras";
import { Casa } from "./Varnholt";

const ORO = "#ffc76a";
const ACELERA = Easing.in(Easing.quad);

/** Deshace en píxeles lo que tenga dentro, de abajo hacia arriba. p = 0 entero, 1 desaparecido. Caja en coordenadas del padre. */
const Disuelve: React.FC<{ id: string; x: number; y: number; w: number; h: number; p: number; color: string; children: React.ReactNode }> = ({ id, x, y, w, h, p, color, children }) => {
  if (p >= 1) return null;
  const l = 34, nx = Math.ceil(w / l), ny = Math.ceil(h / l), r = azar(id.length * 17 + 3);
  const celdas = Array.from({ length: nx * ny }, (_, i) => { const cy = Math.floor(i / nx), sale = (1 - cy / ny) * 0.6 + r() * 0.28; return { X: x + (i % nx) * l, Y: y + cy * l, v: Math.max(0, Math.min(1, (p - sale) / 0.12)), vuelo: (p - sale) / 0.3, a: r(), hay: r() > 0.72 }; });
  return (
    <>
      {p > 0 ? <><defs><mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w + l} height={h + l}>{celdas.map((c, i) => c.v < 1 && <rect key={i} x={c.X - 0.5} y={c.Y - 0.5} width={(l + 1) * (1 - c.v)} height={(l + 1) * (1 - c.v)} fill="#fff" />)}</mask></defs><g mask={`url(#${id})`}>{children}</g></> : children}
      {p > 0 && celdas.map((c, i) => c.hay && c.vuelo > 0 && c.vuelo < 1 && <rect key={i} x={c.X + (c.a - 0.3) * 240 * c.vuelo} y={c.Y - 420 * c.vuelo * (0.5 + c.a)} width={24 * (1 - c.vuelo)} height={24 * (1 - c.vuelo)} fill={i % 3 ? color : VIOLETA} />)}
    </>
  );
};

/** YSRA en letras de píxeles, centrado en (x, y). */
const NombreYsra: React.FC<{ x: number; y: number; lado: number; color: string; va?: number }> = ({ x, y, lado, color, va = 0 }) => {
  const r = azar(12);
  return <>{"YSRA".split("").map((l, i) => LETRAS[l].split("").map((b, k) => { const dx = (r() - 0.5) * 300 * va, dy = (r() - 0.5) * 300 * va; return b === "1" && <rect key={`${i}${k}`} x={x + ((i - 1.5) * 6 + (k % 5) - 2.5) * lado + dx} y={y + (Math.floor(k / 5) - 2.5) * lado + dy} width={lado * 0.9 * (1 - va * 0.4)} height={lado * 0.9 * (1 - va * 0.4)} fill={color} />; }))}</>;
};

/** Boca gigante vista de frente, como un portal de dientes. */
const Fauces: React.FC<{ id: string; t: number; abre: number; luz: string }> = ({ id, t, abre, luz }) => (
  <Silueta id={id} luz={luz} dx={0} dy={0} humo="#3d2163">
    <path d="M-400 -400 H1480 V2400 H-400 Z M540 520 C120 520 60 900 90 1250 C110 1560 300 1700 540 1700 C780 1700 970 1560 990 1250 C1020 900 960 520 540 520 Z" fillRule="evenodd" fill="#0c0716" />
    {Array.from({ length: 9 }, (_, i) => { const x = 130 + i * 102.5, k = Math.sqrt(1 - ((x - 540) / 480) ** 2), arriba = 1110 - 590 * k - 20, abajo = 1110 + 590 * k + 20, h = 150 + (i % 2) * 60 + Math.sin(t * 2 + i) * 8 + 150 * (1 - abre); return <g key={i}><path d={`M${x - 58} ${arriba - 60} L${x} ${arriba + h} L${x + 58} ${arriba - 60} Z M${x - 58} ${abajo + 60} L${x} ${abajo - h * 0.8} L${x + 58} ${abajo + 60} Z`} fill="#0c0716" /></g>; })}
  </Silueta>
);

/* ---------- 1. gancho: Ysra se deshace frente a la boca ---------- */
export const EscenaGancho: React.FC<{ t: number; cuarenta: number; desaparecer: number }> = ({ t, cuarenta, desaparecer }) => {
  const zoom = 1.24 - 0.2 * tramo(t, 0, 2.6, SUAVE) + 0.12 * tramo(t, desaparecer, desaparecer + 1.2, SUAVE), p = tramo(t, desaparecer - 0.1, desaparecer + 1.35, (x) => x), r = azar(31);
  return (
    <>
      <Cielo id="A0" arriba="#0a0414" medio="#4a1a86" abajo="#14072a" /><Brillo id="Ab" x={540} y={1100} r={900} color="#b45cff" />
      <Capa prof={0.6} zoom={zoom}><Fauces id="Af" t={t} abre={1} luz="#d59bff" /></Capa>
      <Capa prof={1} zoom={zoom}>
        {/* cuarenta luces que ella sostiene */}
        {Array.from({ length: 40 }, (_, i) => { const a = r() * 6.28, d = 330 + r() * 170, q = tramo(t, cuarenta - 0.5 + i * 0.02, cuarenta + i * 0.02, REBOTA), X = 560 + Math.cos(a + t * 0.12) * d, Y = 1080 + Math.sin(a + t * 0.12) * d * 1.05; return <g key={i}><circle cx={X} cy={Y} r={30 * q} fill="#ffb03a" opacity={0.25} /><rect x={X - 8 * q} y={Y - 8 * q} width={16 * q} height={16 * q} fill="#ffe08a" /></g>; })}
        <Disuelve id="Ad" x={-200} y={350} w={1200} h={1410} p={p} color="#ffc062"><g transform="translate(640 1680) scale(0.9)"><Ysra t={t} luz="#ffb547" luzAtras="#d59bff" /></g></Disuelve>
        <Estallido semilla={101} t={t} x={540} y={1050} colores={[AMARILLO, "#e9c9ff", VIOLETA]} n={70} alcance={1000} />
      </Capa>
      <Motas semilla={102} t={t} n={44} color="#e2b8ff" vy={-90} />
    </>
  );
};

/* ---------- 2. la boca sale de la mina, la madre no la reconoce ---------- */
export const EscenaSalida: React.FC<{ t: number; salia: number; madre: number }> = ({ t, salia, madre }) => {
  const s = tramo(t, 0.1, salia + 0.9, SUAVE), m = tramo(t, madre - 0.5, madre + 0.5, SUAVE), zoom = 1.02 + 0.2 * m, tiembla = 7 * (1 - tramo(t, salia, salia + 1.4));
  return (
    <>
      <Cielo id="B0" arriba="#060a1e" medio="#2a2258" abajo="#0a0e22" /><Brillo id="Bb" x={500} y={900} r={850} color="#7a2fd0" op={0.4 + 0.5 * s} />
      <Capa prof={0.4} zoom={zoom}><path d="M-300 1460 L60 1200 L300 960 L540 900 L800 980 L1010 1220 L1380 1420 V1800 H-300 Z" fill="#0f1128" /></Capa>
      <Capa prof={0.55} zoom={zoom} x={Math.sin(t * 57) * tiembla} y={Math.cos(t * 49) * tiembla}>
        <defs><clipPath id="Bc"><rect x={-300} y={-300} width={1700} height={1900} /></clipPath></defs>
        <g clipPath="url(#Bc)"><g transform={`translate(520 ${1620 + 900 * (1 - s)}) scale(1.02)`}><Criatura t={t} luz="#b45cff" abre={0.3 + 0.35 * s} ojos={1} /></g></g>
      </Capa>
      <Niebla id="Bn" t={t} y={1580} color="#6d5ab8" op={0.45} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1670 C200 1640 800 1640 1380 1680 L1380 2400 L-300 2400 Z" fill="#07091a" />
        <g transform="translate(190 1700) scale(0.82)"><Mujer id="Bm" tipo="madre" t={t} luz={mezcla(m, "#b99cff", "#ffc062")} llama={0} cara={m} /></g>
        <g transform="translate(930 1700) scale(0.72)"><Ysra t={t} luz="#ffb547" luzAtras="#a65cf0" /></g>
      </Capa>
      <Nieve t={t} />
    </>
  );
};

/* ---------- 3. el trato: su madre o el pueblo ---------- */
export const EscenaTrato: React.FC<{ t: number; madre: number; cambio: number; pueblo: number }> = ({ t, madre, cambio, pueblo }) => {
  const a = tramo(t, madre - 0.9, madre - 0.3, REBOTA), b = tramo(t, cambio, cambio + 0.6, REBOTA), come = tramo(t, pueblo, pueblo + 0.5, SUAVE), zoom = 1 + 0.1 * tramo(t, 0, 7, SUAVE), f = Math.sin(t * 1.7) * 14;
  const marco = (x: number, y: number, s: number, luz: string, fondo: string, id: string, hijo: React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}><Brillo id={id} x={0} y={0} r={400} color={luz} /><rect x={-190} y={-215} width={380} height={430} fill={fondo} stroke={luz} strokeWidth={12} />{hijo}</g>;
  return (
    <>
      <Cielo id="C0" arriba="#05030c" medio="#2b0f52" abajo="#07050d" /><Brillo id="Cb" x={540} y={820} r={850} color="#8a2df0" op={0.85} />
      <Capa prof={0.5} zoom={zoom}><g transform="translate(540 1560) scale(1.02)"><Criatura t={t} luz="#b45cff" abre={0.35 + 0.2 * Math.abs(Math.sin(t * 2.4)) + 0.5 * come * (1 - tramo(t, pueblo + 0.6, pueblo + 1))} ojos={1} /></g></Capa>
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1760 C200 1730 800 1730 1380 1770 L1380 2400 L-300 2400 Z" fill="#050309" />
        {a > 0 && marco(250, 1320 + f, a, ORO, "#5a2d1c", "Cm1", <g transform="translate(-20 200) scale(0.43)"><Mujer id="Cma" tipo="madre" llave={false} t={t} luz="#ffe3a8" llama={1} cara={1} /><g transform="translate(-290 0) scale(1.15)"><Vecino id="Cni" tipo="nina" t={t} luz="#ffe3a8" cabeza={10} /></g></g>)}
        {b > 0 && marco(830, 1320 - f, b, mezcla(come, "#9fb4ff", VIOLETA), mezcla(come, "#1c2a5a", "#12061f"), "Cm2", <g transform="translate(0 190) scale(0.62)"><Casa x={-170} y={0} a={190} h={150} apaga={come} luz="#c9d6ff" /><Casa x={40} y={0} a={210} h={210} apaga={come} luz="#c9d6ff" /><Casa x={220} y={0} a={150} h={130} apaga={come} luz="#c9d6ff" /></g>)}
        <Estallido semilla={103} t={t - pueblo} x={830} y={1320} colores={["#ffc65a", VIOLETA]} n={46} alcance={420} />
        <g transform="translate(590 1900) scale(0.5)"><Ysra t={t} luz="#ffb547" luzAtras="#a65cf0" /></g>
      </Capa>
      <Motas semilla={104} t={t} n={44} color="#c98bff" />
    </>
  );
};

/* ---------- 4. el valle apagado ---------- */
export const EscenaValleOscuro: React.FC<{ t: number; faroles: number; familias: number }> = ({ t, faroles, familias }) => {
  const zoom = 1.02 + 0.14 * tramo(t, 0, 7.5, SUAVE), r = azar(88);
  const casas = [[90, 1330, 150, 90], [260, 1290, 130, 100], [430, 1340, 160, 80], [610, 1285, 140, 110], [790, 1335, 150, 90], [960, 1295, 140, 100], [170, 1450, 180, 110], [390, 1470, 170, 100], [640, 1455, 190, 110], [880, 1465, 180, 100]];
  return (
    <>
      <Cielo id="D0" arriba="#04050f" medio="#1a1f48" abajo="#070916" /><Brillo id="Db" x={400} y={900} r={760} color="#5a3fb0" op={0.6} />
      <Capa prof={0.35} zoom={zoom}><Silueta id="Da" luz="#8f86d8" dx={0} dy={8}><path d="M-300 1330 C100 1220 200 1040 330 1000 L620 1000 C760 1050 980 1220 1380 1290 V1800 H-300 Z M335 1005 V790 L375 660 L415 790 V880 L475 820 L535 880 V700 L580 520 L625 700 V1005 Z" fill="#0a0d20" /></Silueta></Capa>
      <Capa prof={0.6} zoom={zoom}>
        <path d="M-300 1300 C200 1250 900 1250 1380 1310 V2400 H-300 Z" fill="#090b1c" />
        {casas.map(([x, y, a, h], i) => <Casa key={i} x={x} y={y} a={a} h={h} apaga={1} luz="#8f9be8" />)}
        {/* cuarenta faroles: solo queda el hueco de cada luz */}
        {Array.from({ length: 40 }, (_, i) => { const x = 40 + r() * 1000, y = 1230 + r() * 280, p = tramo(t, faroles - 0.4 + i * 0.03, faroles - 0.1 + i * 0.03, REBOTA), parpadeo = Math.max(0, 1 - Math.abs(t - faroles - 0.1 - i * 0.03) * 5); return <g key={i}><rect x={x - 9 * p} y={y - 9 * p} width={18 * p} height={18 * p} fill={mezcla(parpadeo, "#0d1026", "#ffe08a")} stroke="#aab4ff" strokeWidth={3} opacity={0.85} /></g>; })}
        {casas.map(([x, y, a, h], i) => { const p = tramo(t, familias + i * 0.09, familias + 0.4 + i * 0.09, REBOTA); return [0, 1, 2, 3].map((k) => <rect key={`${i}${k}`} x={x + (k - 1.5) * 23 - 7 * p} y={y - h - a * 0.75 - 70 + Math.sin(t * 2 + k + i) * 5} width={14 * p} height={14 * p} fill="none" stroke="#d9a5ff" strokeWidth={3} />); })}
      </Capa>
      <Niebla id="Dn" t={t} y={1540} color="#4a4f94" op={0.4} />
      <Capa prof={1} zoom={zoom}><path d="M-300 1690 C200 1620 700 1620 1380 1720 L1380 2400 L-300 2400 Z" fill="#04040b" /><g transform="translate(760 1700) scale(0.66)"><Ysra t={t} luz="#ffb547" luzAtras="#8d7be0" /></g></Capa>
      <Nieve t={t} n={50} />
    </>
  );
};

/* ---------- 5. la llave, el abrazo y el camino ---------- */
export const EscenaAbrazo: React.FC<{ t: number; llave: number; abrazo: number; camino: number }> = ({ t, llave, abrazo, camino }) => {
  const corta = camino + 0.2, k = tramo(t, llave - 0.35, llave + 0.25, SUAVE), junta = tramo(t, llave - 0.05, abrazo + 0.2, SUAVE), l = t - corta, anda = tramo(l, 0, 2, SUAVE);
  return (
    <>
      {t < corta ? <>
        <Cielo id="E0" arriba="#060a1e" medio="#4a3230" abajo="#0a0e22" /><Brillo id="Eb" x={520} y={1000} r={900} color="#e08a34" op={0.5 + 0.4 * junta} />
        <Niebla id="En" t={t} y={1560} color="#7d8fd0" op={0.3} />
        <Capa prof={1} zoom={1.08 + 0.12 * junta}>
          <path d="M-300 1690 C200 1660 800 1660 1380 1700 L1380 2400 L-300 2400 Z" fill="#07091a" />
          <g transform={`translate(${930 - 270 * junta} 1720) rotate(${-2 * junta}) scale(0.9)`}><Ysra t={t} luz="#ffb547" luzAtras="#6f86d8" /></g>
          <g transform={`translate(${250 + 170 * junta} 1720) scale(1.02)`}><Mujer id="Em" tipo="madre" llave={false} t={t} luz="#ffc062" llama={0} cara={1} /></g>
          <g opacity={1 - tramo(t, abrazo, abrazo + 0.3)}><Brillo id="Ek" x={440 + 210 * k} y={1290 - 90 * k} r={200} color="#ffd76a" /><Llave x={440 + 210 * k} y={1230 - 90 * k} s={1.3} giro={-70 * k} /></g>
          <Brillo id="Ea" x={560} y={1050} r={620 * junta + 1} color={ORO} op={0.5 * junta} />
        </Capa><Nieve t={t} />
      </> : <>
        <Cielo id="E1" arriba="#0a0414" medio="#4a1a86" abajo="#14072a" /><Brillo id="Ec" x={540} y={1100} r={900} color="#b45cff" op={0.8 + 0.2 * Math.sin(t * 3)} />
        <Capa prof={0.7} zoom={1 + 0.2 * anda}><Fauces id="Ef" t={t} abre={0.6 + 0.4 * anda} luz="#d59bff" /></Capa>
        <g transform={`translate(${650 - 60 * anda} ${1830 - 160 * anda - Math.abs(Math.sin(t * 6)) * 9}) scale(${0.86 - 0.34 * anda})`}><Ysra t={t} luz="#ffb547" luzAtras="#d59bff" /></g>
        <Motas semilla={105} t={t} n={44} color="#e2b8ff" vy={-80} />
      </>}
      <Corte t={t - corta} semilla={106} />
    </>
  );
};

/* ---------- 6. entrega su nombre ---------- */
export const EscenaEntrega: React.FC<{ t: number; unico: number; nombre: number }> = ({ t, unico, nombre }) => {
  const sale = tramo(t, unico - 0.3, unico + 0.7, REBOTA), va = tramo(t, nombre - 0.35, nombre + 0.6, ACELERA), p = tramo(t, nombre - 0.1, nombre + 1.15, (x) => x), zoom = 1.04 + 0.12 * tramo(t, 0, 4.4, SUAVE);
  return (
    <>
      <Cielo id="F0" arriba="#0a0414" medio={mezcla(sale, "#4a1a86", "#5a3020")} abajo="#14072a" /><Brillo id="Fb" x={540} y={1050} r={900} color={mezcla(sale, "#b45cff", "#ffb03a")} op={0.9 - 0.4 * va} />
      <Capa prof={0.6} zoom={zoom}><Fauces id="Ff" t={t} abre={1 - 0.6 * tramo(t, nombre + 0.5, nombre + 1.1)} luz={mezcla(sale, "#d59bff", "#ffd08a")} /></Capa>
      <Capa prof={1} zoom={zoom}>
        <Disuelve id="Fd" x={-50} y={660} w={980} h={1100} p={p} color="#ffc062"><g transform="translate(610 1690) scale(0.7)"><Ysra t={t} luz="#ffb547" luzAtras="#ffd08a" llama={1 - 0.6 * va} /></g></Disuelve>
        {va < 1 && <><Brillo id="Fn" x={560} y={820 - 40 * va} r={420 * sale + 1} color={AMARILLO} op={0.8 * (1 - va)} /><g opacity={Math.min(1, sale) * (1 - tramo(va, 0.75, 1))}><NombreYsra x={560} y={820 + 230 * va} lado={21 * Math.max(0.01, sale) * (1 - 0.75 * va)} color={mezcla(va, "#ffe9a8", "#ffffff")} va={va * 0.5} /></g></>}
      </Capa>
      <rect width={1080} height={1920} fill="#fff6dc" opacity={0.75 * tramo(t, nombre + 0.45, nombre + 0.6) * (1 - tramo(t, nombre + 0.6, nombre + 1.1))} />
      <Motas semilla={107} t={t} n={50} color={ORO} vy={-60} />
    </>
  );
};

/* ---------- 7. la campana calla ---------- */
export const EscenaCalla: React.FC<{ t: number; callo: number }> = ({ t, callo }) => {
  const p = tramo(t, 0.35, callo + 0.2, (x) => x), quieta = tramo(t, callo - 0.5, callo + 0.3, SUAVE), zoom = 1.12 - 0.12 * tramo(t, 0, 3.2, SUAVE), g = 9 * Math.sin(t * 3.4) * (1 - quieta);
  return (
    <>
      <Cielo id="G0" arriba="#03050c" medio={mezcla(p, "#2b0f52", "#132440")} abajo="#04060d" /><Brillo id="Gb" x={540} y={980} r={800} color={mezcla(p, "#8a2df0", "#3f6ea8")} op={0.75} />
      <Capa prof={0.8} zoom={zoom}>
        <path d="M-300 1560 C200 1530 800 1530 1380 1570 L1380 2400 L-300 2400 Z" fill="#05070f" />
        <g opacity={tramo(p, 0.25, 0.8)} transform="translate(540 1360) scale(1.05)"><Campana id="Gc" angulo={g} badajo={-g * 1.4} luz="#8fb8e8" marcas="#ffe08a" /></g>
        <Disuelve id="Gd" x={-20} y={420} w={1120} h={1420} p={p} color="#b45cff"><g transform="translate(540 1600)"><Criatura t={t} luz="#b45cff" abre={0.25 * (1 - p)} ojos={1 - tramo(t, 0.2, 0.9)} /></g></Disuelve>
        {/* cadenas nuevas y la llave girando por última vez */}
        {[[150, 960, 930, 1290], [930, 960, 150, 1290]].map(([x1, y1, x2, y2], q) => Array.from({ length: 19 }, (_, i) => { const k = i / 18, v = tramo(t, callo - 0.55 + k * 0.4, callo - 0.4 + k * 0.4), x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; return v > 0 && <rect key={`${q}${i}`} x={x - 25} y={y - 15} width={50} height={30} rx={14} fill="none" stroke="#5f7fae" strokeWidth={11} opacity={v} transform={`rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + (i % 2) * 14} ${x} ${y})`} />; }))}
        {/* solo queda su farol */}
        <g opacity={tramo(t, 0.2, 0.8)} transform="translate(860 1470)"><Brillo id="Gf" x={0} y={90} r={360} color="#ffb03a" op={0.85} /><path d="M-52 36 H52 L32 18 H-32 Z M-50 160 H50 V180 H-50 Z" fill={NEGRO} stroke="#ffc062" strokeWidth={3} /><rect x={-40} y={36} width={80} height={124} fill="#ffdc7d" stroke={NEGRO} strokeWidth={7} /></g>
      </Capa>
      <Motas semilla={108} t={t} n={40} color="#cfe3ff" vy={14} />
    </>
  );
};

/* ---------- 8. los nombres vuelven ---------- */
export const EscenaRegreso: React.FC<{ t: number; minero: number; abrazo: number; madre: number; teo: number }> = ({ t, minero, abrazo, madre, teo }) => {
  const c1 = minero - 0.3, c2 = madre - 0.4, cual = t < c1 ? 0 : t < c2 ? 1 : 2, sol = tramo(t, 0, 2.5, SUAVE), r = azar(111), zoom = 1.02 + 0.08 * tramo(t - [0, c1, c2][cual], 0, 3, SUAVE), j = tramo(t, abrazo - 0.5, abrazo + 0.2, REBOTA), h = tramo(t, teo - 0.6, teo + 0.2, SUAVE);
  return (
    <>
      <Cielo id="H0" arriba="#1a1c4a" medio={mezcla(sol, "#8a4a68", "#f0a06a")} abajo="#ffd9a0" /><Brillo id="Hb" x={540} y={[1180, 1050, 1000][cual]} r={950} color="#ffd98a" op={0.55 + 0.4 * sol} />
      {cual === 0 && <Capa prof={0.6} zoom={zoom}>
        <circle cx={540} cy={1260 - 130 * sol} r={150} fill="#fff3cf" />
        <Silueta id="Ha" luz="#ffd9a0" dx={0} dy={8} humo="#5a3a52"><path d="M-300 1330 C100 1240 200 1100 330 1070 L620 1070 C760 1100 980 1230 1380 1300 V1800 H-300 Z M335 1075 V860 L375 740 L415 860 V950 L475 890 L535 950 V780 L580 610 L625 780 V1075 Z" fill="#2a1a34" /></Silueta>
        {[90, 270, 450, 640, 820, 1000].map((x, i) => <Casa key={x} x={x} y={1500 + (i % 2) * 30} a={[190, 160, 200, 170, 210, 180][i]} h={[110, 150, 100, 140, 110, 130][i]} apaga={0} luz="#ffd9a0" />)}<rect x={-300} y={1500} width={1700} height={900} fill="#1a0f22" />
        {/* lluvia de nombres, cada uno a su casa */}
        {Array.from({ length: 14 }, (_, i) => { const x = 70 + (i % 7) * 158 + r() * 30, ini = 0.3 + r() * 1.3, v = tramo(t, ini, ini + 1.5, SUAVE); return <Nombre key={i} semilla={i * 5 + 2} x={x} y={300 + (1000 + (i % 3) * 60 - 300) * v} lado={11} color="#fff0b8" op={tramo(t, ini, ini + 0.3)} />; })}
      </Capa>}
      {cual === 1 && <Capa prof={1} zoom={zoom}>
        <path d="M-300 1640 C200 1600 800 1600 1380 1650 L1380 2400 L-300 2400 Z" fill="#1a0f22" />
        <g transform="translate(600 1660) scale(1.45)"><Vecino id="Hm" tipo="minero" t={t} luz="#ffdf9e" cabeza={-15 * j} /></g>
        <g transform={`translate(${270 + 185 * j} ${1670 - 70 * Math.sin(Math.PI * Math.min(1, j)) - 60 * j}) scale(1.4)`}><Vecino id="Hn" tipo="nina" t={t} luz="#ffdf9e" cabeza={14 * j} /></g>
        <Silueta id="Hbr" luz="#ffdf9e" dx={-7} dy={8}><path d={`M500 1090 C430 1130 ${430 - 30 * j} 1230 ${420 - 10 * j} 1330 L480 1340 C490 1260 520 1200 570 1170 Z`} fill={NEGRO} opacity={j} /></Silueta>
        <Nombre semilla={14} x={450} y={900} lado={19 * Math.max(0.01, j)} color="#fff0b8" /><Estallido semilla={112} t={t - abrazo + 0.3} x={450} y={960} colores={["#fff0b8", AMARILLO]} n={40} alcance={480} />
      </Capa>}
      {cual === 2 && <Capa prof={1} zoom={zoom}>
        <path d="M-300 1690 C200 1650 800 1650 1380 1700 L1380 2400 L-300 2400 Z" fill="#1a0f22" />
        <g opacity={0.95 * h} transform={`translate(760 ${1475 - 20 * h}) scale(0.58)`}><Brillo id="Ht" x={0} y={-250} r={560} color="#fff0c4" /><Teo id="Hteo" t={t} luz="#fff6dc" sonrisa={1} /></g>
        <g transform="translate(330 1720) scale(1.08)"><Mujer id="Hma" tipo="madre" llave={false} t={t} luz="#ffe0a0" llama={0.9 * h} cara={1} /></g>
        {[0, 1].map((i) => { const v = tramo(t, teo - 0.3 + i * 0.5, teo + 0.7 + i * 0.5, ACELERA); return v > 0 && v < 1 && <rect key={i} x={404} y={905 + 330 * v} width={13} height={18} fill="#e8f6ff" />; })}
      </Capa>}
      <Motas semilla={113} t={t} n={46} color="#fff3da" vy={-30} />
      <Corte t={t - c1} semilla={114} /><Corte t={t - c2} semilla={115} />
    </>
  );
};

/* ---------- 9. el plato de más ---------- */
export const EscenaPlato: React.FC<{ t: number; plato: number; quien: number }> = ({ t, plato, quien }) => {
  const p = tramo(t, plato - 0.35, plato + 0.1, REBOTA), z = 1 + 0.24 * tramo(t, plato + 0.4, quien + 0.9, SUAVE), n = Math.sin(t * 9) * 0.05;
  const taza = (x: number, y: number, s: number, op = 1) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}><ellipse cx={0} cy={0} rx={92} ry={24} fill="#2a1a2a" stroke="#ffcf86" strokeWidth={5} /><path d="M-60 -8 C-54 30 54 30 60 -8 Z" fill="#2a1a2a" /><ellipse cx={0} cy={-8} rx={60} ry={15} fill="#8a4a26" stroke="#ffcf86" strokeWidth={4} />{[0, 1, 2].map((i) => { const v = (t * 0.45 + i / 3) % 1; return <rect key={i} x={-22 + i * 20 + Math.sin(v * 6 + i) * 9} y={-30 - 120 * v} width={11} height={11} fill="#ffe9c4" opacity={0.6 * (1 - v)} />; })}</g>;
  return (
    <>
      <Cielo id="I0" arriba="#0c070c" medio="#3a2018" abajo="#0c070c" />
      <g transform={`translate(600 1300) scale(${z}) translate(-600 -1300)`}>
        {/* ventana con nieve */}
        <rect x={610} y={640} width={300} height={360} fill="#1a2350" /><Brillo id="Iw" x={760} y={820} r={330} color="#5a74c8" op={0.6} />{Array.from({ length: 16 }, (_, i) => { const r = azar(i + 500), x = 620 + r() * 280, y = 645 + ((r() * 340 + t * 50) % 345); return <rect key={i} x={x} y={y} width={7} height={7} fill="#e8eeff" />; })}
        <path d="M596 626 H924 V1014 H596 Z M622 652 V988 H898 V652 Z M752 640 H768 V1000 H752 Z M610 812 H910 V828 H610 Z" fillRule="evenodd" fill="#140b10" stroke="#ffcf86" strokeOpacity={0.4} strokeWidth={3} />
        <Brillo id="Iv" x={470} y={1200} r={800 * (1 + n)} color="#ffab4a" op={0.75} />
        {/* silla vacía */}
        <Silueta id="Is" luz="#ffc062" dx={9} dy={7}><path d="M850 960 H884 V1680 H850 Z M1010 960 H1044 V1680 H1010 Z M850 985 H1044 V1030 H850 Z M850 1090 H1044 V1125 H850 Z M820 1330 H1054 V1370 H820 Z" fill={NEGRO} /></Silueta>
        <g transform="translate(200 1740) scale(1.04)"><Mujer id="Im" tipo="madre" llave={false} farol={false} t={t} luz="#ffc062" llama={0} cara={1} /></g>
        {/* mesa */}
        <Silueta id="Ime" luz="#ffc062" dx={0} dy={9}><path d="M250 1390 H960 V1432 H250 Z M300 1430 H340 V1760 H300 Z M880 1430 H920 V1760 H880 Z" fill="#170d12" /></Silueta>
        <path d="M494 1390 V1290 H526 V1390 Z" fill="#e9d6b0" /><path d={`M510 ${1222 + n * 60} C534 1258 530 1284 510 1288 C490 1284 486 1258 510 ${1222 + n * 60} Z`} fill="#fff6d0" />
        {taza(390, 1378, 0.85)}
        {p > 0 && <><Brillo id="Ip" x={780} y={1330} r={270} color="#ffe08a" op={0.75 * tramo(t, plato, quien + 0.3)} />{taza(780, 1378 - 60 * (1 - p), 1, Math.min(1, p))}</>}
        <path d="M-300 1740 H1500 V2400 H-300 Z" fill="#0a0609" />
      </g>
      <Motas semilla={116} t={t} n={30} color="#ffb657" />
    </>
  );
};

/* ---------- 10. alguien encendió los faroles ---------- */
export const EscenaFaroles: React.FC<{ t: number; encendido: number; nadie: number }> = ({ t, encendido, nadie }) => {
  const p = tramo(t, nadie + 0.1, nadie + 1.2, (x) => x);
  return <><Disuelve id="Jd" x={330} y={600} w={0} h={0} p={0} color={ORO}><EscenaCalle t={t} encendia={encendido - 1.1} olvidado={900} ysra={0} /></Disuelve>
    {/* apenas un reflejo de ella, que se va antes de que alguien lo note */}
    {p < 1 && <g opacity={0.6 * tramo(t, encendido, encendido + 0.8)}><Disuelve id="Jy" x={10} y={770} w={840} h={930} p={p} color="#ffc062"><g transform="translate(580 1650) scale(0.6)"><Ysra t={t} luz="#ffdf9e" luzAtras="#ffb547" /></g></Disuelve></g>}
    <Nieve t={t} n={60} /></>;
};

/* ---------- 11. otro pueblo, otra campana ---------- */
export const EscenaLejos: React.FC<{ t: number; otra: number; mueve: number }> = ({ t, otra, mueve }) => {
  const zoom = 1 + 0.55 * tramo(t, otra - 0.4, mueve + 0.7, SUAVE), g = 13 * tramo(t, mueve - 0.1, mueve + 0.5) * Math.sin((t - mueve) * 3.2), ojos = tramo(t, mueve + 0.35, mueve + 0.6), luz = mezcla(ojos, "#7fd8b8", "#ff7a6a");
  return (
    <>
      <Cielo id="K0" arriba="#020a0c" medio={mezcla(ojos, "#0d3a3a", "#401a22")} abajo="#03090c" />
      <g transform={`translate(540 940) scale(${zoom}) translate(-540 -940)`}>
        <Brillo id="Kb" x={540} y={960} r={800} color={mezcla(ojos, "#2f9a80", "#d0382f")} op={0.7} />
        {/* mar y acantilado */}
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-300 ${1500 + i * 44} ${Array.from({ length: 12 }, (_, k) => `q75 ${(k % 2 ? 16 : -16) * Math.sin(t * 1.3 + i)} 150 0`).join(" ")}`} stroke={luz} strokeOpacity={0.32 - i * 0.025} strokeWidth={5} fill="none" />)}
        <Silueta id="Kf" luz={luz} dx={8} dy={8} humo="#17383a">
          <path d="M220 1720 L270 1480 L330 1400 L350 1260 H730 L760 1380 L830 1470 L900 1720 Z" fill="#071416" />
          {/* torre abierta */}
          <path d="M390 1270 V760 H440 V1080 H640 V760 H690 V1270 Z M360 770 L540 560 L720 770 Z M400 1080 H680 V1120 H400 Z" fill="#071416" />
        </Silueta>
        <g transform="translate(540 1045) scale(0.36)"><Campana id="Kc" angulo={g} badajo={-g * 1.5} luz={luz} marcas={mezcla(ojos, "#2c6458", "#ffb0a0")} /></g>
        {[[250, 1440, 100, 60], [820, 1430, 110, 70], [900, 1500, 120, 60]].map(([x, y, a, h], i) => <Casa key={i} x={x} y={y} a={a} h={h} apaga={0} luz={luz} />)}
        {[0, 0.25].map((d) => <Onda key={d} t={t - mueve - 0.3 - d} x={540} y={960} color={luz} alcance={620} dura={1.6} />)}
        {/* algo mira desde lo alto, más grande que la torre */}
        <g opacity={ojos}>{[-1, 1].map((s) => <g key={s}><Brillo id={`Ko${s}`} x={540 + s * 215} y={700} r={150} color="#ff5a48" />{[0, 1, 2, 3].map((i) => <rect key={i} x={540 + s * 215 - 48 + i * 24} y={690 + (s > 0 ? -i : i - 3) * 10 + 12} width={23} height={30} fill="#ffe0d6" />)}</g>)}</g>
      </g>
      <Niebla id="Kn" t={t} y={1560} color={mezcla(ojos, "#2f7a72", "#8a3a3a")} op={0.4} />
      <Motas semilla={118} t={t} n={44} color={luz} vy={60} />
    </>
  );
};
