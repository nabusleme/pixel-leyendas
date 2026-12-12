/**
 * Short de Pixel Leyendas: la voz y los subtítulos vienen del episodio, y la imagen es una lista de
 * tomas 3D (escenas.tsx). Encima van: el sello "PARTE 1/3", el titular del gancho, los rótulos de
 * cada toma y, al final, la tarjeta "CONTINUARÁ..." (o "FIN" en la última parte).
 *   npx remotion render Short3D out.mp4 --props=episodio.json --gl=angle
 */
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { FUENTE } from "../fuente";
import { Episodio, FPS } from "../guion";
import { EscenaLeyenda, Toma3D } from "./escenas";

export type Episodio3D = Episodio & {
  tomas: Toma3D[];
  gancho?: string; // titular de los primeros segundos (el texto de la miniatura)
  serie: string; // "LA LEYENDA DE ..." (corto)
  parte: number;
  total: number;
  /** segundo en que empieza el cierre ("¿Qué pasará...?"): ahí entra la tarjeta final */
  cierre: number;
};

const AMARILLO = "#facc15";
const TINTA = "#0b0820";
const MORADO = "#7c3aed";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const estiloTexto = (tam: number, color = "#fff", borde = TINTA): React.CSSProperties => ({
  display: "inline-block", fontFamily: FUENTE, fontSize: tam, lineHeight: 1.05, color,
  WebkitTextStroke: `${Math.round(tam * 0.16)}px ${borde}`, paintOrder: "stroke fill",
  textShadow: `0 ${Math.round(tam * 0.09)}px 0 rgba(0,0,0,0.4)`,
});

export const largoTitular = (t: string) => Math.max(...t.split(/\s+/).map((p) => p.length), 1);

/** Titular grande en varias líneas; la última palabra en amarillo. */
export const Titular: React.FC<{ texto: string; tam: number; ancho: number }> = ({ texto, tam, ancho }) => {
  const palabras = texto.toUpperCase().split(/\s+/).filter(Boolean);
  return (
    <div style={{ width: ancho, display: "flex", flexWrap: "wrap", gap: `0 ${tam * 0.25}px`, justifyContent: "center", lineHeight: 1.02 }}>
      {palabras.map((p, i) => <span key={i} style={estiloTexto(tam, i === palabras.length - 1 ? AMARILLO : "#fff")}>{p}</span>)}
    </div>
  );
};

/** Sello "PARTE 1/3" con el nombre de la serie, arriba. */
export const Sello: React.FC<{ serie: string; parte: number; total: number; escala?: number }> = ({ serie, parte, total, escala = 1 }) => (
  <div style={{ position: "absolute", top: 70 * escala, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 * escala }}>
    <div style={{
      fontFamily: FUENTE, fontSize: 64 * escala, color: TINTA, background: AMARILLO, padding: `${8 * escala}px ${40 * escala}px`,
      borderRadius: 999, border: `${8 * escala}px solid ${TINTA}`, boxShadow: `0 ${10 * escala}px 0 ${TINTA}`, transform: "rotate(-2deg)",
    }}>PARTE {parte}/{total}</div>
    <div style={{ ...estiloTexto(Math.min(54, 1300 / Math.max(serie.length, 10)) * escala, "#fff"), maxWidth: 1000, textAlign: "center" }}>{serie}</div>
  </div>
);

const GANCHO_DURA = 2.8;

const Gancho: React.FC<{ texto: string }> = ({ texto }) => {
  const t = useCurrentFrame() / FPS;
  if (t > GANCHO_DURA) return null;
  const salida = interpolate(t, [GANCHO_DURA - 0.35, GANCHO_DURA], [0, 1], clamp);
  const latido = 1 + 0.04 * Math.sin(t * 7) * (1 - salida);
  const tam = Math.min(150, 900 / (largoTitular(texto) * 0.8));
  return (
    <div style={{
      position: "absolute", top: 420, width: "100%", display: "flex", justifyContent: "center",
      opacity: 1 - salida, transform: `translateY(${-140 * salida}px) rotate(-3deg) scale(${latido})`,
    }}>
      <Titular texto={texto} tam={tam} ancho={960} />
    </div>
  );
};

const Rotulo: React.FC<{ texto: string; t: number; desde: number; top: number; tam: number; color: string }> = ({ texto, t, desde, top, tam, color }) => {
  if (t < desde) return null;
  const s = spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping: 12, stiffness: 180 } });
  const ajuste = Math.min(tam, 940 / (texto.length * 0.82));
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", transform: `scale(${s})` }}>
      <span style={{ ...estiloTexto(ajuste, color), whiteSpace: "nowrap" }}>{texto}</span>
    </div>
  );
};

const Contador: React.FC<{ t: number; dur: number; hasta: number; sufijo: string; top: number; desde: number }> = ({ t, dur, hasta, sufijo, top, desde }) => {
  if (t < desde) return null;
  const k = interpolate(t, [desde, Math.max(desde + 0.5, dur * 0.7)], [0, 1], clamp);
  const anio = !sufijo.trim() && Number.isInteger(hasta) && hasta >= 1000 && hasta <= 3000;
  const n = anio ? String(hasta) : Math.round(hasta * (1 - Math.pow(1 - k, 3))).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const s = spring({ frame: Math.round((t - desde) * FPS), fps: FPS, config: { damping: 11, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", transform: `scale(${s})` }}>
      <div><span style={estiloTexto(Math.min(150, 900 / (n.length * 0.66)), AMARILLO)}>{n}</span></div>
      {sufijo && <div><span style={estiloTexto(sufijo.length > 14 ? 54 : 64)}>{sufijo}</span></div>}
    </div>
  );
};

const FUNDIDO = 0.25;
const TOP_ROTULO = 330; // debajo del sello de la parte

const Toma: React.FC<{ toma: Toma3D; primera: boolean; libreDesde: number }> = ({ toma, primera, libreDesde }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const dur = toma.hasta - toma.desde;
  const d1 = Math.max(0.35, libreDesde);
  const d2 = Math.max(Math.min(1.4, dur * 0.4), d1 + 0.5);
  const topContador = toma.texto ? TOP_ROTULO + 150 : TOP_ROTULO;
  const top2 = toma.contador ? topContador + 330 : toma.texto ? TOP_ROTULO + 150 : TOP_ROTULO;
  const opacidad = primera ? 1 : interpolate(t, [0, FUNDIDO], [0, 1], clamp);
  const zoom = primera ? interpolate(t, [0, 0.7], [1.12, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 })
    : interpolate(t, [0, FUNDIDO * 1.6], [1.06, 1], clamp);
  const sacudida = toma.efecto === "temblor" ? Math.sin(t * 53) * 14 * (1 - Math.min(1, t / 1.4)) : 0;
  const flash = toma.efecto === "destello" ? interpolate(t, [0, 0.08, 0.7], [0, 0.95, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ opacity: opacidad, transform: `translate(${sacudida}px, ${sacudida * 0.4}px) scale(${zoom})` }}>
      <ThreeCanvas width={width} height={height} shadows="soft" dpr={1}
        gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
        <EscenaLeyenda t={t} dur={dur} toma={toma} />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      {toma.texto && <Rotulo texto={toma.texto} t={t} desde={d1} top={TOP_ROTULO} tam={100} color="#fff" />}
      {toma.contador && <Contador t={t} dur={dur} top={topContador} desde={d1} {...toma.contador} />}
      {toma.texto2 && <Rotulo texto={toma.texto2} t={t} desde={d2} top={top2} tam={90} color={AMARILLO} />}
    </AbsoluteFill>
  );
};

/** Subtítulo de una palabra a la vez, grande. */
const Subtitulo: React.FC<{ ep: Episodio }> = ({ ep }) => {
  const t = useCurrentFrame() / FPS;
  const i = ep.palabras.findIndex((p, j) => t >= p.inicio && t < (ep.palabras[j + 1]?.inicio ?? p.fin + 0.3));
  if (i < 0) return null;
  const p = ep.palabras[i];
  const texto = p.texto.replace(/[.,;:]+$/, "");
  const enfasis = ep.enfasis.some((e) => Math.abs(e - p.inicio) < 0.12);
  const s = spring({ frame: Math.round((t - p.inicio) * FPS), fps: FPS, config: { damping: 12, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", bottom: 380, width: "100%", textAlign: "center" }}>
      <span style={{ ...estiloTexto(enfasis ? 124 : 108, enfasis ? AMARILLO : "#fff", "#111"), transform: `scale(${0.7 + 0.3 * s})` }}>{texto}</span>
    </div>
  );
};

/** Tarjeta final: "CONTINUARÁ..." con la parte que viene, o "FIN". */
const TarjetaFinal: React.FC<{ ep: Episodio3D }> = ({ ep }) => {
  const t = useCurrentFrame() / FPS;
  if (t < ep.cierre) return null;
  const k = t - ep.cierre;
  const s = spring({ frame: Math.round(k * FPS), fps: FPS, config: { damping: 11, stiffness: 140 } });
  const ultima = ep.parte >= ep.total;
  const puntos = ".".repeat(1 + (Math.floor(k * 2.5) % 3));
  return (
    <AbsoluteFill style={{ background: `rgba(8,4,24,${0.55 * Math.min(1, k * 3)})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${s}) rotate(-3deg)`, textAlign: "center", marginTop: -260 }}>
        <div style={{ ...estiloTexto(ultima ? 230 : 98, ultima ? AMARILLO : "#fff"), whiteSpace: "nowrap" }}>
          {ultima ? "FIN" : <>CONTINUARÁ<span style={{ display: "inline-block", width: 120, textAlign: "left" }}>{puntos}</span></>}
        </div>
        <div style={{ marginTop: 40, display: "inline-block", fontFamily: FUENTE, fontSize: 70, color: "#fff", background: MORADO,
          padding: "14px 46px", borderRadius: 999, border: `8px solid ${TINTA}`, boxShadow: `0 10px 0 ${TINTA}` }}>
          {ultima ? "¡NUEVA LEYENDA MAÑANA!" : `PARTE ${ep.parte + 1} MAÑANA`}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Short3D: React.FC<Episodio3D> = (ep) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile(ep.audio)} />
      {ep.tomas.map((t0, i) => {
        const toma = i === 0 && ep.gancho ? { ...t0, texto: undefined, texto2: undefined, contador: undefined } : t0;
        const desde = Math.round(toma.desde * FPS);
        const final = i === ep.tomas.length - 1 ? durationInFrames : Math.round((toma.hasta + FUNDIDO) * FPS);
        return (
          <Sequence key={i} from={desde} durationInFrames={Math.max(1, final - desde)}>
            <Toma toma={toma} primera={i === 0} libreDesde={(ep.gancho ? GANCHO_DURA + 0.15 : 0) - toma.desde} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,5,30,0.45) 100%)" }} />
      <Sello serie={ep.serie} parte={ep.parte} total={ep.total} />
      {ep.gancho ? <Gancho texto={ep.gancho} /> : null}
      <TarjetaFinal ep={ep} />
      <Subtitulo ep={ep} />
    </AbsoluteFill>
  );
};
