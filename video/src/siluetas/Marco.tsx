/** Marco común de cada parte: texto, sello de la serie, cortes, destellos, voz, efectos y música. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FUENTE } from "../fuente";
import { ALTO, AMARILLO, ANCHO, Corte, SUAVE, tramo, useMarco } from "./comun";
import type { DatosParte } from "./Parte1";
import { fontFamily, limpia, Palabra, Texto, volumenMusica } from "./Varnholt";

export type Efecto = { archivo: string; en: number; v: number };
export type Tiempos = { ini: (id: string) => number; abs: (id: string, palabra: string, vez?: number) => number; c: (id: string, palabra: string, vez?: number) => number };

export const tiempos = (escenas: DatosParte["escenas"]): Tiempos => {
  const ini = (id: string) => { const i = escenas.findIndex((e) => e.id === id); return i ? escenas[i].palabras[0].inicio - 0.28 : 0; };
  const abs = (id: string, palabra: string, vez = 0) => escenas.find((e) => e.id === id)!.palabras.filter((p) => limpia(p.texto) === palabra)[vez].inicio;
  return { ini, abs, c: (id, palabra, vez = 0) => abs(id, palabra, vez) - ini(id) };
};

export const Marco: React.FC<{
  datos: DatosParte; fin: number; parte: number; claves: string[]; efectos: Efecto[]; destellos: number[];
  dibujos: Record<string, (l: number) => React.ReactNode>;
  /** tramo donde música y viento bajan (no se cortan) para que se oiga una frase */ silencio: [number, number];
}> = ({ datos, fin, parte, claves, efectos, destellos, dibujos, silencio: [callaA, callaB] }) => {
  const { fps } = useVideoConfig(), m = useMarco(), t = useCurrentFrame() / fps, seg = (s: number) => Math.round(s * fps), { ini } = tiempos(datos.escenas);
  const inicios = datos.escenas.map((e) => ini(e.id)), k = inicios.reduce((m, x, i) => (t >= x ? i : m), 0), id = datos.escenas[k].id;
  const todas: Palabra[] = datos.escenas.flatMap((e) => e.palabras), calla = (s: number) => 1 - 0.6 * tramo(s, callaA, callaA + 1.1, SUAVE) * (1 - tramo(s, callaB, callaB + 0.9, SUAVE));
  return (
    <AbsoluteFill style={{ background: "#05040a" }}>
      <svg width={ANCHO} height={ALTO} viewBox={`${m.x} ${m.y} ${m.w} ${m.h}`}>
        {dibujos[id](t - inicios[k])}
        <defs><radialGradient id="vin" cx="0.5" cy="0.52" r="0.72"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.72} /></radialGradient>
          <linearGradient id="techo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#030208" stopOpacity={0.8} /><stop offset="0.7" stopColor="#030208" stopOpacity={0.45} /><stop offset="1" stopColor="#030208" stopOpacity={0} /></linearGradient></defs>
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="url(#vin)" />{id !== "cierre" && <rect x={m.x} y={m.y} width={m.w} height={640 - m.y} fill="url(#techo)" />}
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#efe4ff" opacity={destellos.reduce((s, m) => s + (t >= m ? 0.55 * (1 - tramo(t, m, m + 0.3)) : 0), 0)} />
        {inicios.slice(1).map((x, i) => <Corte key={i} t={t - x} semilla={21 + i * 13} />)}
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#05040a" opacity={tramo(t, fin - 0.3, fin, SUAVE)} />
      </svg>
      <div style={{ position: "absolute", top: m.x ? 318 : 196, width: "100%", textAlign: "center", fontFamily, fontWeight: 700, fontSize: 35, letterSpacing: 2, color: "#cfc6e6", textShadow: "0 2px 8px #000" }}>LA CAMPANA DE VARNHOLT <span style={{ color: AMARILLO, fontFamily: FUENTE, fontSize: 28 }}>· {parte}/3</span></div>
      <Texto t={t} palabras={datos.escenas.filter((e) => e.id !== "cierre").flatMap((e) => e.palabras)} claves={claves} />
      <Sequence from={seg(datos.inicioVoz)}><Audio src={staticFile(datos.voz)} /></Sequence>
      {efectos.map((e, i) => <Sequence key={i} from={seg(Math.max(0, e.en))}><Audio src={staticFile(`varnholt/${e.archivo}.wav`)} volume={(f) => e.v * (e.archivo === "campana" ? 1 - 0.55 * tramo(f / fps, 0.5, 1.4) : 1)} /></Sequence>)}
      <Audio src={staticFile("varnholt/viento.wav")} volume={(f) => 0.13 * calla(f / fps)} />
      {datos.musica && <Audio src={staticFile(datos.musica)} volume={(f) => volumenMusica(f / fps, todas) * calla(f / fps) * (1 - tramo(f / fps, fin - 1.2, fin, SUAVE))} />}
    </AbsoluteFill>
  );
};
