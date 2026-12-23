/** Prueba de estilo: arranque de "La campana de Varnholt" (historia original del canal). */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Almendra";
import { azar } from "../tres/comun";
import { ALTO, AMARILLO, ANCHO, Brillo, Capa, Cielo, Corte, Estallido, mezcla, Motas, Niebla, Onda, REBOTA, Silueta, SUAVE, tramo, useMarco, VIOLETA } from "./comun";
import { Campana, Criatura, Vecino, Ysra } from "./figuras";

export const { fontFamily } = loadFont("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });

export type Palabra = { texto: string; inicio: number; fin: number };
export type DatosVarnholt = { voz: string; inicioVoz: number; palabras: Palabra[]; musica: string | null };

const CLAVES = ["sola", "olvidó", "Ysra", "oír"];
export const limpia = (s: string) => s.replace(/[^\p{L}]/gu, "");
const cuando = (p: Palabra[], palabra: string, vez = 0) => p.filter((x) => limpia(x.texto) === palabra)[vez].inicio;
export const duracionVarnholt = (p: Palabra[]) => p[p.length - 1].fin + 1.9;

/** Balanceo que nace de un golpe y se va apagando. */
const balanceo = (t: number, golpe: number, fuerza: number) => (t < golpe ? 0 : fuerza * Math.sin((t - golpe) * 3.3) * Math.exp(-(t - golpe) * 0.42) * tramo(t, golpe, golpe + 0.25));

/** La música baja mientras se habla y sube en las pausas (promedio de 0,5 s para que no se note el cambio). */
export const volumenMusica = (t: number, p: Palabra[]) => {
  let habla = 0;
  for (let i = -5; i <= 5; i++) if (p.some((x) => t + i * 0.05 > x.inicio - 0.12 && t + i * 0.05 < x.fin + 0.12)) habla++;
  return 0.62 - 0.3 * (habla / 11);
};

export const EscenaCripta: React.FC<{ t: number; sola: number }> = ({ t, sola }) => {
  const rojo = tramo(t, sola - 0.05, sola + 0.45);
  const luz = mezcla(rojo, "#8fb8e8", "#c77dff"), ang = balanceo(t, 0, 5) + balanceo(t, sola, 15);
  const zoom = 1.75 - 0.72 * tramo(t, 0.05, 2.6, SUAVE) + 0.05 * tramo(t, 2.6, sola, SUAVE) + 0.17 * tramo(t, sola, sola + 0.5, REBOTA);
  const arco = (x: number, a: number, y: number) => `M${x - a} 1500 L${x - a} ${y} C${x - a} ${y - a * 1.1} ${x - a * 0.3} ${y - a * 1.7} ${x} ${y - a * 2} C${x + a * 0.3} ${y - a * 1.7} ${x + a} ${y - a * 1.1} ${x + a} ${y} L${x + a} 1500 Z`;
  return (
    <>
      <Cielo id="c1" arriba="#04050d" medio={mezcla(rojo, "#13233f", "#321257")} abajo="#05060e" />
      <Capa prof={0.35} zoom={zoom}>
        <Brillo id="b1" x={540} y={1010} r={820} color={mezcla(rojo, "#3f6ea8", "#8b35e0")} op={0.65 + 0.35 * rojo} />
        <path d={`M-300 -300 H1380 V1500 H-300 Z ${arco(540, 330, 880)} ${arco(20, 150, 960)} ${arco(1060, 150, 960)}`} fillRule="evenodd" fill={mezcla(rojo, "#0b1222", "#170a2a")} />
      </Capa>
      {/* rayo que baja de la abadía */}
      <Capa prof={0.5} zoom={zoom}><path d="M455 -300 L625 -300 L890 1500 L190 1500 Z" fill={luz} opacity={0.1 + 0.05 * rojo} /></Capa>
      <Niebla id="n1" t={t} y={1440} color={mezcla(rojo, "#4a6a96", "#7a3fc0")} op={0.4} />
      <Capa prof={1} zoom={zoom}>
        <Silueta id="piso1" luz={luz} dx={0} dy={7} fuerza={0.7}><path d="M-300 1490 L180 1490 L210 1460 L870 1460 L900 1490 L1380 1490 L1380 2300 L-300 2300 Z" fill="#080a14" /></Silueta>
        {/* yugo y cadenas que prohíben tocarla */}
        <Silueta id="yugo" luz={luz} dx={0} dy={9}><path d="M170 640 L910 640 L910 700 L170 700 Z M215 690 L275 690 L250 1465 L190 1465 Z M805 690 L865 690 L890 1465 L830 1465 Z" fill="#0d0a18" /></Silueta>
        <g transform="translate(540 1235)">
          <Campana id="camp" angulo={ang} badajo={-ang * 1.5} luz={luz} marcas={mezcla(rojo, "#41618c", "#e9c9ff")} />
        </g>
        {[-1, 1].map((s) => {
          const suelta = tramo(t, sola, sola + 0.7, Easing.in(Easing.quad));
          return <g key={s} opacity={1 - suelta} transform={`translate(${s * 160 * suelta} ${420 * suelta * suelta})`}>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={540 + s * (285 - i * 27) - 17} y={870 + i * 52} width={34} height={46} rx={14} fill="none" stroke="#1a2236" strokeWidth={11} transform={`rotate(${s * 28} ${540 + s * (285 - i * 27)} ${890 + i * 52})`} />)}</g>;
        })}
        <Onda t={t - 0.02} x={540} y={1130} color="#cfe3ff" /><Estallido semilla={5} t={t} x={540} y={1100} colores={["#cfe3ff", "#7fa7dc", AMARILLO]} />
        <Onda t={t - sola} x={540} y={1130} color="#e9c9ff" /><Onda t={t - sola - 0.22} x={540} y={1130} color={VIOLETA} />
        <Estallido semilla={9} t={t - sola} x={540} y={1100} colores={["#e9c9ff", VIOLETA, AMARILLO]} n={80} alcance={1150} dura={1.2} />
      </Capa>
      <Motas semilla={3} t={t} n={46} color={luz} vy={26} />
    </>
  );
};

export const Casa: React.FC<{ x: number; y: number; a: number; h: number; apaga: number; luz: string }> = ({ x, y, a, h, apaga, luz }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-a / 2} 0 L${-a / 2} ${-h} L${-a / 2 - 18} ${-h} L0 ${-h - a * 0.75} L${a / 2 + 18} ${-h} L${a / 2} ${-h} L${a / 2} 0 Z M${a * 0.18} ${-h - a * 0.3} V${-h - a * 0.82} H${a * 0.34} V${-h - a * 0.2} Z`} fill="#0a0d1c" stroke={luz} strokeOpacity={0.35} strokeWidth={3} />
    {[-0.22, 0.2].map((k) => <rect key={k} x={a * k - 13} y={-h * 0.72} width={26} height={34} fill={mezcla(apaga, "#ffc65a", "#161a30")} />)}
  </g>
);

export const EscenaPueblo: React.FC<{ t: number; olvido: number }> = ({ t, olvido }) => {
  const ap = tramo(t, olvido, olvido + 0.7), zoom = 1 + 0.12 * tramo(t, 0, olvido + 3, SUAVE), luz = mezcla(ap, "#ffb657", "#b47cff");
  const vecinos = [{ x: 235, y: 1590, tipo: "minero", e: 1.05, alto: 600 }, { x: 590, y: 1640, tipo: "abuela", e: 1.1, alto: 500 }, { x: 855, y: 1600, tipo: "nina", e: 1.15, alto: 350 }] as const;
  return (
    <>
      <Cielo id="c2" arriba="#050817" medio={mezcla(ap, "#1c2f58", "#3a1a63")} abajo="#070a18" />
      <Capa prof={0.15} zoom={zoom}><circle cx={800} cy={560} r={92} fill={mezcla(ap, "#dfe8f7", "#c9a4f2")} /><Brillo id="luna" x={800} y={560} r={430} color={mezcla(ap, "#7f9fd0", "#9a5be0")} op={0.7} /></Capa>
      <Capa prof={0.35} zoom={zoom}>
        {/* abadía en el cerro */}
        <Brillo id="b2" x={400} y={900} r={620} color="#9a3ff0" op={ap} />
        <Silueta id="abadia" luz={mezcla(ap, "#6f8fc4", "#c77dff")} dx={-6} dy={6}>
          <path d="M-300 1330 C0 1270 120 1130 250 1096 L560 1096 C700 1140 900 1270 1380 1310 L1380 1700 L-300 1700 Z" fill="#0a1024" />
          <path d="M262 1100 L262 800 L300 640 L338 800 L338 900 L400 836 L462 900 L462 760 L516 540 L570 760 L570 1100 Z" fill="#0a1024" />
        </Silueta>
        <path d="M494 880 L494 830 C494 800 538 800 538 830 L538 880 Z M382 960 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0" fill={mezcla(ap, "#223559", "#e2b8ff")} />
      </Capa>
      <Niebla id="n2" t={t} y={1290} color={mezcla(ap, "#54719f", "#7d46bd")} op={0.42} />
      <Capa prof={0.65} zoom={zoom}>
        <Casa x={60} y={1470} a={230} h={150} apaga={tramo(t, olvido + 0.1, olvido + 0.25)} luz={luz} /><Casa x={380} y={1440} a={180} h={120} apaga={tramo(t, olvido + 0.35, olvido + 0.5)} luz={luz} />
        <Casa x={690} y={1445} a={200} h={130} apaga={tramo(t, olvido + 0.6, olvido + 0.75)} luz={luz} /><Casa x={1010} y={1475} a={250} h={170} apaga={tramo(t, olvido + 0.85, olvido + 1)} luz={luz} />
        <rect x={-300} y={1430} width={1700} height={900} fill="#080b18" />
      </Capa>
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1580 C100 1540 800 1550 1380 1590 L1380 2400 L-300 2400 Z" fill="#05070f" />
        {vecinos.map((v, i) => {
          const r = azar(i * 7 + 2), ini = olvido + i * 0.14;
          return (
            <g key={v.tipo}>
              <g transform={`translate(${v.x} ${v.y}) scale(${v.e})`}><Vecino id={`vec-${v.tipo}`} tipo={v.tipo} t={t} luz={luz} cabeza={(i === 1 ? -1 : 1) * 15 * tramo(t, ini + 0.3, ini + 1, SUAVE)} /></g>
              {/* su recuerdo: un nombre de luz que la campana se lleva píxel a píxel */}
              {Array.from({ length: 40 }, (_, k) => {
                if (r() < 0.42) return null;
                const x0 = v.x - 72 + (k % 10) * 15, y0 = v.y - v.alto * v.e - 90 + Math.floor(k / 10) * 15 + Math.sin(t * 2 + i) * 7;
                const va = tramo(t, ini + r() * 0.8, ini + 1.5 + r() * 0.9, Easing.in(Easing.cubic)), lado = 13 * tramo(t, 0.15 + i * 0.12, 0.5 + i * 0.12, REBOTA) * (1 - 0.5 * va);
                return va < 1 ? <rect key={k} x={x0 + (516 - x0) * va + Math.sin(va * Math.PI) * 90 * (i - 1)} y={y0 + (860 - y0) * va} width={lado} height={lado} fill={mezcla(va * 1.6, "#ffd76a", "#d9a5ff")} /> : null;
              })}
            </g>
          );
        })}
      </Capa>
      <Motas semilla={8} t={t} n={40} color="#b9c7ea" vy={18} />
    </>
  );
};

const EscenaMina: React.FC<{ t: number; porque: number; oir: number }> = ({ t, porque, oir }) => {
  const sube = tramo(t, porque - 0.5, porque + 1, SUAVE), grito = tramo(t, oir - 0.1, oir + 0.3, REBOTA);
  const zoom = 1.42 - 0.42 * tramo(t, porque - 0.7, porque + 0.9, SUAVE) + 0.05 * tramo(t, 0, porque - 0.7) + 0.05 * grito;
  const temblor = grito * 7 * Math.exp(-Math.max(0, t - oir) * 1.1);
  return (
    <>
      <Cielo id="c3" arriba="#04030b" medio={mezcla(sube, "#1d1420", "#2c1050")} abajo="#07050d" />
      <Capa prof={0.3} zoom={zoom}><Brillo id="b3" x={420} y={900} r={900} color="#7a25d8" op={0.85 * sube} /></Capa>
      <Capa prof={0.55} zoom={zoom} x={Math.sin(t * 61) * temblor} y={Math.cos(t * 53) * temblor}>
        <g transform={`translate(440 ${1465 + 700 * (1 - sube)}) scale(${0.86 + 0.05 * grito})`} opacity={sube}>
          <Criatura t={t} luz="#b45cff" abre={0.12 * sube + 1.1 * grito} ojos={tramo(t, porque + 0.1, porque + 0.45)} />
        </g>
      </Capa>
      {/* entibado de la mina */}
      <Capa prof={0.85} zoom={zoom}>
        <Silueta id="mina" luz={mezcla(sube, "#e08a34", "#a65cf0")} dx={6} dy={8} humo="#2b1f33">
          <path d="M-300 -300 L-300 2300 L6 2300 L40 1560 L-4 1180 L48 820 L10 480 L200 300 L520 236 L860 300 L1066 470 L1032 860 L1080 1200 L1046 1560 L1080 2300 L1380 2300 L1380 -300 Z" fill="#0a0710" />
          <path d="M-20 330 L1100 296 L1102 366 L-18 400 Z M28 390 L92 388 L78 1700 L8 1700 Z M988 366 L1050 364 L1072 1700 L1000 1700 Z" fill="#100b18" />
        </Silueta>
      </Capa>
      <Niebla id="n3" t={t} y={1560} color={mezcla(sube, "#6b4530", "#6d3aa8")} op={0.36} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1640 C200 1606 760 1620 1380 1650 L1380 2400 L-300 2400 Z" fill="#050309" />
        <ellipse cx={560} cy={1690} rx={470} ry={60} fill="#ffb03a" opacity={0.16} />
        <g transform={`translate(${720 + 90 * sube} 1665) scale(${0.84 - 0.18 * sube})`}><Ysra t={t} luz="#ffb547" luzAtras="#8d4fd0" /></g>
        {/* el grito choca y se parte alrededor de ella */}
        {[0, 0.2, 0.4, 0.6].map((d) => <Onda key={d} t={t - oir - d} x={400} y={960} color={d % 0.4 ? VIOLETA : "#e9c9ff"} alcance={1000} dura={1.5} />)}
      </Capa>
      <Motas semilla={12} t={t} n={44} color={mezcla(sube, "#ffb657", "#c98bff")} />
    </>
  );
};

/** Frases cortas arriba: gris lo dicho, blanca la palabra actual, amarilla la clave con subrayado de píxeles. */
export const Texto: React.FC<{ t: number; palabras: Palabra[]; claves?: string[] }> = ({ t, palabras, claves = CLAVES }) => {
  const lejos = useMarco().x < 0;
  const frases: Palabra[][] = [[]];
  palabras.forEach((p, n) => {
    const f = frases[frases.length - 1];
    f.push(p);
    if (/[.,:?]$/.test(p.texto) || (f.length >= 4 && p.texto.length > 3 && palabras.slice(n + 1, n + 3).every((q) => !/[.,]$/.test(q.texto)))) frases.push([]);
  });
  const llenas = frases.filter((f) => f.length), i = llenas.findIndex((f, k) => t >= f[0].inicio - 0.06 && t < Math.min(f[f.length - 1].fin + 0.7, (llenas[k + 1]?.[0].inicio ?? 1e9) - 0.06));
  if (i < 0) return null;
  const f = llenas[i], sale = 1 - tramo(t, f[f.length - 1].fin + 0.5, f[f.length - 1].fin + 0.7, SUAVE);
  return (
    <div style={{ position: "absolute", top: lejos ? 374 : 262, left: lejos ? 135 : 90, right: lejos ? 135 : 90, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 22, rowGap: 6, fontFamily, fontWeight: 700, fontSize: lejos ? 78 : 86, lineHeight: 1.12, opacity: sale, textShadow: "0 4px 26px rgba(0,0,0,.95), 0 2px 5px rgba(0,0,0,.9)" }}>
      {f.map((p, k) => {
        const e = tramo(t, p.inicio - 0.06, p.inicio + 0.16, REBOTA), activa = t < (f[k + 1]?.inicio ?? 1e9), clave = claves.includes(limpia(p.texto));
        return (
          <span key={k} style={{ position: "relative", opacity: 0.22 + 0.78 * Math.min(1, e), transform: `scale(${0.94 + 0.06 * e})`, color: clave && e > 0 ? AMARILLO : activa && e > 0 ? "#fff" : "#b3adc6" }}>
            {p.texto}
            {clave && <span style={{ position: "absolute", left: 0, bottom: -12, display: "flex", gap: 6 }}>{Array.from({ length: Math.round(limpia(p.texto).length * 2.1) }, (_, j) => <i key={j} style={{ width: 12, height: 12, background: VIOLETA, transform: `scale(${tramo(t, p.inicio + j * 0.03, p.inicio + 0.12 + j * 0.03, REBOTA)})` }} />)}</span>}
          </span>
        );
      })}
    </div>
  );
};

export const Varnholt: React.FC<DatosVarnholt> = ({ voz, inicioVoz, palabras, musica }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const t = useCurrentFrame() / fps, seg = (s: number) => Math.round(s * fps);
  const sola = cuando(palabras, "sola"), pueblo = cuando(palabras, "Y") - 0.22, mina = cuando(palabras, "Solo") - 0.25;
  const olvido = cuando(palabras, "olvidó"), porque = cuando(palabras, "Porque"), oir = cuando(palabras, "oír"), fin = durationInFrames / fps;
  return (
    <AbsoluteFill style={{ background: "#05040a" }}>
      <svg width={ANCHO} height={ALTO} viewBox={`0 0 ${ANCHO} ${ALTO}`}>
        {t < pueblo ? <EscenaCripta t={t} sola={sola} /> : t < mina ? <EscenaPueblo t={t - pueblo} olvido={olvido - pueblo} /> : <EscenaMina t={t - mina} porque={porque - mina} oir={oir - mina} />}
        <defs><radialGradient id="vin" cx="0.5" cy="0.52" r="0.72"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.72} /></radialGradient>
          <linearGradient id="techo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#030208" stopOpacity={0.75} /><stop offset="1" stopColor="#030208" stopOpacity={0} /></linearGradient></defs>
        <rect width={ANCHO} height={ALTO} fill="url(#vin)" /><rect width={ANCHO} height={620} fill="url(#techo)" />
        <rect width={ANCHO} height={ALTO} fill="#efe4ff" opacity={0.85 * (1 - tramo(t, 0, 0.3)) + (t >= sola ? 0.6 * (1 - tramo(t, sola, sola + 0.35)) : 0)} />
        <Corte t={t - pueblo} semilla={21} /><Corte t={t - mina} semilla={34} />
        <rect width={ANCHO} height={ALTO} fill="#05040a" opacity={tramo(t, fin - 0.45, fin - 0.05, SUAVE)} />
      </svg>
      <Texto t={t} palabras={palabras} />
      <Sequence from={seg(inicioVoz)}><Audio src={staticFile(voz)} volume={1} /></Sequence>
      <Audio src={staticFile("varnholt/campana.wav")} volume={(f) => 0.6 * (1 - 0.55 * tramo(f / fps, 0.5, 1.2))} />
      <Sequence from={seg(sola)}><Audio src={staticFile("varnholt/campana.wav")} volume={(f) => 0.62 * (1 - 0.5 * tramo(f / fps, 0.8, 1.6))} /></Sequence>
      {/* cuando sabemos que Ysra no oye, el mundo queda en silencio */}
      <Audio src={staticFile("varnholt/viento.wav")} volume={(f) => 0.16 * (1 - tramo(f / fps, oir - 0.1, oir + 0.25))} />
      {musica && <Audio src={staticFile(musica)} volume={(f) => volumenMusica(f / fps, palabras) * (1 - tramo(f / fps, oir - 0.1, oir + 0.25))} />}
    </AbsoluteFill>
  );
};
