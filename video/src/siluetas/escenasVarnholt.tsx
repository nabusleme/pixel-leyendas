/** Escenas de la parte 1 de "La campana de Varnholt". t = segundos desde que empieza la escena. */
import React from "react";
import { Easing } from "remotion";
import { FUENTE } from "../fuente";
import { azar } from "../tres/comun";
import { AMARILLO, ANCHO, Brillo, Capa, Cielo, Estallido, mezcla, Motas, Niebla, Onda, REBOTA, Silueta, SUAVE, tramo, VIOLETA } from "./comun";
import { Criatura, Vecino, Ysra } from "./figuras";
import { Casa } from "./Varnholt";

export const NEGRO = "#0d0a18";
const CAE = Easing.in(Easing.cubic);

/** Un nombre escrito en la lengua de píxeles del pueblo. va = 0 entero, 1 deshecho. */
export const Nombre: React.FC<{ semilla: number; x: number; y: number; color: string; lado?: number; va?: number; op?: number }> = ({ semilla, x, y, color, lado = 15, va = 0, op = 1 }) => {
  const r = azar(semilla);
  return <g opacity={op}>{Array.from({ length: 40 }, (_, k) => {
    const hay = r() > 0.42, a = r() * 6.28, d = 60 + r() * 190, l = lado * 0.87 * (1 - va);
    return hay && va < 1 ? <rect key={k} x={x + ((k % 10) - 5) * lado + Math.cos(a) * d * va} y={y + Math.floor(k / 10) * lado + Math.sin(a) * d * va - 90 * va} width={l} height={l} fill={color} /> : null;
  })}</g>;
};

export const LETRAS: Record<string, string> = {
  Y: "1000101010001000010000100", S: "0111110000011100000111110", R: "1111010001111101001010001", A: "0111010001111111000110001",
};

/* ---------- casa: el minero no reconoce a la niña ---------- */
export const EscenaCasa: React.FC<{ t: number; supo: number }> = ({ t, supo }) => {
  const f = tramo(t, supo - 0.1, supo + 0.8), zoom = 1 + 0.2 * tramo(t, 0, supo + 1.6, SUAVE), corre = tramo(t, 0.5, 1.5);
  const luz = mezcla(f, "#ffb765", "#8d93d8");
  return (
    <>
      <Cielo id="k1" arriba="#0a0710" medio={mezcla(f, "#2a1712", "#14142c")} abajo="#08060d" />
      <Capa prof={0.5} zoom={zoom}>
        {/* puerta abierta al amanecer */}
        <defs><linearGradient id="alba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mezcla(f, "#c25a4a", "#3b3f7c")} /><stop offset="1" stopColor={mezcla(f, "#ffd08a", "#9aa3e0")} /></linearGradient></defs>
        <path d="M300 1560 L300 760 C300 640 780 640 780 760 L780 1560 Z" fill="url(#alba)" />
        <path d="M300 1330 L420 1290 L520 1320 L640 1270 L780 1310 L780 1560 L300 1560 Z" fill={mezcla(f, "#5e2c33", "#23264f")} />
        <Brillo id="kb" x={540} y={1050} r={760} color={luz} op={0.55} />
        <Silueta id="marco" luz={luz} dx={0} dy={0}><path d="M230 1570 L230 740 C230 560 850 560 850 740 L850 1570 L780 1570 L780 760 C780 640 300 640 300 760 L300 1570 Z" fill="#120c14" /></Silueta>
        {/* ventana, repisa y ollas */}
        <path d="M0 860 H150 V1040 H0 Z" fill={mezcla(f, "#a14c40", "#30346a")} /><path d="M70 860 V1040 M0 950 H150" stroke="#120c14" strokeWidth={12} />
        <Silueta id="repisa" luz={luz} dx={7} dy={7}><path d="M900 900 H1120 V922 H900 Z M930 900 V836 C930 822 990 822 990 836 V900 Z M1010 900 L1018 850 H1064 L1072 900 Z" fill={NEGRO} /></Silueta>
      </Capa>
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1555 H1380 V2400 H-300 Z" fill="#0a070d" /><path d="M300 1560 L780 1560 L1158 2400 L-78 2400 Z" fill={luz} opacity={0.16} />
        <Silueta id="mesa" luz={luz} dx={-7} dy={8}><path d="M-300 1500 H190 V1530 H160 L176 1760 H146 L128 1530 H-300 Z" fill={NEGRO} /></Silueta>
        <g transform="translate(585 1640) scale(1.2)"><Vecino id="papa" tipo="minero" t={t} luz={luz} cabeza={-9 + 20 * f} /></g>
        <g transform={`translate(${250 + 215 * corre} ${1650 - Math.abs(Math.sin(corre * 9)) * 26}) scale(1.2)`}><Vecino id="hija" tipo="nina" t={t} luz={luz} cabeza={12 * (1 - f) + 4} /></g>
        <Nombre semilla={14} x={440} y={1180} color="#ffd76a" va={f} op={tramo(t, 1.3, 1.7)} />
      </Capa>
      <Motas semilla={5} t={t} n={30} color={luz} vy={-14} />
    </>
  );
};

/* ---------- plaza: desconocidos ---------- */
export const EscenaPlaza: React.FC<{ t: number; extranos: number }> = ({ t, extranos }) => {
  const e = tramo(t, extranos - 0.5, extranos + 0.5, SUAVE), zoom = 1.16 - 0.14 * tramo(t, 0, 4, SUAVE), luz = mezcla(e, "#f1a08a", "#8f9be8");
  const gente = [["minero", 120, 1560, 0.86], ["abuela", 330, 1500, 0.78], ["nina", 545, 1700, 1], ["minero", 770, 1500, 0.78], ["abuela", 960, 1600, 0.95]] as const;
  return (
    <>
      <Cielo id="p1" arriba="#0c0a1c" medio={mezcla(e, "#6b3140", "#2a2d5e")} abajo={mezcla(e, "#d98263", "#4d5596")} />
      <Capa prof={0.3} zoom={zoom}><Brillo id="pb" x={540} y={1240} r={700} color={luz} op={0.7} />
        {[40, 250, 470, 700, 930, 1120].map((x, i) => <Casa key={x} x={x} y={1400} a={[210, 170, 200, 180, 230, 160][i]} h={[190, 260, 170, 240, 180, 230][i]} apaga={1} luz={luz} />)}
      </Capa>
      <Niebla id="pn" t={t} y={1390} color={mezcla(e, "#c98373", "#6e78bd")} op={0.4} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1420 C200 1385 860 1385 1380 1420 L1380 2400 L-300 2400 Z" fill="#0b0915" />
        {/* pozo */}
        <Silueta id="pozo" luz={luz} dx={0} dy={9}><path d="M430 1530 L448 1420 H632 L650 1530 Z M455 1420 V1210 H475 V1420 Z M605 1420 V1210 H625 V1420 Z M405 1230 L540 1130 L675 1230 Z M532 1230 H546 V1330 H566 V1375 H514 V1330 H532 Z" fill={NEGRO} /></Silueta>
        {gente.map(([tipo, x, y, s], i) => {
          const lado = x < 540 ? -1 : 1, ini = 0.25 + i * 0.12;
          return <g key={i}>
            <g transform={`translate(${x + lado * 34 * e} ${y}) scale(${s * (x < 540 ? 1 : -1)} ${s})`}><Vecino id={`pz${i}`} tipo={tipo} t={t + i} luz={luz} cabeza={14 * (1 - e) - 16 * e} /></g>
            {/* donde había un nombre queda un hueco */}
            {[0, 1, 2, 3, 4].map((k) => { const p = tramo(t, ini + k * 0.05, ini + 0.35 + k * 0.05, REBOTA), alto = { minero: 610, abuela: 505, nina: 360 }[tipo] * s; return <rect key={k} x={x + lado * 34 * e + (k - 2) * 24 - 8 * p} y={y - alto - 40 + Math.sin(t * 2.2 + k + i) * 5} width={16 * p} height={16 * p} fill="none" stroke="#cfd4ff" strokeWidth={3} opacity={0.75} />; })}
          </g>;
        })}
      </Capa>
      <Motas semilla={6} t={t} n={34} color="#d8dcff" vy={-12} />
    </>
  );
};

/* ---------- Ysra: la única que recuerda. Detrás, solo unos ojos ---------- */
export const EscenaYsra: React.FC<{ t: number; porque: number; oir: number }> = ({ t, porque, oir }) => {
  const ojos = tramo(t, oir - 0.15, oir + 0.12) * (1 - tramo(t, oir + 0.75, oir + 0.95)), zoom = 1.12 + 0.16 * tramo(t, 0, oir + 1, SUAVE), v = tramo(t, porque, oir, SUAVE);
  return (
    <>
      <Cielo id="y1" arriba="#05040b" medio={mezcla(v, "#22160f", "#1a0f2e")} abajo="#07050d" />
      <Capa prof={0.3} zoom={zoom}>
        {[[-20, 1], [210, 0.8], [860, 0.85], [1080, 1.1]].map(([x, s], i) => <path key={i} transform={`translate(${x} 1600) scale(${s})`} d="M-26 0 L-18 -600 L-120 -820 L-104 -832 L-12 -690 L-22 -1000 L-6 -1000 L10 -760 L96 -930 L112 -920 L24 -640 L30 0 Z" fill="#0d0a14" />)}
      </Capa>
      <Niebla id="yn" t={t} y={1520} color={mezcla(v, "#6b4a2c", "#5d3a96")} op={0.36} />
      <g opacity={ojos}>{[-1, 1].map((s) => <g key={s}><Brillo id={`yo${s}`} x={770 + s * 92} y={640} r={230} color="#b45cff" />{[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [s > 0 ? 2 : 0, -1]].map(([a, b], i) => <rect key={i} x={770 + s * 92 - 33 + a * 23} y={615 + b * 23} width={22} height={22} fill="#f3e2ff" />)}</g>)}</g>
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1690 C200 1660 800 1670 1380 1700 L1380 2400 L-300 2400 Z" fill="#050309" />
        <g transform="translate(690 1730) scale(0.95)"><Ysra t={t} luz="#ffb547" luzAtras="#8d4fd0" /></g>
        {/* los nombres que ella guarda giran alrededor de su luz */}
        {[0, 1, 2, 3, 4].map((i) => { const a = t * 0.7 + i * 1.257, p = tramo(t, 0.4 + i * 0.22, 0.9 + i * 0.22, REBOTA); return <Nombre key={i} semilla={i * 7 + 2} x={300 + Math.cos(a) * 215} y={800 + Math.sin(a) * 210} color="#ffd76a" lado={8 * p + 0.01} op={0.6 + 0.4 * Math.sin(a)} />; })}
      </Capa>
      <Motas semilla={15} t={t} n={40} color="#ffb657" />
    </>
  );
};

/* ---------- calle: los faroles ---------- */
export const Farola: React.FC<{ id: string; prendido: number; t: number }> = ({ id, prendido, t }) => (
  <g>
    {prendido > 0.02 && <><Brillo id={`f${id}`} x={0} y={-545} r={310} color="#ffb03a" op={prendido * (0.85 + 0.08 * Math.sin(t * 11 + id.length))} /><ellipse cx={0} cy={6} rx={210} ry={30} fill="#ffb03a" opacity={0.2 * prendido} /></>}
    <path d="M-9 0 L-6 -480 H6 L9 0 Z M-30 0 H30 V-22 H-30 Z M-46 -480 H46 L34 -494 H-34 Z M-52 -606 H52 L0 -652 Z" fill={NEGRO} stroke="#ffb547" strokeOpacity={0.12 + 0.5 * prendido} strokeWidth={3} />
    <path d="M-34 -494 L-44 -606 H44 L34 -494 Z" fill={mezcla(prendido, "#171426", "#ffdc7d")} stroke={NEGRO} strokeWidth={8} />
  </g>
);
export const EscenaCalle: React.FC<{ t: number; encendia: number; olvidado: number; ysra?: number }> = ({ t, encendia, olvidado, ysra = 1 }) => {
  const n = 7, zoom = 1 + 0.1 * tramo(t, 0, olvidado + 2, SUAVE), frio = tramo(t, olvidado - 0.2, olvidado + 2.2, SUAVE);
  // los faroles van del fondo (0) al frente (6)
  const postes = Array.from({ length: n }, (_, i) => { const s = 0.26 + 0.98 * (i / (n - 1)) ** 1.7; return { s, y: 1290 + (s - 0.26) * 400, x: 540 + (i % 2 ? 1 : -1) * (70 + 340 * s), on: encendia + (n - 1 - i) * 0.32, off: olvidado + i * 0.33 }; });
  const camina = tramo(t, 0.1, olvidado, SUAVE), s = 0.95 - 0.35 * camina;
  return (
    <>
      <Cielo id="l1" arriba="#050612" medio={mezcla(frio, "#1d2145", "#1e1238")} abajo="#0a0912" />
      <Capa prof={0.3} zoom={zoom}><circle cx={260} cy={620} r={64} fill="#cfd8f2" opacity={0.8} /><Brillo id="lb" x={540} y={1210} r={560} color={mezcla(frio, "#6b6fae", "#7a2fd0")} op={0.6} />
        <path d="M488 1240 V1080 L508 1000 L528 1080 V1130 L556 1100 L584 1130 V1060 L608 960 L632 1060 V1240 Z" fill="#0d0d22" /><rect x={600} y={1080} width={16} height={26} fill={mezcla(frio, "#2b2f55", "#e2b8ff")} />
      </Capa>
      <Capa prof={0.75} zoom={zoom}>
        {/* fachadas en fuga */}
        {[-1, 1].map((k) => <g key={k} transform={`translate(540 0) scale(${k} 1)`}>
          <path d="M110 1290 L110 1130 L150 1070 L190 1110 L190 1060 L260 960 L330 1040 L330 930 L450 760 L560 880 L560 700 L760 470 L760 1900 L560 1620 L330 1420 Z" fill="#0b0a18" stroke="#6a6fb0" strokeOpacity={0.25} strokeWidth={3} />
          {[[220, 1130, 22], [410, 1040, 36], [600, 950, 52]].map(([x, y, a], i) => <path key={i} d={`M${x} ${y} l${a} ${-a * 0.3} v${a * 1.5} l${-a} ${a * 0.1} Z`} fill={mezcla(tramo(t, olvidado + i * 0.6, olvidado + i * 0.6 + 0.3), "#d79a4a", "#15132a")} />)}
        </g>)}
        <path d="M430 1290 L650 1290 L1500 2400 L-420 2400 Z" fill="#100e1c" />
        {Array.from({ length: 10 }, (_, i) => { const k = (i / 10) ** 2; return <path key={i} d={`M${430 - 850 * k} ${1290 + 1110 * k} H${650 + 850 * k}`} stroke="#25223a" strokeWidth={2 + 7 * k} />; })}
      </Capa>
      <Niebla id="ln" t={t} y={1330} color={mezcla(frio, "#5a5f94", "#6a3fb0")} op={0.35} />
      <Capa prof={0.9} zoom={zoom}>
        {postes.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
          <Farola id={`${i}`} t={t} prendido={tramo(t, p.on, p.on + 0.25, REBOTA) * (1 - tramo(t, p.off, p.off + 0.12))} />
          <Estallido semilla={i + 50} t={t - p.off} x={0} y={-550} colores={["#ffd76a", AMARILLO, VIOLETA]} n={26} alcance={190} dura={0.9} />
        </g>).slice(0, 5)}
        <g opacity={ysra} transform={`translate(${600 + 10 * camina} ${1760 - 210 * camina - Math.abs(Math.sin(t * 5)) * 8 * (camina < 0.98 ? 1 : 0)}) scale(${s * 0.72})`}><Ysra t={t} luz="#ffb547" luzAtras={mezcla(frio, "#7a80c0", "#a65cf0")} /></g>
        {postes.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
          <Farola id={`d${i}`} t={t} prendido={tramo(t, p.on, p.on + 0.25, REBOTA) * (1 - tramo(t, p.off, p.off + 0.12))} />
          <Estallido semilla={i + 50} t={t - p.off} x={0} y={-550} colores={["#ffd76a", AMARILLO, VIOLETA]} n={26} alcance={190} dura={0.9} />
        </g>).slice(5)}
      </Capa>
      <Motas semilla={19} t={t} n={34} color={mezcla(frio, "#ffb657", "#b99cff")} />
    </>
  );
};

/* ---------- piedra: la advertencia se lee a la luz del farol ---------- */
export const EscenaPiedra: React.FC<{ t: number; primera: number; segunda: number; hambre: number; fuente: string }> = ({ t, primera, segunda, hambre, fuente }) => {
  const h = tramo(t, hambre - 0.08, hambre + 0.4), llega = tramo(t, 0.1, 2.4, SUAVE), zoom = 1 + 0.13 * tramo(t, primera - 0.6, segunda, SUAVE) + 0.07 * tramo(t, hambre, hambre + 0.4, REBOTA);
  const linea = (txt: string, y: number, ini: number, tam: number, color: string) => <text key={y} x={520} y={y} textAnchor="middle" fontFamily={fuente} fontWeight={700} fontSize={tam}>{txt.split("").map((c, i) => <tspan key={i} fill={mezcla(tramo(t, ini + i * 0.05, ini + 0.3 + i * 0.05), "#272133", color)}>{c}</tspan>)}</text>;
  return (
    <>
      <Cielo id="r1" arriba="#05040b" medio={mezcla(h, "#1c1512", "#28104a")} abajo="#06050c" />
      <Capa prof={0.7} zoom={zoom}>
        {/* muro de sillares */}
        {Array.from({ length: 13 }, (_, f) => Array.from({ length: 6 }, (_, c) => { const r = azar(f * 31 + c * 7 + 1)(); return <rect key={`${f}-${c}`} x={-160 + c * 240 + (f % 2) * 120} y={120 + f * 128} width={232} height={120} rx={8} fill={mezcla(r, "#120e18", "#1b1522")} />; }))}
        <Silueta id="losa" luz={mezcla(h, "#ffb547", "#b45cff")} dx={-10} dy={-9} humo="#4a4052"><path d="M150 1330 L138 660 C150 560 330 520 520 516 C720 520 890 566 902 664 L890 1330 Z" fill="#191420" /></Silueta>
        {linea("NO LA", 655, primera, 88, "#ffe0a0")}{linea("ENCERRAMOS", 742, primera + 0.3, 88, "#ffe0a0")}{linea("POR SU SONIDO", 829, primera + 0.9, 88, "#ffe0a0")}
        <g transform={`translate(520 1080) scale(${1 + 0.12 * h}) translate(-520 -1080)`}>{linea("LA ENCERRAMOS POR SU", 965, segunda, 57, "#e9c9ff")}{linea("HAMBRE", 1112, hambre - 0.1, 148, "#fff")}</g>
        {/* grieta */}
        <path d="M900 700 L820 790 L850 880 L740 1000 L790 1090 L640 1240 L600 1330" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - h} stroke="#c77dff" strokeWidth={9} fill="none" />
        <Estallido semilla={77} t={t - hambre} x={520} y={1160} colores={["#e9c9ff", VIOLETA, AMARILLO]} n={60} alcance={700} />
      </Capa>
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1650 C200 1625 800 1630 1380 1660 L1380 2400 L-300 2400 Z" fill="#050309" />
        <g transform={`translate(${1250 - 330 * llega} ${1760 - Math.abs(Math.sin(t * 5)) * 7 * (llega < 0.98 ? 1 : 0)}) scale(0.5)`}><Ysra t={t} luz="#ffb547" luzAtras="#8d4fd0" /></g>
      </Capa>
      <Motas semilla={23} t={t} n={32} color={mezcla(h, "#ffb657", "#c98bff")} />
    </>
  );
};

/* ---------- valle: queda un solo farol ---------- */
export const EscenaValle: React.FC<{ t: number; sonar: number; suyo: number }> = ({ t, sonar, suyo }) => {
  const g = tramo(t, sonar, sonar + 0.5), zoom = 1 + 0.18 * tramo(t, sonar, suyo + 1, SUAVE), r = azar(88);
  const temblor = 9 * Math.exp(-Math.max(0, t - sonar) * 2.2) * (t > sonar ? 1 : 0);
  return (
    <>
      <Cielo id="v1" arriba="#04050f" medio={mezcla(g, "#182347", "#341060")} abajo="#070916" />
      <Capa prof={0.35} zoom={zoom} x={Math.sin(t * 67) * temblor}>
        <Brillo id="vb" x={540} y={850} r={760} color="#9a3ff0" op={0.25 + 0.75 * g} />
        <Silueta id="vab" luz={mezcla(g, "#6f8fc4", "#d59bff")} dx={0} dy={9}>
          <path d="M-300 1330 C100 1260 260 1060 400 1010 L690 1010 C820 1060 980 1260 1380 1330 L1380 1800 L-300 1800 Z" fill="#0a0d20" />
          <path d="M405 1015 V790 L445 660 L485 790 V880 L545 820 L605 880 V700 L650 520 L695 700 V1015 Z" fill="#0a0d20" />
        </Silueta>
        <path d="M630 830 V780 C630 750 670 750 670 780 V830 Z" fill={mezcla(g, "#2b3f6b", "#f3dcff")} />
        {/* cuarenta faroles, cuarenta familias */}
        {Array.from({ length: 40 }, (_, i) => {
          const x = 60 + r() * 960, y = 1150 + Math.abs(x - 540) * 0.17 + r() * 230, d = Math.hypot(x - 650, y - 800), off = sonar + 0.15 + d / 520, on = 1 - tramo(t, off, off + 0.12);
          return on > 0 ? <g key={i} opacity={on}><circle cx={x} cy={y} r={26} fill="#ffb03a" opacity={0.22} /><rect x={x - 6} y={y - 6} width={12} height={12} fill="#ffe08a" /></g> : <rect key={i} x={x - 4} y={y - 4 - 60 * tramo(t, off, off + 0.8)} width={8} height={8} fill={VIOLETA} opacity={1 - tramo(t, off, off + 0.8)} />;
        })}
        {[0, 0.25, 0.5].map((d) => <Onda key={d} t={t - sonar - d} x={650} y={800} color={d === 0.25 ? VIOLETA : "#e9c9ff"} alcance={1100} dura={1.9} />)}
      </Capa>
      <Niebla id="vn" t={t} y={1480} color={mezcla(g, "#44598c", "#6a3fb0")} op={0.4} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1640 C200 1560 700 1570 1380 1690 L1380 2400 L-300 2400 Z" fill="#04040b" />
        <g transform="translate(690 1640) scale(0.62)"><Ysra t={t} luz="#ffb547" luzAtras={mezcla(g, "#6f8fc4", "#a65cf0")} llama={0.8 + 0.2 * tramo(t, suyo - 0.2, suyo + 0.3, REBOTA)} /></g>
      </Capa>
      <Motas semilla={29} t={t} n={30} color="#b9a6ef" vy={16} />
    </>
  );
};

/* ---------- bajada: el pozo de la mina ---------- */
export const EscenaBajada: React.FC<{ t: number; dura: number }> = ({ t, dura }) => {
  const baja = 1500 * tramo(t, 0, dura + 0.6, Easing.inOut(Easing.quad)), v = tramo(t, 0.6, dura, SUAVE);
  return (
    <>
      <Cielo id="j1" arriba="#05040a" medio={mezcla(v, "#17110f", "#220c40")} abajo={mezcla(v, "#0a070d", "#4a1a86")} />
      <Brillo id="jb" x={540} y={2050} r={1100} color="#9a3ff0" op={v} />
      <g transform={`translate(0 ${(-(baja * 0.5) % 420) - 420})`}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M190 ${i * 420} H890 M250 ${i * 420} L830 ${i * 420 + 420}`} stroke="#150f1e" strokeWidth={20} />)}</g>
      <g transform={`translate(0 ${-baja % 640})`}>
        <Silueta id="pared" luz={mezcla(v, "#c67a35", "#a65cf0")} dx={6} dy={-8} humo="#2b1f33">
          {[-1, 0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(0 ${i * 640})`} d="M-300 0 L170 0 L120 130 L186 300 L128 480 L170 640 V648 H-300 Z M1400 0 L910 0 L968 160 L900 330 L960 500 L910 640 V648 H1400 Z M110 60 H230 V110 H110 Z M860 380 H980 V430 H860 Z" fill="#0b0711" />)}
        </Silueta>
      </g>
      <g transform={`translate(${Math.sin(t * 2.1) * 9} ${Math.sin(t * 1.4) * 12}) rotate(${Math.sin(t * 1.7) * 1.1} 540 -300)`}>
        <path d="M330 -700 V1480 M860 -700 V1480" stroke="#2a2033" strokeWidth={9} />
        <Silueta id="tabla" luz="#ffb547" dx={0} dy={7}><path d="M270 1480 H920 V1524 H270 Z M320 1440 H340 V1490 H320 Z M850 1440 H870 V1490 H850 Z" fill={NEGRO} /></Silueta>
        <g transform="translate(680 1484) scale(0.66)"><Ysra t={t} luz="#ffb547" luzAtras="#a65cf0" /></g>
      </g>
      <Motas semilla={37} t={t} n={56} color={mezcla(v, "#ffb657", "#c98bff")} vy={-330} />
    </>
  );
};

/* ---------- boca: parecía una campana ---------- */
export const EscenaBoca: React.FC<{ t: number; boca: number }> = ({ t, boca }) => {
  const abre = tramo(t, boca - 0.08, boca + 0.35, REBOTA), ojos = tramo(t, boca - 0.55, boca - 0.4), cuerpo = tramo(t, boca - 0.1, boca + 0.7);
  const zoom = 1.3 - 0.3 * tramo(t, boca - 0.15, boca + 0.45), temblor = 14 * Math.exp(-Math.max(0, t - boca) * 1.6) * (t > boca ? 1 : 0);
  return (
    <>
      <Cielo id="b0" arriba="#04030b" medio={mezcla(abre, "#130d24", "#3a1268")} abajo="#07050d" />
      <Capa prof={0.3} zoom={zoom}><Brillo id="bb" x={440} y={950} r={950} color="#8a2df0" op={0.25 + 0.75 * abre} /></Capa>
      <Capa prof={0.6} zoom={zoom} x={Math.sin(t * 61) * temblor} y={Math.cos(t * 53) * temblor}>
        <g transform={`translate(440 1480) scale(${0.88 + 0.06 * abre})`}>
          {/* mientras duerme solo se distingue la campana: el cuerpo se pierde en la oscuridad */}
          <defs><linearGradient id="tapa" x1="0" y1="0" x2="0" y2="1"><stop offset={0.33 + 0.67 * cuerpo} stopColor="#fff" /><stop offset={Math.min(1, 0.43 + 0.67 * cuerpo)} stopColor="#000" /></linearGradient><mask id="mcuerpo"><rect x={-900} y={-1250} width={1800} height={1700} fill="url(#tapa)" /></mask></defs>
          <g mask="url(#mcuerpo)"><Criatura t={t} luz={mezcla(abre, "#7d5bb8", "#b45cff")} abre={1.15 * Math.max(0, abre)} ojos={ojos} /></g>
        </g>
      </Capa>
      <Capa prof={0.85} zoom={zoom}><Silueta id="mina2" luz={mezcla(abre, "#c67a35", "#a65cf0")} dx={6} dy={8} humo="#2b1f33"><path d="M-300 -300 L-300 2300 L6 2300 L40 1560 L-4 1180 L48 820 L10 480 L200 300 L520 236 L860 300 L1066 470 L1032 860 L1080 1200 L1046 1560 L1080 2300 L1380 2300 L1380 -300 Z" fill="#0a0710" /></Silueta></Capa>
      <Niebla id="bn" t={t} y={1560} color={mezcla(abre, "#4a3560", "#6d3aa8")} op={0.36} />
      <Capa prof={1} zoom={zoom}>
        <path d="M-300 1640 C200 1606 760 1620 1380 1650 L1380 2400 L-300 2400 Z" fill="#050309" /><ellipse cx={620} cy={1690} rx={430} ry={55} fill="#ffb03a" opacity={0.16} />
        <g transform={`translate(${825 + 22 * abre} 1665) scale(0.64)`}><Ysra t={t} luz="#ffb547" luzAtras="#8d4fd0" /></g>
        {[0, 0.22].map((d) => <Onda key={d} t={t - boca - d} x={420} y={960} color={d ? VIOLETA : "#e9c9ff"} alcance={1000} dura={1.3} />)}
      </Capa>
      <Motas semilla={12} t={t} n={44} color="#c98bff" />
    </>
  );
};

/* ---------- dientes: el último nombre se escribe solo ---------- */
export const EscenaDientes: React.FC<{ t: number; ultimo: number; letras: number[] }> = ({ t, ultimo, letras }) => {
  const acerca = tramo(t, ultimo - 0.3, ultimo + 1.6, SUAVE), z = 1 + 0.75 * acerca, fin = letras[3];
  const diente = (x: number, y: number, a: number, h: number) => `M${x - a} ${y} C${x - a} ${y + h * 0.55} ${x - a * 0.35} ${y + h * 0.9} ${x} ${y + h} C${x + a * 0.35} ${y + h * 0.9} ${x + a} ${y + h * 0.55} ${x + a} ${y} Z`;
  return (
    <>
      <Cielo id="d1" arriba="#0a0414" medio="#3a1268" abajo="#0a0414" />
      <g transform={`translate(540 ${1010 + 10 * Math.sin(t * 1.2)}) scale(${z}) translate(-540 ${-1000 + 30 * acerca})`}>
        <Brillo id="db" x={540} y={1050} r={760} color="#a23bff" />
        <Silueta id="abajo" luz="#d59bff" dx={0} dy={11} humo="#4a2a78">
          <path d="M-300 1640 H1380 V2300 H-300 Z" fill="#120a20" />{[-60, 140, 340, 540, 740, 940, 1140].map((x, i) => <path key={x} transform={`rotate(180 ${x} 1660)`} d={diente(x, 1650, 92, 250 + (i % 2) * 50)} fill="#160d26" />)}
        </Silueta>
        <Silueta id="arriba" luz="#d59bff" dx={9} dy={-11} humo="#4a2a78">
          <path d="M-300 -300 H1380 V640 H-300 Z" fill="#120a20" />{[-60, 140, 340, 740, 940, 1140].map((x, i) => <path key={x} d={diente(x, 620, 96, 400 + (i % 2) * 40)} fill="#1d1230" />)}
          <path d={diente(540, 620, 112, 560)} fill="#241640" />
        </Silueta>
        {/* nombres robados */}
        {[140, 340, 740, 940].map((x, i) => [0, 1, 2].map((k) => { const p = tramo(t, 0.2 + i * 0.2 + k * 0.12, 0.6 + i * 0.2 + k * 0.12); return <Nombre key={`${x}${k}`} semilla={i * 11 + k * 5 + 3} x={x} y={660 + k * 84} lado={12 - k * 2} color={mezcla(p, "#2c1c48", "#d9a5ff")} op={(0.35 + 0.65 * p) * (1 - 0.45 * acerca)} />; }))}
        {/* Y-S-R-A, píxel a píxel */}
        {"YSRA".split("").map((l, i) => LETRAS[l].split("").map((b, k) => {
          if (b === "0") return null;
          const ini = letras[i] + (k / 25) * 0.42, p = tramo(t, ini, ini + 0.12, REBOTA), lado = 6.6 * p;
          return <rect key={`${l}${k}`} x={540 + (i - 1.5) * 41 - 14 + (k % 5) * 7 - lado / 2} y={785 + Math.floor(k / 5) * 7 - lado / 2} width={lado} height={lado} fill={mezcla(tramo(t, ini, ini + 0.6), "#ffffff", AMARILLO)} />;
        }))}
        {t > fin + 0.4 && <Brillo id="dy" x={540} y={812} r={210} color={AMARILLO} op={0.55 * tramo(t, fin + 0.4, fin + 0.9)} />}
      </g>
      <Motas semilla={43} t={t} n={40} color="#e2b8ff" vy={-70} />
    </>
  );
};

/* ---------- cierre: tarjeta para volver mañana ---------- */
export const EscenaCierre: React.FC<{ t: number; sigueme: number; siguiente: number; fuente: string; palabra?: string; boton?: string; tam?: number; fondo?: React.ReactNode }> = ({ t, sigueme, siguiente, fuente, palabra = "CONTINUARÁ", boton, tam = 142, fondo }) => {
  const s = tramo(t, sigueme - 0.1, sigueme + 0.3, REBOTA);
  return (
    <>
      <Cielo id="z1" arriba="#04030a" medio="#1d0b36" abajo="#05040a" />
      <Brillo id="zb" x={540} y={1330} r={820} color="#7a25d8" op={0.8} />
      {fondo ?? <Capa prof={1} zoom={1 + 0.06 * tramo(t, 0, 4, SUAVE)}>
        <g transform="translate(540 1590) scale(0.62)" opacity={0.95}><Criatura t={t} luz="#9a4fe0" abre={0.25} ojos={1} /></g>
        <path d="M-300 1580 C200 1540 800 1550 1380 1590 L1380 2400 L-300 2400 Z" fill="#050309" />
        <g transform="translate(690 1640) scale(0.42)"><Ysra t={t} luz="#ffb547" luzAtras="#8d4fd0" /></g>
      </Capa>}
      <defs><linearGradient id="zt" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stopColor="#04030a" stopOpacity={0.7} /><stop offset="1" stopColor="#04030a" stopOpacity={0} /></linearGradient></defs><rect x={-300} width={ANCHO + 600} height={1000} fill="url(#zt)" />
      <g fontFamily={fuente} fontWeight={700} textAnchor="middle">
        <text x={540} y={590} fontSize={tam}>{palabra.split("").map((c, i) => <tspan key={i} fill="#fff" fillOpacity={tramo(t, 0.05 + i * 0.06, 0.3 + i * 0.06)}>{c}</tspan>)}</text>
        <g transform={`translate(540 720) scale(${s})`} opacity={Math.min(1, s)}><rect x={-300} y={-62} width={600} height={104} fill={AMARILLO} /><rect x={-316} y={-46} width={16} height={72} fill={AMARILLO} /><rect x={300} y={-46} width={16} height={72} fill={AMARILLO} /><text y={16} fontSize={62} fill="#150b26">{boton ?? <>SÍGUEME · PARTE <tspan fontFamily={FUENTE} fontSize={54}>{siguiente}</tspan></>}</text></g>
      </g>
      <Motas semilla={51} t={t} n={40} color="#ffb657" />
    </>
  );
};
