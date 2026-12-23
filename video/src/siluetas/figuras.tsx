/** Personajes y objetos originales de "La campana de Varnholt". El origen (0,0) está en los pies o en la boca de la campana. */
import React from "react";
import { azar } from "../tres/comun";
import { Brillo, Silueta } from "./comun";

const NEGRO = "#0d0a18";

const CUERPO_CAMPANA = "M-62 -470 C-160 -455 -205 -385 -214 -290 C-224 -170 -250 -95 -330 -28 L-330 0 L330 0 L330 -28 C250 -95 224 -170 214 -290 C205 -385 160 -455 62 -470 Z";

/** Campana que cuelga: gira desde el yugo. */
export const Campana: React.FC<{ id: string; angulo: number; badajo: number; luz: string; marcas: string; fuerza?: number }> = ({ id, angulo, badajo, luz, marcas, fuerza = 1 }) => (
  <g transform={`rotate(${angulo} 0 -540)`}>
    <g transform={`rotate(${badajo} 0 -400)`}>
      <Silueta id={`${id}-badajo`} luz={luz} fuerza={fuerza}><path d="M-13 -400 L13 -400 L18 10 L-18 10 Z" fill={NEGRO} /><circle cx={0} cy={38} r={52} fill={NEGRO} /></Silueta>
    </g>
    <Silueta id={`${id}-cuerpo`} luz={luz} dx={12} dy={11} fuerza={fuerza}>
      <path d="M-34 -470 L-34 -560 L34 -560 L34 -470 Z" fill={NEGRO} />
      <path d={CUERPO_CAMPANA} fill={NEGRO} />
    </Silueta>
    <path d="M-256 -105 C-120 -80 120 -80 256 -105" stroke={luz} strokeWidth={5} opacity={0.4 * fuerza} fill="none" />
    <path d="M-207 -330 C-100 -312 100 -312 207 -330" stroke={luz} strokeWidth={5} opacity={0.4 * fuerza} fill="none" />
    {/* nombres grabados: letras de píxeles que nadie sabe leer */}
    {Array.from({ length: 7 }, (_, g) => {
      const r = azar(g * 9 + 4), x = -174 + g * 52, y = -250 + Math.abs(g - 3) * -5;
      return <g key={g}>{Array.from({ length: 15 }, (_, k) => r() > 0.45 ? <rect key={k} x={x + (k % 3) * 12} y={y + Math.floor(k / 3) * 12} width={11} height={11} fill={marcas} /> : null)}</g>;
    })}
  </g>
);

/** Ysra, la farolera: capa con capucha en punta, vara con farol. Mira a la izquierda. */
export const Ysra: React.FC<{ t: number; luz: string; luzAtras: string; llama?: number }> = ({ t, luz, luzAtras, llama = 1 }) => {
  const resp = Math.sin(t * 1.9) * 5, vaiven = Math.sin(t * 1.6) * 5, tela = Math.sin(t * 1.3) * 16, parpadeo = 1 + 0.07 * Math.sin(t * 13) + 0.05 * Math.sin(t * 21);
  return (
    <g>
      <Silueta id="ysra-atras" luz={luzAtras} dx={-7} dy={7}>
        <path d={`M-60 -10 L-72 34 L-128 38 L-122 14 L-100 -20 Z M58 -10 L58 36 L4 38 L8 12 Z`} fill={NEGRO} />
      </Silueta>
      <Silueta id="ysra-capa" luz={luz} dx={11} dy={6} humo="#4a3a52">
        <path d={`M-30 ${-905 + resp} C-104 -895 -138 -822 -116 -742 C-176 -712 -204 -648 -208 -556 C-216 -372 -238 -180 ${-272 + tela * 0.4} -22 C-206 8 -146 -14 -84 -2 C-20 12 60 -16 122 0 C176 10 214 -4 ${262 + tela} -20 C224 -190 192 -384 180 -556 C174 -662 152 -716 94 -746 C116 -780 128 -800 ${172 + tela * 0.4} ${-786 + resp} C152 -868 84 -934 -30 ${-905 + resp} Z`} fill={NEGRO} />
      </Silueta>
      {/* rostro: apenas el perfil que alcanza el farol */}
      <g transform={`translate(0 ${resp})`}>
        <defs><linearGradient id="cara" x1="0" x2="1"><stop offset="0" stopColor="#d98a45" /><stop offset="0.45" stopColor="#5b3029" /><stop offset="1" stopColor="#120b18" /></linearGradient></defs>
        <path d="M-58 -870 C-92 -856 -98 -830 -96 -812 L-112 -786 L-97 -778 L-98 -752 C-86 -734 -58 -732 -40 -744 C-6 -768 -8 -850 -58 -870 Z" fill="url(#cara)" />
        <path d="M-88 -817 L-66 -813" stroke="#120b18" strokeWidth={7} strokeLinecap="round" />
        {/* trenza sobre el hombro */}
        {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={-62 + i * 5} cy={-716 + i * 34} rx={17 - i * 1.3} ry={21} fill="#1b1020" stroke={luz} strokeOpacity={0.5} strokeWidth={3} transform={`rotate(${i % 2 ? 24 : -24} ${-62 + i * 5} ${-716 + i * 34})`} />)}
      </g>
      {/* vara y farol */}
      <Silueta id="ysra-vara" luz={luz} dx={5} dy={2}>
        <path d="M-300 36 L-300 -1040 C-300 -1130 -420 -1130 -420 -1050" stroke={NEGRO} strokeWidth={17} fill="none" strokeLinecap="round" />
      </Silueta>
      <g transform={`rotate(${vaiven} -420 -1050)`}>
        <Brillo id="farol-halo" x={-420} y={-940} r={470 * parpadeo} color="#ffb03a" op={0.85 * llama} />
        <path d="M-420 -1050 L-420 -1010 M-462 -1000 L-378 -1000 L-420 -1032 Z M-466 -874 L-374 -874 L-384 -856 L-456 -856 Z" stroke={NEGRO} strokeWidth={8} fill={NEGRO} />
        <rect x={-455} y={-998} width={70} height={124} fill="#ffd76a" opacity={0.35 + 0.6 * llama} />
        <path d={`M-420 ${-985 - 8 * parpadeo} C-396 -945 -394 -912 -420 -888 C-446 -912 -444 -945 -420 ${-985 - 8 * parpadeo} Z`} fill="#fffbe6" />
        <path d="M-455 -998 L-455 -874 M-385 -998 L-385 -874 M-455 -936 L-385 -936" stroke={NEGRO} strokeWidth={9} />
      </g>
      <Silueta id="ysra-brazo" luz={luz} dx={5} dy={9} humo="#4a3a52">
        <path d={`M-128 ${-650 + resp} C-190 -668 -244 -690 -286 -700 L-298 -640 C-262 -596 -196 -548 -132 ${-532 + resp} Z`} fill={NEGRO} />
        <path d="M-326 -704 C-336 -668 -326 -642 -300 -636 L-274 -640 L-272 -704 Z" fill="#1d1322" />
      </Silueta>
    </g>
  );
};

/** La criatura: una sombra enorme cuya cabeza es una campana con dientes. abre 0-1 = boca. */
export const Criatura: React.FC<{ t: number; luz: string; abre: number; ojos: number }> = ({ t, luz, abre, ojos }) => {
  const m = Math.sin(t * 1.1) * 14;
  const mano = (s: number) => (
    <g transform={`scale(${s} 1) translate(0 ${m * 0.8})`}>
      <path d="M210 -560 C420 -600 540 -470 520 -270 C512 -190 500 -150 484 -110 L416 -122 C440 -210 446 -300 420 -370 C390 -440 300 -430 200 -400 Z" fill={NEGRO} />
      {[-58, -20, 20, 56].map((g, i) => <path key={i} d={`M${428 + i * 17} -140 C${420 + g + i * 6} -60 ${428 + g * 1.3} 0 ${436 + g * 1.7} ${66 - Math.abs(g) * 0.4} C${456 + g * 1.4} 10 ${452 + g + i * 6} -60 ${452 + i * 17} -130 Z`} fill={NEGRO} />)}
    </g>
  );
  const r = azar(41);
  return (
    <g>
      <Silueta id="cria-cuerpo" luz={luz} dx={13} dy={14} humo="#3d2163">
        <path d={`M-150 ${-700 + m} C-330 -640 -360 -420 -330 -200 C-320 -90 -380 60 -430 220 L430 220 C380 60 320 -90 330 -200 C360 -420 330 -640 150 ${-700 + m} Z`} fill={NEGRO} />
        {mano(1)}{mano(-1)}
      </Silueta>
      {/* boca bajo el borde de la campana */}
      <g transform={`translate(0 ${-590 + m}) rotate(${Math.sin(t * 0.9) * 3})`}>
        <ellipse cx={0} cy={6} rx={292} ry={30 + 120 * abre} fill="#2a0b4d" />
        <ellipse cx={0} cy={18 + 24 * abre} rx={215} ry={10 + 78 * abre} fill={luz} opacity={0.35 + 0.45 * abre} />
        {Array.from({ length: 11 }, (_, i) => {
          const x = -270 + i * 54, k = Math.sqrt(1 - (x / 300) ** 2);
          return <path key={i} d={`M${x - 25} ${(24 + 116 * abre) * k + 12} L${x} ${(24 + 116 * abre) * k - 28 - 46 * abre} L${x + 25} ${(24 + 116 * abre) * k + 12} Z`} fill={NEGRO} />;
        })}
        <Silueta id="cria-cabeza" luz={luz} dx={13} dy={13} humo="#3d2163">
          <path d={CUERPO_CAMPANA} fill={NEGRO} />
          {Array.from({ length: 12 }, (_, i) => { const x = -300 + i * 54.5; return <path key={i} d={`M${x - 27} -6 L${x} ${34 + (i % 3) * 14 + 14 * abre} L${x + 27} -6 Z`} fill={NEGRO} />; })}
          <path d="M-60 -462 C-80 -540 -30 -590 0 -540 C30 -590 80 -540 60 -462 Z" fill={NEGRO} />
        </Silueta>
        {/* ojos de píxeles */}
        {[-1, 1].map((s) => <g key={s} opacity={ojos}>
          <Brillo id={`ojo${s}`} x={s * 98} y={-228} r={170} color={luz} />
          {[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [s > 0 ? 2 : 0, -1]].map(([a, b], i) => <rect key={i} x={s * 98 - 33 + a * 22} y={-250 + b * 22} width={21} height={21} fill={i % 3 ? "#f3e2ff" : "#fff"} />)}
        </g>)}
      </g>
      {/* el contorno se deshace en píxeles */}
      {Array.from({ length: 46 }, (_, i) => {
        const lado = r() > 0.5 ? 1 : -1, y = -1040 + r() * 1100, v = r(), vida = (t * (0.25 + v * 0.3) + r()) % 1, l = (10 + v * 22) * (1 - vida);
        return <rect key={i} x={lado * (300 + r() * 170 + vida * 130)} y={y - vida * 170} width={l} height={l} fill={i % 3 ? NEGRO : luz} />;
      })}
    </g>
  );
};

/** Vecinos de espaldas o de perfil, reconocibles por el contorno. */
export const Vecino: React.FC<{ id: string; tipo: "minero" | "abuela" | "nina"; t: number; luz: string; cabeza: number }> = ({ id, tipo, t, luz, cabeza }) => {
  const b = Math.sin(t * 1.7 + id.length) * 3;
  return (
    <Silueta id={id} luz={luz} dx={-7} dy={8} humo="#2b3358">
      {tipo === "minero" && <>
        <path d="M-70 0 L-62 -230 L62 -230 L74 0 L20 0 L4 -150 L-16 0 Z" fill={NEGRO} />
        <path d={`M-98 -210 C-118 -330 -108 -430 -60 ${-452 + b} L60 ${-452 + b} C112 -430 118 -330 100 -210 Z`} fill={NEGRO} />
        <g transform={`rotate(${cabeza} 0 -450)`}><circle cx={0} cy={-500 + b} r={52} fill={NEGRO} /><path d={`M-84 ${-520 + b} L84 ${-520 + b} L58 ${-536 + b} C54 -590 -54 -590 -58 ${-536 + b} Z`} fill={NEGRO} /></g>
        <path d="M96 20 L96 -520 M36 -490 C70 -530 126 -532 166 -486" stroke={NEGRO} strokeWidth={17} fill="none" strokeLinecap="round" />
      </>}
      {tipo === "abuela" && <>
        <path d={`M-128 0 C-112 -150 -116 -280 -74 ${-346 + b} L56 ${-350 + b} C104 -280 104 -150 124 0 Z`} fill={NEGRO} />
        <g transform={`rotate(${cabeza} 0 -340)`}><circle cx={-12} cy={-388 + b} r={50} fill={NEGRO} /><circle cx={34} cy={-428 + b} r={26} fill={NEGRO} /></g>
        <path d="M-120 6 L-120 -210 C-120 -240 -160 -240 -160 -212" stroke={NEGRO} strokeWidth={13} fill="none" strokeLinecap="round" />
      </>}
      {tipo === "nina" && <>
        <path d={`M-74 -40 C-50 -120 -46 -190 -36 ${-222 + b} L36 ${-222 + b} C46 -190 50 -120 76 -40 Z M-34 -44 L-34 0 L-12 0 L-10 -44 Z M12 -44 L14 0 L36 0 L34 -44 Z`} fill={NEGRO} />
        <g transform={`rotate(${cabeza} 0 -220)`}><circle cx={0} cy={-262 + b} r={44} fill={NEGRO} /><path d={`M-36 -284 C-84 -290 -92 -240 -78 -204 C-62 -224 -50 -240 -36 -250 Z M36 -284 C84 -290 92 -240 78 -204 C62 -224 50 -240 36 -250 Z`} fill={NEGRO} /></g>
      </>}
    </Silueta>
  );
};
