/** Escenas de la parte 2 de "La campana de Varnholt". t = segundos desde que empieza la escena. */
import React from "react";
import { Easing } from "remotion";
import { azar } from "../tres/comun";
import { AMARILLO, Brillo, Capa, Cielo, Corte, Estallido, mezcla, Motas, Niebla, Onda, REBOTA, Silueta, SUAVE, tramo, VIOLETA } from "./comun";
import { EscenaDientes, Farola, NEGRO, Nombre } from "./escenasVarnholt";
import { Campana, Criatura, Vecino, Ysra } from "./figuras";
import { Casa } from "./Varnholt";

const ORO = "#ffc76a";

/* ---------- personajes nuevos ---------- */
export const Llave: React.FC<{ x: number; y: number; s: number; giro?: number; color?: string }> = ({ x, y, s, giro = 0, color = "#ffd76a" }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} fill={color}>
    <path fillRule="evenodd" d="M0 0 a26 26 0 1 0 0.1 0 Z M0 14 a12 12 0 1 1 -0.1 0 Z" /><path d="M-6 50 H6 V140 H-6 Z M6 104 H28 V116 H6 Z M6 126 H34 V140 H6 Z" />
  </g>
);

/** Mujer de pie que mira a la derecha, con un farol de mano. La primera farolera lleva sombrero; la madre, moño y llave. */
export const Mujer: React.FC<{ id: string; tipo: "primera" | "madre"; t: number; luz: string; llama: number; cara?: number; llave?: boolean; farol?: boolean }> = ({ id, tipo, t, luz, llama, cara = 0, llave = true, farol = true }) => {
  const b = Math.sin(t * 1.6) * 4, tela = Math.sin(t * 1.2) * 12;
  return (
    <g>
      <Silueta id={`${id}-cuerpo`} luz={luz} dx={-10} dy={7} humo="#3b3357">
        <path d={`M${-170 - tela} 0 C-130 -250 -146 -420 -112 -560 C-100 -650 -60 -694 -30 ${-704 + b} L36 ${-704 + b} C90 -684 112 -630 114 -560 C122 -400 146 -200 ${190 - tela * 0.5} 0 C90 16 -70 16 ${-170 - tela} 0 Z`} fill={NEGRO} />
        {tipo === "madre" && <path d={`M-128 -470 C-140 -640 -80 -716 0 ${-716 + b} C86 -712 128 -640 134 -500 L60 -430 L20 -520 L-60 -400 Z`} fill="#141024" />}
        <g transform={`translate(0 ${b})`}>
          <path d="M-45 -800 C-45 -860 10 -880 50 -855 C70 -842 74 -820 72 -806 L92 -778 L76 -770 L78 -748 C66 -728 36 -726 16 -730 L18 -690 L-42 -690 L-34 -740 C-44 -760 -46 -780 -45 -800 Z" fill={NEGRO} />
          {tipo === "madre"
            ? <path d="M58 -842 C40 -896 -50 -896 -66 -826 C-66 -790 -52 -760 -36 -742 C-24 -780 0 -826 58 -842 Z M-62 -888 a38 38 0 1 0 0.1 0 Z" fill={NEGRO} />
            : <path d="M-150 -818 C-80 -852 90 -862 170 -826 C100 -816 -60 -806 -150 -818 Z M-60 -834 C-70 -930 -30 -936 10 -934 C56 -936 88 -920 78 -838 Z" fill={NEGRO} />}
        </g>
      </Silueta>
      <g opacity={cara} transform={`translate(0 ${b})`}>
        <defs><linearGradient id={`${id}-cara`} x1="1" x2="0"><stop offset="0" stopColor="#d98a45" /><stop offset="0.5" stopColor="#5b3029" stopOpacity={0.8} /><stop offset="1" stopColor="#120b18" stopOpacity={0} /></linearGradient></defs>
        <path d="M6 -826 C40 -846 74 -830 72 -806 L92 -778 L76 -770 L78 -748 C66 -728 36 -726 16 -730 C0 -760 -6 -800 6 -826 Z" fill={`url(#${id}-cara)`} /><path d="M46 -806 L66 -802" stroke="#120b18" strokeWidth={7} strokeLinecap="round" />
      </g>
      {tipo === "madre" && llave && <>
        <Llave x={182} y={-418 + b} s={1.05} giro={Math.sin(t * 2) * 9} />
        <Brillo id={`${id}-llave`} x={182} y={-340} r={130} color="#ffd76a" op={0.55} />
        <Silueta id={`${id}-brazo2`} luz={luz} dx={-5} dy={8}><path d="M30 -590 C70 -480 120 -440 190 -446 L198 -392 C110 -376 30 -420 -10 -520 Z" fill={NEGRO} /></Silueta>
      </>}
      {/* farol de mano */}
      {farol && <g transform={`translate(280 ${-575 + b}) rotate(${Math.sin(t * 1.7) * 5})`}>
        <Brillo id={`${id}-halo`} x={0} y={90} r={430} color="#ffb03a" op={0.85 * llama} />
        <path d="M-30 32 C-30 -14 30 -14 30 32" stroke={NEGRO} strokeWidth={8} fill="none" />
        <path d="M-46 36 H46 L30 22 H-30 Z M-44 146 H44 V162 H-44 Z" fill={NEGRO} stroke={luz} strokeOpacity={0.6} strokeWidth={3} />
        <rect x={-35} y={36} width={70} height={110} fill={mezcla(llama, "#1c1a2c", "#ffdc7d")} stroke={mezcla(llama, "#4d4a6e", "#0d0a18")} strokeWidth={6} /><path d="M0 36 V146 M-35 90 H35" stroke={NEGRO} strokeWidth={6} />
        {llama > 0.1 && <path d="M0 52 C22 84 22 112 0 132 C-22 112 -22 84 0 52 Z" fill="#fffbe6" opacity={llama} />}
      </g>}
      <Silueta id={`${id}-brazo`} luz={luz} dx={-5} dy={8}><path d={`M60 ${-656 + b} C140 -624 210 -612 286 ${-608 + b} L292 ${-556 + b} C200 -540 110 -546 50 -570 Z`} fill={NEGRO} /></Silueta>
    </g>
  );
};

/** Teo, el hermano: gorro con pompón, bufanda al viento. */
export const Teo: React.FC<{ id: string; t: number; luz: string; sonrisa: number }> = ({ id, t, luz, sonrisa }) => {
  const b = Math.sin(t * 2) * 4, v = Math.sin(t * 2.6) * 16;
  return (
    <g>
      <Silueta id={id} luz={luz} dx={-9} dy={9} humo="#5a3a2a">
        <path d={`M-230 420 C-200 -80 -130 -190 -60 -206 L60 -206 C130 -190 200 -80 230 420 Z M70 -214 C150 -230 220 ${-200 + v} 300 ${-236 + v} L290 ${-170 + v} C220 ${-140 + v} 140 -170 70 -160 Z`} fill="#1a0f14" />
        <path d="M-96 -226 C-60 -180 60 -180 96 -226 L104 -176 C50 -130 -50 -130 -104 -176 Z" fill="#241318" />
        <g transform={`translate(0 ${b}) rotate(${Math.sin(t * 1.4) * 3})`}><path d="M-122 -340 C-126 -240 -60 -190 0 -190 C60 -190 126 -240 122 -340 Z" fill="#1a0f14" /><path d="M-140 -330 C-130 -470 -60 -520 0 -520 C60 -520 130 -470 140 -330 C60 -356 -60 -356 -140 -330 Z M0 -580 a40 40 0 1 0 0.1 0 Z" fill="#241318" /></g>
      </Silueta>
      <g transform={`translate(0 ${b}) rotate(${Math.sin(t * 1.4) * 3})`} stroke="#ffe3a8" strokeWidth={11} strokeLinecap="round" fill="none">
        <path d="M-66 -296 q18 -22 36 0 M30 -296 q18 -22 36 0" /><path d={`M${-46 * sonrisa} -248 Q0 ${-248 + 52 * sonrisa} ${46 * sonrisa} -248`} />
      </g>
    </g>
  );
};

/* ---------- 1. el diente: el nombre ya está escrito y empieza a soltarse ---------- */
export const EscenaNombre: React.FC<{ t: number; olvidara: number }> = ({ t, olvidara }) => {
  const zoom = 1.32 - 0.32 * tramo(t, 0.05, 2.4, SUAVE) + 0.1 * tramo(t, olvidara - 0.2, olvidara + 0.8, SUAVE), entra = tramo(t, 1.6, 3.2, SUAVE);
  return (
    <>
      <g transform={`translate(540 700) scale(${zoom}) translate(-540 -700)`}><EscenaDientes t={t + 6} ultimo={0} letras={[0, 0.3, 0.6, 0.9]} />
        <Estallido semilla={81} t={t - olvidara} x={540} y={700} colores={[AMARILLO, "#ffe9a8", VIOLETA]} n={60} alcance={420} />
        <Estallido semilla={82} t={t} x={540} y={700} colores={[AMARILLO, "#ffe9a8", VIOLETA]} n={70} alcance={900} />
      </g>
      <g transform={`translate(${880 - 90 * entra} ${2080 - 210 * entra}) scale(0.78)`} opacity={entra}><Ysra t={t} luz="#ffb547" luzAtras="#d59bff" /></g>
    </>
  );
};

/* ---------- 2. el rugido no sirve: le muestra recuerdos ---------- */
export const EscenaRugido: React.FC<{ t: number; rugio: number; peor: number; recuerdos: number }> = ({ t, rugio, peor, recuerdos }) => {
  const grito = tramo(t, rugio - 0.1, rugio + 0.25, REBOTA) * (1 - tramo(t, rugio + 1.5, rugio + 2.3, SUAVE)), oro = tramo(t, peor, recuerdos + 0.3, SUAVE);
  const zoom = 1.02 + 0.14 * tramo(t, peor - 0.6, recuerdos + 0.6, SUAVE), tiembla = 14 * grito * Math.exp(-Math.max(0, t - rugio) * 0.7);
  return (
    <>
      <Cielo id="g0" arriba="#04030b" medio={mezcla(oro, "#3a1268", "#4a2716")} abajo="#07050d" />
      <Capa prof={0.3} zoom={zoom}><Brillo id="gb" x={440} y={950} r={950} color={mezcla(oro, "#8a2df0", "#d9812c")} op={0.6 + 0.35 * grito} /></Capa>
      <Capa prof={0.6} zoom={zoom} x={Math.sin(t * 61) * tiembla} y={Math.cos(t * 53) * tiembla}>
        <g transform="translate(400 1490) scale(0.94)"><Criatura t={t} luz={mezcla(oro, "#b45cff", "#ffb45c")} abre={0.15 + 1.05 * grito + 0.75 * oro} ojos={1} /></g>
        <Brillo id="garg" x={400} y={960} r={420} color={ORO} op={oro} />
      </Capa>
      <Niebla id="gn" t={t} y={1560} color={mezcla(oro, "#6d3aa8", "#a86a3a")} op={0.36} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1640 C200 1606 760 1620 1380 1650 L1380 2400 L-300 2400 Z" fill="#050309" />
        <g transform="translate(850 1665) scale(0.62)"><Ysra t={t} luz="#ffb547" luzAtras="#8d4fd0" /></g>
        {[0, 0.22, 0.44, 0.66].map((d) => <Onda key={d} t={t - rugio - d} x={400} y={960} color={d % 0.44 ? VIOLETA : "#e9c9ff"} alcance={1000} dura={1.4} />)}
        {/* recuerdos que salen de la boca como luces tibias */}
        {Array.from({ length: 9 }, (_, i) => { const p = tramo(t, peor + i * 0.13, peor + 1.5 + i * 0.13), a = i * 2.4; return p > 0 && <g key={i} opacity={Math.min(1, p * 3)}><Brillo id={`gr${i}`} x={400 + (60 + 34 * i) * p * Math.cos(a) + 130 * p} y={960 + 300 * p * Math.sin(a) + 40} r={90} color={ORO} /><rect x={400 + (60 + 34 * i) * p * Math.cos(a) + 130 * p - 13} y={960 + 300 * p * Math.sin(a) + 27} width={26} height={26} fill="#fff0c4" transform={`rotate(${0})`} /></g>; })}
      </Capa>
      <Motas semilla={61} t={t} n={44} color={mezcla(oro, "#c98bff", ORO)} />
    </>
  );
};

/* ---------- 3. los recuerdos: casa, farol, Teo ---------- */
export const EscenaRecuerdos: React.FC<{ t: number; farol: number; teo: number }> = ({ t, farol, teo }) => {
  const cual = t < farol ? 0 : t < teo ? 1 : 2, l = t - [0, farol, teo][cual], zoom = 1.02 + 0.1 * tramo(l, 0, 3.6, SUAVE);
  return (
    <>
      <Cielo id="m0" arriba="#24100f" medio={["#8a4526", "#7a3b2c", "#a2562c"][cual]} abajo="#2a1412" />
      <Brillo id="mb" x={540} y={[1120, 860, 1000][cual]} r={900} color="#ffb861" op={0.85} />
      {cual === 0 && <Capa prof={1} zoom={zoom}>
        <path d="M-300 1260 L60 1050 L330 1200 L700 980 L1000 1180 L1380 1040 L1380 1700 H-300 Z" fill="#5b2a20" />
        <path d="M-300 1500 C200 1450 800 1450 1380 1510 L1380 2400 L-300 2400 Z" fill="#1c0d10" />
        <g transform="translate(540 1520) scale(2.1)"><Casa x={0} y={0} a={230} h={170} apaga={0} luz="#ffcf86" /></g>
        <Brillo id="mv" x={490} y={1260} r={300} color="#ffd76a" />
        {Array.from({ length: 7 }, (_, i) => { const p = (l * 0.28 + i / 7) % 1; return <rect key={i} x={660 + Math.sin(p * 5 + i) * 26} y={840 - p * 260} width={24 + 26 * p} height={24 + 26 * p} fill="#ffdfb0" opacity={0.5 * (1 - p)} />; })}
        <g transform="translate(330 1620) scale(0.95)"><Vecino id="m-n1" tipo="nina" t={t} luz="#ffcf86" cabeza={4} /></g><g transform="translate(790 1620) scale(-0.8 0.8)"><Mujer id="m-ma" tipo="madre" llave={false} t={t} luz="#ffcf86" llama={1} /></g>
      </Capa>}
      {cual === 1 && <Capa prof={1} zoom={zoom}>
        <path d="M-300 1600 C200 1560 800 1560 1380 1610 L1380 2400 L-300 2400 Z" fill="#1c0d10" />
        <g transform="translate(640 1620) scale(1.55)"><Farola id="mem" t={t} prendido={tramo(l, 0.75, 1.05, REBOTA)} /></g>
        <Estallido semilla={63} t={l - 0.75} x={640} y={770} colores={["#fff0c4", AMARILLO]} n={34} alcance={360} dura={1} />
        <g transform={`translate(400 ${1640 - 24 * tramo(l, 0.3, 0.7, REBOTA)}) scale(1.5)`}><Vecino id="m-n2" tipo="nina" t={t} luz="#ffcf86" cabeza={14} /><path d="M40 -190 L128 -330" stroke={NEGRO} strokeWidth={20} strokeLinecap="round" /><path d="M128 -330 L150 -470" stroke="#ffcf86" strokeWidth={7} /></g>
      </Capa>}
      {cual === 2 && <Capa prof={1} zoom={zoom}><g transform="translate(540 1560) scale(1.6)"><Teo id="teo" t={t} luz="#ffd993" sonrisa={tramo(l, 0.15, 0.6, REBOTA)} /></g></Capa>}
      <Motas semilla={65} t={t} n={60} color="#fff3da" vy={cual === 2 ? 130 : 60} />
      <Corte t={t - farol} semilla={71} /><Corte t={t - teo} semilla={72} />
    </>
  );
};

/* ---------- 4. el precio: cada recuerdo mirado se deshace ---------- */
export const EscenaPrecio: React.FC<{ t: number; borran: number[] }> = ({ t, borran }) => {
  const frio = tramo(t, borran[0], borran[2] + 0.4, SUAVE), zoom = 1 + 0.12 * tramo(t, 0, 5, SUAVE);
  const lugares = [[250, 800], [560, 660], [300, 1230]];
  const dibujo = [
    <path key="a" d="M-70 70 V-10 L0 -80 L70 -10 V70 Z M-22 70 V20 H22 V70 Z" fillRule="evenodd" />,
    <path key="b" d="M-46 -40 H46 L0 -84 Z M-36 -32 H36 V56 H-36 Z M-46 64 H46 V80 H-46 Z" />,
    <path key="c" d="M-58 -44 h34 v34 h-34 Z M24 -44 h34 v34 h-34 Z M-70 14 h28 v26 h84 v-26 h28 v54 h-140 Z" />,
  ];
  return (
    <>
      <Cielo id="q0" arriba="#07050d" medio={mezcla(frio, "#4a2716", "#24104a")} abajo="#07050d" />
      <Brillo id="qb" x={420} y={980} r={850} color={mezcla(frio, "#d9812c", "#7a25d8")} op={0.7} />
      <Niebla id="qn" t={t} y={1560} color={mezcla(frio, "#a86a3a", "#6d3aa8")} op={0.36} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1650 C200 1620 760 1630 1380 1660 L1380 2400 L-300 2400 Z" fill="#050309" />
        {lugares.map(([x, y], i) => {
          const s = tramo(t, 0.1 + i * 0.18, 0.55 + i * 0.18, REBOTA), v = tramo(t, borran[i], borran[i] + 0.9, Easing.in(Easing.quad)), Y = y + Math.sin(t * 1.8 + i * 2) * 12, r = azar(i * 5 + 90);
          return <g key={i}>
            <g transform={`translate(${x} ${Y}) scale(${s})`} opacity={1 - tramo(t, borran[i], borran[i] + 0.25)}><Brillo id={`qm${i}`} x={0} y={0} r={260} color={ORO} /><rect x={-118} y={-118} width={236} height={236} fill="#3a1d14" stroke="#ffd993" strokeWidth={9} /><g fill="#ffe3a8">{dibujo[i]}</g></g>
            {/* se rompe en cuadraditos que caen hacia la oscuridad */}
            {t > borran[i] && v < 1 && Array.from({ length: 64 }, (_, k) => { const dx = (r() - 0.5) * 320, dy = 260 + r() * 520, l = 29 * (1 - v); return <rect key={k} x={x - 118 + (k % 8) * 29.5 + dx * v} y={Y - 118 + Math.floor(k / 8) * 29.5 + dy * v * v} width={l} height={l} fill={mezcla(v * 1.5, k % 3 ? "#3a1d14" : "#ffe3a8", VIOLETA)} />; })}
          </g>;
        })}
        <g transform="translate(810 1690) scale(0.8)"><Ysra t={t} luz={mezcla(frio, "#ffc062", "#d08a3c")} luzAtras="#8d4fd0" llama={1 - 0.35 * frio} /></g>
      </Capa>
      <Motas semilla={67} t={t} n={40} color={mezcla(frio, ORO, "#c98bff")} vy={50} />
    </>
  );
};

/* ---------- 5. un recuerdo ajeno: la primera farolera encadena la campana ---------- */
export const EscenaAjeno: React.FC<{ t: number; mujer: number; encadena: number }> = ({ t, mujer, encadena }) => {
  const zoom = 1.18 - 0.16 * tramo(t, mujer - 0.4, encadena + 1, SUAVE), luz = "#8fe0d8", cierra = tramo(t, encadena, encadena + 1.5, SUAVE), golpe = Math.max(0, t - encadena - 1.4);
  const cadena = (x1: number, y1: number, x2: number, y2: number, n: number, ini: number) => Array.from({ length: n }, (_, i) => { const k = i / (n - 1), p = tramo(cierra * 1.6 - ini, k * 0.9, k * 0.9 + 0.12), x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * 46; return p > 0 && <rect key={`${x1}${i}`} x={x - 25} y={y - 15} width={50} height={30} rx={14} fill="none" stroke="#bff5ee" strokeWidth={11} opacity={p} transform={`rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + (i % 2) * 14} ${x} ${y})`} />; });
  return (
    <>
      <Cielo id="o0" arriba="#030a10" medio="#0f3a44" abajo="#040a10" />
      <Capa prof={0.35} zoom={zoom}><Brillo id="ob" x={640} y={980} r={850} color="#2f9a9a" op={0.7} />
        <path d="M-300 -300 H1380 V1520 H-300 Z M180 1520 V860 C180 500 900 500 900 860 V1520 Z" fillRule="evenodd" fill="#071a22" /></Capa>
      <Capa prof={0.8} zoom={zoom}>
        <g transform={`translate(${690 + Math.sin(golpe * 40) * 9 * Math.exp(-golpe * 4)} 1330) scale(0.98)`}><Campana id="cAj" angulo={7 * Math.sin(t * 3) * (1 - cierra)} badajo={-9 * Math.sin(t * 3) * (1 - cierra)} luz={luz} marcas="#4fb0ac" /></g>
        {cadena(180, 850, 1240, 1290, 25, 0)}{cadena(1240, 850, 180, 1290, 25, 0.35)}{cadena(150, 1080, 1260, 1080, 24, 0.6)}
        <Estallido semilla={69} t={t - encadena - 1.4} x={690} y={1110} colores={["#bff5ee", "#4fb0ac", AMARILLO]} n={50} alcance={520} />
      </Capa>
      <Niebla id="on" t={t} y={1520} color="#3d8f96" op={0.4} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1600 C200 1575 760 1580 1380 1610 L1380 2400 L-300 2400 Z" fill="#03080c" />
        <g transform={`translate(${60 + 150 * tramo(t, mujer - 0.5, mujer + 0.9, SUAVE)} 1660) scale(0.92)`} opacity={tramo(t, mujer - 0.5, mujer + 0.1)}><Mujer id="prim" tipo="primera" t={t} luz="#ffc062" llama={1} /></g>
      </Capa>
      <Motas semilla={73} t={t} n={44} color="#a8efe6" vy={22} />
    </>
  );
};

/* ---------- 6. la primera farolera entrega su nombre y desaparece ---------- */
export const EscenaPrimera: React.FC<{ t: number; nombre: number; nadie: number }> = ({ t, nombre, nadie }) => {
  const va = tramo(t, nombre - 0.5, nombre + 1.1, Easing.inOut(Easing.quad)), borra = tramo(t, nadie - 0.2, nadie + 1.1, SUAVE), zoom = 1.04 + 0.16 * tramo(t, 0, 7, SUAVE), r = azar(74);
  return (
    <>
      <Cielo id="u0" arriba="#030a10" medio={mezcla(borra, "#0f3a44", "#0a1420")} abajo="#040a10" />
      <Brillo id="ub" x={480} y={1000} r={850} color="#2f9a9a" op={0.7 - 0.4 * borra} />
      <Capa prof={0.5} zoom={zoom}><g transform="translate(1010 1480) scale(1.25)"><Campana id="cPr" angulo={0} badajo={0} luz={mezcla(va, "#4fb0ac", "#c77dff")} marcas={mezcla(tramo(t, nombre + 0.7, nombre + 1.2), "#2c6468", "#ffe08a")} /></g></Capa>
      <Niebla id="un" t={t} y={1580} color="#3d8f96" op={0.35} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1660 C200 1635 760 1640 1380 1670 L1380 2400 L-300 2400 Z" fill="#03080c" />
        <g opacity={1 - borra}><g transform="translate(360 1700) scale(1.12)"><Mujer id="prim2" tipo="primera" t={t} luz="#ffc062" llama={1} cara={0.9} /></g></g>
        {/* donde estaba ella solo queda su farol en el suelo */}
        <g opacity={borra} transform="translate(674 1500)"><Brillo id="uf" x={0} y={90} r={360} color="#ffb03a" op={0.8} /><path d="M-52 36 H52 L32 18 H-32 Z M-50 160 H50 V180 H-50 Z" fill={NEGRO} stroke="#ffc062" strokeWidth={3} /><rect x={-40} y={36} width={80} height={124} fill="#ffdc7d" stroke={NEGRO} strokeWidth={7} /></g>
        {borra > 0 && borra < 1 && Array.from({ length: 150 }, (_, k) => { const x = 210 + r() * 320, y = 640 + r() * 1040, d = r(), l = (10 + r() * 24) * Math.sin(Math.PI * Math.min(1, borra * 1.1)); return <rect key={k} x={x - 130 * borra * d} y={y - 330 * borra * d} width={l} height={l} fill={k % 4 ? "#ffc062" : "#bff5ee"} opacity={1 - borra} />; })}
        <Nombre semilla={14} x={420 + 480 * va} y={545 + 560 * va * va} color={mezcla(va, "#ffe08a", "#d9a5ff")} lado={19 * (1 - 0.45 * va)} op={tramo(t, 0.7, 1.2) * (1 - tramo(t, nombre + 0.9, nombre + 1.15))} />
      </Capa>
      <Motas semilla={75} t={t} n={40} color="#a8efe6" />
    </>
  );
};

/* ---------- 7. las cadenas no están rotas: el candado está abierto ---------- */
export const EscenaCadenas: React.FC<{ t: number; rotas: number; llave: number }> = ({ t, rotas, llave }) => {
  const acerca = tramo(t, rotas - 0.6, rotas + 0.8, SUAVE), zoom = 1 + 0.3 * acerca + 0.08 * tramo(t, llave - 0.2, llave + 0.4, REBOTA), g = Math.sin(t * 1.7) * 5, brillo = tramo(t, llave - 0.1, llave + 0.3);
  const eslabon = (x: number, y: number, i: number, giro: number) => <rect key={`${x}-${y}-${i}`} x={x - 34} y={y - 56} width={68} height={112} rx={33} fill="none" stroke={i % 2 ? "#231a30" : "#191224"} strokeWidth={24} transform={`rotate(${giro} ${x} ${y})`} />;
  return (
    <>
      <Cielo id="x0" arriba="#05040b" medio="#22143a" abajo="#06050c" />
      <Brillo id="xb" x={300} y={1050} r={800} color="#c8702a" op={0.6} />
      <g transform={`translate(540 1060) scale(${zoom}) translate(-540 -1060)`}>
        <Silueta id="cad2" luz="#a65cf0" dx={6} dy={8}>{[90, 950].map((x) => Array.from({ length: 30 }, (_, i) => eslabon(x + Math.sin(t + i * 0.2) * 5, -384 + i * 92, i, i % 2 ? 14 : -10)))}</Silueta>
        <g transform={`rotate(${g} 540 300)`}>
          <Silueta id="cad1" luz="#ffb547" dx={11} dy={7} humo="#4a3a52">
            {Array.from({ length: 15 }, (_, k) => k - 6).map((i) => eslabon(540, -60 + i * 88, i, i % 2 ? 9 : -7))}
            {/* candado con el arco abierto y girado */}
            <path d="M400 985 V850 C400 640 680 640 680 850 V905" fill="none" stroke="#1b1426" strokeWidth={50} strokeLinecap="round" transform="rotate(-13 400 985)" />
            <path d="M350 980 H730 C750 980 760 990 760 1010 V1270 C760 1330 700 1350 540 1350 C380 1350 320 1330 320 1270 V1010 C320 990 330 980 350 980 Z" fill="#1b1426" />
          </Silueta>
          <Brillo id="ojoc" x={540} y={1150} r={330} color="#ffd76a" op={brillo} />
          <path d="M540 1090 a42 42 0 0 1 24 76 L578 1250 H502 L516 1166 a42 42 0 0 1 24 -76 Z" fill={mezcla(brillo, "#07050d", "#ffe08a")} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${370 + i * 14} ${1030 + i * 60} l${40 - i * 6} ${10}`} stroke="#ffb547" strokeOpacity={0.35} strokeWidth={4} />)}
        </g>
        {/* la forma de la llave aparece dibujada en luz */}
        <g opacity={brillo}><Llave x={800} y={1090} s={2.1} giro={90 - 14 * (1 - brillo)} color="#ffe08a" /></g>
        <Estallido semilla={83} t={t - llave} x={540} y={1160} colores={["#ffe08a", AMARILLO, VIOLETA]} n={44} alcance={520} />
      </g>
      <Motas semilla={77} t={t} n={36} color="#ffb657" />
    </>
  );
};

/* ---------- 8. la huida: sube y la boca viene detrás ---------- */
export const EscenaHuida: React.FC<{ t: number; boca: number; dura: number }> = ({ t, boca, dura }) => {
  const sube = 2600 * tramo(t, 0, dura + 0.5, Easing.in(Easing.quad)), b = tramo(t, boca - 0.7, boca + 0.35, REBOTA), tr = 9 * b, muerde = Math.abs(Math.sin(t * 5.5)) * 60 * b;
  return (
    <>
      <Cielo id="h0" arriba="#0b1230" medio="#22103e" abajo="#5a1f9e" />
      <Brillo id="hb" x={540} y={1850} r={1100} color="#a23bff" op={0.5 + 0.5 * b} />
      <g transform={`translate(0 ${((sube * 0.5) % 420) - 420})`}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M190 ${i * 420} H890 M250 ${i * 420} L830 ${i * 420 + 420}`} stroke="#150f1e" strokeWidth={20} />)}</g>
      <g transform={`translate(0 ${(sube % 640) - 640})`}><Silueta id="pared2" luz="#a65cf0" dx={6} dy={-8} humo="#2b1f33">{[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(0 ${i * 640})`} d="M-300 0 L170 0 L120 130 L186 300 L128 480 L170 640 V648 H-300 Z M1400 0 L910 0 L968 160 L900 330 L960 500 L910 640 V648 H1400 Z M110 60 H230 V110 H110 Z M860 380 H980 V430 H860 Z" fill="#0b0711" />)}</Silueta></g>
      {/* rayas de velocidad en píxeles */}
      {Array.from({ length: 22 }, (_, i) => { const r = azar(i + 300), x = 200 + r() * 680, y = ((r() * 2200 + sube * 1.5) % 2200) - 140; return <rect key={i} x={x} y={y} width={7} height={50 + 130 * tramo(t, 0.3, dura)} fill="#d9b8ff" opacity={0.3} />; })}
      <g transform={`translate(${Math.sin(t * 47) * tr} ${Math.cos(t * 41) * tr - 60 * tramo(t, 0, dura, SUAVE)}) rotate(${Math.sin(t * 3.4) * 2} 540 -300)`}>
        <path d="M330 -700 V1330 M860 -700 V1330" stroke="#3a2d48" strokeWidth={9} />
        <Silueta id="tabla2" luz="#d59bff" dx={0} dy={-7}><path d="M270 1330 H920 V1374 H270 Z M320 1290 H340 V1340 H320 Z M850 1290 H870 V1340 H850 Z" fill={NEGRO} /></Silueta>
        <g transform="translate(680 1334) scale(0.62)"><Ysra t={t * 1.6} luz="#ffb547" luzAtras="#c77dff" /></g>
      </g>
      {/* mandíbulas que suben por el pozo */}
      <g transform={`translate(${Math.sin(t * 39) * tr} ${720 * (1 - b) - muerde})`}>
        <Silueta id="mand" luz="#e2b0ff" dx={0} dy={12} humo="#4a2a78">
          {[60, 220, 380, 540, 700, 860, 1020].map((x, i) => { const y = 1880 - Math.abs(i - 3) * 62, h = 330 - Math.abs(i - 3) * 26; return <path key={x} d={`M${x - 88} ${y + 260} C${x - 70} ${y - h * 0.5} ${x - 24} ${y - h * 0.9} ${x} ${y - h} C${x + 24} ${y - h * 0.9} ${x + 70} ${y - h * 0.5} ${x + 88} ${y + 260} Z`} fill="#160d26" />; })}
          <path d="M-300 1600 L-60 1740 C180 1880 420 1930 540 1930 C660 1930 900 1880 1140 1740 L1400 1600 V2700 H-300 Z" fill="#120a20" />
        </Silueta>
      </g>
      <Motas semilla={79} t={t} n={56} color="#e2b8ff" vy={520} />
    </>
  );
};

/* ---------- 9 y 10. arriba espera la madre ---------- */
export const Nieve: React.FC<{ t: number; n?: number }> = ({ t, n = 70 }) => <Motas semilla={85} t={t} n={n} color="#dfe6ff" vy={95} />;
export const EscenaArriba: React.FC<{ t: number; mujer: number; llave: number }> = ({ t, mujer, llave }) => {
  const zoom = 1 + 0.2 * tramo(t, mujer - 0.3, llave + 0.8, SUAVE), ve = tramo(t, 0.1, mujer + 0.4, SUAVE), k = tramo(t, llave - 0.1, llave + 0.25, REBOTA);
  return (
    <>
      <Cielo id="a0" arriba="#060a1e" medio="#2a3a72" abajo="#0a0e22" />
      <Capa prof={0.25} zoom={zoom}><circle cx={540} cy={860} r={260} fill="#dfe6ff" opacity={0.92} /><Brillo id="al" x={540} y={860} r={760} color="#8fa4e8" op={0.9} />
        <path d="M-300 1420 L80 1230 L300 1340 L620 1200 L900 1350 L1380 1210 V1800 H-300 Z" fill="#141c42" /></Capa>
      <Niebla id="an" t={t} y={1480} color="#7d8fd0" op={0.4} />
      <Capa prof={0.8} zoom={zoom}>
        <path d="M-300 1580 C200 1540 800 1540 1380 1590 L1380 2400 L-300 2400 Z" fill="#0a0d20" />
        <g transform="translate(520 1610) scale(0.95)" opacity={0.25 + 0.75 * ve}><Mujer id="madre1" tipo="madre" t={t} luz="#b9c8ff" llama={0} /></g>
        <Brillo id="ak" x={693} y={1290} r={60 + 210 * k} color="#ffd76a" op={k} />
        <Estallido semilla={86} t={t - llave} x={693} y={1290} colores={["#ffe08a", AMARILLO]} n={20} alcance={220} dura={0.9} />
      </Capa>
      {/* boca de la mina vista desde dentro */}
      <Capa prof={1.3} zoom={zoom}><Silueta id="salida" luz="#8fa4e8" dx={0} dy={0} humo="#1c1f38"><path d="M-300 -300 H1380 V2400 H-300 Z M90 2400 L60 1500 L110 900 L230 560 L540 470 L850 560 L980 920 L1020 1500 L990 2400 Z" fillRule="evenodd" fill="#05040c" /></Silueta>
        <path d="M-300 1800 C200 1760 800 1760 1380 1810 L1380 2400 L-300 2400 Z" fill="#05040c" /></Capa>
      <Nieve t={t} />
    </>
  );
};
export const EscenaMadre: React.FC<{ t: number; madre: number; olvidar: number }> = ({ t, madre, olvidar }) => {
  const luzF = tramo(t, madre - 0.25, madre + 0.45, SUAVE), va = tramo(t, olvidar, olvidar + 0.95, Easing.in(Easing.quad)), zoom = 1.12 - 0.1 * tramo(t, 0, 4.5, SUAVE), hay = tramo(t, madre + 0.9, madre + 1.6, REBOTA), r = azar(92);
  return (
    <>
      <Cielo id="e0" arriba="#060a1e" medio={mezcla(luzF, "#1d2a5c", "#46302e")} abajo="#0a0e22" />
      <Brillo id="eb" x={560} y={950} r={850} color={mezcla(luzF, "#5a6fc0", "#d9812c")} op={0.6} />
      <Capa prof={0.5} zoom={zoom}><path d="M-300 1450 L100 1260 L360 1380 L700 1250 L1380 1400 V1800 H-300 Z" fill="#10152f" /></Capa>
      <Niebla id="en" t={t} y={1520} color="#7d8fd0" op={0.3} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1690 C200 1660 800 1660 1380 1700 L1380 2400 L-300 2400 Z" fill="#07091a" />
        {/* Teo, hecho de luz, entre las dos */}
        <g opacity={0.85 * Math.min(1, hay) * (1 - tramo(t, olvidar, olvidar + 0.3))} transform={`translate(500 1575) scale(${0.46 * hay})`}><Brillo id="et" x={0} y={-260} r={520} color={ORO} op={0.8} /><Teo id="teo2" t={t} luz="#fff0c4" sonrisa={1} /></g>
        {t > olvidar && va < 1 && Array.from({ length: 90 }, (_, k) => { const x = 390 + r() * 220, y = 1300 + r() * 400, l = (9 + r() * 20) * (1 - va * 0.7); return <rect key={k} x={x + (r() - 0.5) * 420 * va} y={y - (300 + r() * 500) * va} width={l} height={l} fill={k % 3 ? "#ffe3a8" : VIOLETA} opacity={1 - va} />; })}
        <g transform="translate(200 1720) scale(1.04)"><Mujer id="madre2" tipo="madre" t={t} luz={mezcla(luzF, "#b9c8ff", "#ffc062")} llama={0} cara={luzF} /></g>
        <g transform={`translate(${1010 - 90 * tramo(t, 0, 1.2, SUAVE)} 1720) scale(0.86)`}><Ysra t={t} luz="#ffb547" luzAtras="#6f86d8" /></g>
      </Capa>
      <Nieve t={t} />
    </>
  );
};

/* ---------- 11. los labios ---------- */
export const EscenaLabios: React.FC<{ t: number; habla: number; fin: number }> = ({ t, habla, fin }) => {
  const h = t > habla && t < fin ? Math.abs(Math.sin((t - habla) * 9)) * 0.9 + 0.1 : 0, zoom = 1 + 0.24 * tramo(t, 0, habla + 0.4, SUAVE), a = 30 * h, lag = tramo(t, habla + 0.35, habla + 2.4, Easing.in(Easing.quad));
  return (
    <>
      <Cielo id="i0" arriba="#05060f" medio="#1a2148" abajo="#07060f" />
      <Brillo id="ib" x={980} y={1050} r={820} color="#ffab4a" op={0.75} />
      <Capa prof={1} zoom={zoom}>
        <defs><linearGradient id="piel" x1="1" x2="0"><stop offset="0" stopColor="#e39a55" /><stop offset="0.28" stopColor="#8a4c33" /><stop offset="0.62" stopColor="#2b1720" /><stop offset="1" stopColor="#0d0a18" /></linearGradient></defs>
        <Silueta id="perfil" luz="#ffd08a" dx={-10} dy={3} humo="transparent">
          <path d={`M-300 2300 V560 C100 480 520 500 650 640 C710 705 716 780 704 850 C700 880 712 905 734 945 L800 1062 C812 1090 796 1106 752 1110 C744 1126 746 1140 752 1156 C784 1168 790 1186 780 1202 L742 1210 L${742 - a * 0.4} ${1212 + a * 0.5} L${774 - a * 0.3} ${1222 + a} C${784 - a * 0.3} ${1248 + a} ${762 - a * 0.3} ${1264 + a} ${738 - a * 0.3} ${1270 + a} C${744 - a * 0.3} ${1292 + a} ${756 - a * 0.3} ${1320 + a} ${742 - a * 0.3} ${1356 + a} C${716 - a * 0.3} ${1410 + a} ${600} ${1428 + a} 500 1420 C470 1500 480 1640 560 1760 L700 2300 Z`} fill="url(#piel)" />
          <path d="M-300 1700 V420 C160 380 560 420 640 600 C520 590 430 680 400 820 C370 980 330 1130 250 1220 C180 1400 60 1560 -300 1700 Z" fill="#0b0817" />
        </Silueta>
        {/* labios y ojo: mira sin reconocer */}
        <path d={`M640 1206 C690 1190 740 1170 780 1200 L742 1211 Z`} fill="#7a2f2c" /><path d={`M640 1210 C690 ${1216 + a * 0.6} 730 ${1214 + a} ${774 - a * 0.3} ${1224 + a} C${780} ${1244 + a} ${740} ${1262 + a} 640 1210 Z`} fill="#93403a" />
        <path d="M560 880 C600 838 650 836 684 862 C672 902 610 916 560 880 Z" fill="#f4dcc0" /><circle cx={654} cy={872} r={23} fill="#1a0f18" /><rect x={656} y={858} width={10} height={10} fill="#ffe08a" /><path d="M548 880 C592 826 650 822 692 858" stroke="#120b18" strokeWidth={12} fill="none" strokeLinecap="round" /><path d="M540 800 C590 768 650 766 696 792" stroke="#120b18" strokeWidth={15} fill="none" strokeLinecap="round" />
        {/* no la recuerda, pero algo en ella llora: una lágrima de píxeles */}
        {t > habla + 0.35 && [0, 1, 2].map((i) => <rect key={i} x={636 + 8 * lag - (i === 1 ? 12 : 0)} y={905 + 400 * lag + i * 17 - (i === 2 ? 17 : 0)} width={i ? 16 : 14} height={16} fill={i === 2 ? "#fff" : "#a9d4ff"} opacity={1 - tramo(lag, 0.85, 1)} />)}
      </Capa>
      <Nieve t={t} n={40} />
    </>
  );
};
