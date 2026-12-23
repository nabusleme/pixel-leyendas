/** "La campana de Varnholt", parte 1: une las escenas con la voz, el texto, los efectos y la música. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FUENTE } from "../fuente";
import { ALTO, AMARILLO, ANCHO, Corte, Motas, SUAVE, tramo, useMarco } from "./comun";
import { EscenaBajada, EscenaBoca, EscenaCalle, EscenaCasa, EscenaCierre, EscenaDientes, EscenaPiedra, EscenaPlaza, EscenaValle, EscenaYsra } from "./escenasVarnholt";
import { EscenaCripta, EscenaPueblo, fontFamily, limpia, Palabra, Texto, volumenMusica } from "./Varnholt";

export type DatosParte = { voz: string; inicioVoz: number; escenas: { id: string; palabras: Palabra[] }[]; musica: string | null };
export const finParte = (d: DatosParte) => d.escenas[d.escenas.length - 1].palabras.slice(-1)[0].fin + 1.5;

const CLAVES = ["campana", "olvidas", "sola", "olvidó", "niña", "extraños", "Ysra", "oír", "cuarenta", "apagaba", "suyo", "mina", "boca", "nombre"];

export const Parte1: React.FC<DatosParte> = (datos) => {
  const { escenas, voz, inicioVoz, musica } = datos;
  const { fps } = useVideoConfig(), m = useMarco(), t = useCurrentFrame() / fps, seg = (s: number) => Math.round(s * fps), fin = finParte(datos);
  const inicios = escenas.map((e, i) => (i ? e.palabras[0].inicio - 0.28 : 0));
  const ini = (id: string) => inicios[escenas.findIndex((e) => e.id === id)];
  /** momento en que se dice una palabra de una escena (absoluto) */
  const abs = (id: string, palabra: string, vez = 0) => escenas.find((e) => e.id === id)!.palabras.filter((p) => limpia(p.texto) === palabra)[vez].inicio;
  const c = (id: string, palabra: string, vez = 0) => abs(id, palabra, vez) - ini(id);
  const k = inicios.reduce((m, x, i) => (t >= x ? i : m), 0), id = escenas[k].id, l = t - inicios[k];
  const ysraLetras = [0, 0.3, 0.6, 0.9].map((d) => c("dientes", "Decía") - 0.25 + d);
  const todas = escenas.flatMap((e) => e.palabras);
  // la piedra muestra la advertencia tallada y el cierre tiene su tarjeta: ahí no se repite el subtítulo
  const conTexto = escenas.filter((e) => e.id !== "cierre").flatMap((e) => (e.id === "piedra" ? e.palabras.slice(0, e.palabras.findIndex((p) => limpia(p.texto) === "no")) : e.palabras));
  const oir = abs("ysra", "oír"), sonar = abs("valle", "sonar"), boca = abs("boca", "boca"), olvidado = abs("calle", "olvidado"), golpes = [abs("piedra", "hambre"), boca];
  const silencio = (s: number) => 1 - tramo(s, oir - 0.1, oir + 0.15) * (1 - tramo(s, ini("calle") - 0.2, ini("calle") + 0.5));
  const dibujo = {
    cripta: () => <EscenaCripta t={l} sola={c("cripta", "sola")} />,
    pueblo: () => <EscenaPueblo t={l} olvido={c("pueblo", "olvidó") - 0.35} />,
    casa: () => <EscenaCasa t={l} supo={c("casa", "supo")} />,
    plaza: () => <EscenaPlaza t={l} extranos={c("plaza", "extraños")} />,
    ysra: () => <EscenaYsra t={l} porque={c("ysra", "Porque")} oir={c("ysra", "oír")} />,
    calle: () => <EscenaCalle t={l} encendia={c("calle", "encendía")} olvidado={c("calle", "olvidado")} />,
    piedra: () => <EscenaPiedra t={l} primera={c("piedra", "no")} segunda={c("piedra", "La")} hambre={c("piedra", "hambre")} fuente={fontFamily} />,
    valle: () => <EscenaValle t={l} sonar={c("valle", "sonar")} suyo={c("valle", "suyo")} />,
    bajada: () => <EscenaBajada t={l} dura={ini("boca") - ini("bajada")} />,
    boca: () => <EscenaBoca t={l} boca={c("boca", "boca")} />,
    dientes: () => <EscenaDientes t={l} ultimo={c("dientes", "último")} letras={ysraLetras} />,
    cierre: () => <EscenaCierre t={l} sigueme={c("cierre", "Sígueme")} siguiente={2} fuente={fontFamily} />,
  }[id]!;
  const campana = (en: number, v: number) => <Sequence key={en} from={seg(en)}><Audio src={staticFile("varnholt/campana.wav")} volume={(f) => v * (1 - 0.55 * tramo(f / fps, 0.5, 1.4))} /></Sequence>;
  const efecto = (archivo: string, en: number, v: number) => <Sequence key={archivo + en} from={seg(en)}><Audio src={staticFile(`varnholt/${archivo}.wav`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill style={{ background: "#05040a" }}>
      <svg width={ANCHO} height={ALTO} viewBox={`${m.x} ${m.y} ${m.w} ${m.h}`}>
        {dibujo()}
        <defs><radialGradient id="vin" cx="0.5" cy="0.52" r="0.72"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.72} /></radialGradient>
          <linearGradient id="techo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#030208" stopOpacity={0.8} /><stop offset="0.7" stopColor="#030208" stopOpacity={0.45} /><stop offset="1" stopColor="#030208" stopOpacity={0} /></linearGradient></defs>
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="url(#vin)" />{id !== "cierre" && <rect x={m.x} y={m.y} width={m.w} height={640 - m.y} fill="url(#techo)" />}
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#efe4ff" opacity={[0, abs("cripta", "sola"), sonar, boca].reduce((s, m) => s + (t >= m ? 0.55 * (1 - tramo(t, m, m + 0.3)) : 0), 0)} />
        {inicios.slice(1).map((x, i) => <Corte key={i} t={t - x} semilla={21 + i * 13} />)}
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#05040a" opacity={tramo(t, fin - 0.3, fin, SUAVE)} />
      </svg>
      <div style={{ position: "absolute", top: m.x ? 318 : 196, width: "100%", textAlign: "center", fontFamily, fontWeight: 700, fontSize: 35, letterSpacing: 2, color: "#cfc6e6", textShadow: "0 2px 8px #000" }}>LA CAMPANA DE VARNHOLT <span style={{ color: AMARILLO, fontFamily: FUENTE, fontSize: 28 }}>· 1/3</span></div>
      <Texto t={t} palabras={conTexto} claves={CLAVES} />

      <Sequence from={seg(inicioVoz)}><Audio src={staticFile(voz)} /></Sequence>
      {campana(0, 0.5)}{campana(abs("cripta", "sola"), 0.6)}{campana(sonar, 0.62)}
      {golpes.map((g) => efecto("golpe", g - 0.05, 0.75))}
      {Array.from({ length: 7 }, (_, i) => efecto("apaga", olvidado + i * 0.33, 0.3))}
      {ysraLetras.map((x) => efecto("raspa", ini("dientes") + x, 0.35))}
      <Audio src={staticFile("varnholt/viento.wav")} volume={(f) => 0.13 * silencio(f / fps)} />
      {musica && <Audio src={staticFile(musica)} volume={(f) => volumenMusica(f / fps, todas) * silencio(f / fps) * (1 - tramo(f / fps, fin - 1.2, fin, SUAVE))} />}
    </AbsoluteFill>
  );
};

/** Portada común para YouTube, Instagram y TikTok: lo importante va al centro (Instagram recorta arriba y abajo). */
export const PortadaVarnholt: React.FC<{ parte: number; lineas: string[]; fondo?: React.ReactNode }> = ({ parte, lineas, fondo = <EscenaBoca t={2.5} boca={1.2} /> }) => (
  <AbsoluteFill style={{ background: "#05040a" }}>
    <svg width={ANCHO} height={ALTO} viewBox={`0 0 ${ANCHO} ${ALTO}`}>{fondo}<Motas semilla={3} t={1} n={40} color="#ffb657" />
      <defs><linearGradient id="pie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05030b" stopOpacity={0} /><stop offset="0.5" stopColor="#05030b" stopOpacity={0.9} /></linearGradient></defs><rect y={900} width={ANCHO} height={1020} fill="url(#pie)" /></svg>
    <div style={{ position: "absolute", top: 1085, width: "100%", textAlign: "center", fontFamily, fontWeight: 700, lineHeight: 0.98, textShadow: "0 6px 30px #000, 0 3px 6px #000" }}>
      {lineas.map((x, i) => <div key={x} style={{ fontSize: 138, color: i === lineas.length - 1 ? AMARILLO : "#fff" }}>{x}</div>)}
      <div style={{ display: "inline-block", marginTop: 34, padding: "10px 38px 16px", fontSize: 56, background: "#7c3aed", color: "#fff", textShadow: "none" }}>PARTE <span style={{ fontFamily: FUENTE, fontSize: 50 }}>{parte}</span></div>
    </div>
  </AbsoluteFill>
);
