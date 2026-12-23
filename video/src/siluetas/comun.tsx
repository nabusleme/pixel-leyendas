/**
 * Estilo "siluetas": figuras oscuras en 2D con luz de borde, por capas.
 * Firma de Pixel Leyendas: violeta y amarillo, y todo lo que se rompe se deshace en píxeles.
 */
import React from "react";
import { Easing, interpolateColors } from "remotion";
import { azar } from "../tres/comun";

export const ANCHO = 1080;
export const ALTO = 1920;
export const AMARILLO = "#facc15";
export const VIOLETA = "#a855f7";

/** Versión con margen (Instagram): la cámara se aleja para que ni un celular alargado ni un iPad corten nada importante. */
export const Holgado = React.createContext(false);
export const useMarco = () => (React.useContext(Holgado) ? { x: -135, y: -240, w: 1350, h: 2400 } : { x: 0, y: 0, w: ANCHO, h: ALTO });

const FRENA = Easing.out(Easing.cubic);
export const SUAVE = Easing.inOut(Easing.cubic);
export const REBOTA = Easing.out(Easing.back(1.7));

/** Avance de 0 a 1 entre dos momentos, siempre con curva (nada lineal). */
export const tramo = (t: number, a: number, b: number, curva: (x: number) => number = FRENA) =>
  curva(Math.max(0, Math.min(1, (t - a) / (b - a))));
export const mezcla = (x: number, a: string, b: string) => interpolateColors(Math.max(0, Math.min(1, x)), [0, 1], [a, b]);

/** Capa con profundidad: prof 0 = fondo quieto, 1 = primer plano. */
export const Capa: React.FC<{ prof: number; zoom: number; x?: number; y?: number; children: React.ReactNode }> = ({ prof, zoom, x = 0, y = 0, children }) => {
  const z = 1 + (zoom - 1) * prof;
  return <g transform={`translate(${540 + x * prof} ${1100 + y * prof}) scale(${z}) translate(-540 -1100)`}>{children}</g>;
};

/**
 * Silueta con luz de borde. dx/dy = hacia dónde se corre la sombra (la luz queda en el lado contrario).
 * El borde sale de restarle a la figura una copia de sí misma corrida.
 */
export const Silueta: React.FC<{ id: string; luz: string; dx?: number; dy?: number; fuerza?: number; humo?: string; children: React.ReactNode }> =
  ({ id, luz, dx = 9, dy = 7, fuerza = 1, humo = "#3b3357", children }) => (
    <>
      <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={dx} dy={dy} result="corrida" />
          <feComposite in="SourceAlpha" in2="corrida" operator="out" result="filo" />
          <feFlood floodColor={luz} floodOpacity={fuerza} />
          <feComposite in2="filo" operator="in" result="borde" />
          <feGaussianBlur in="borde" stdDeviation="13" result="halo" />
          <feComposite in="halo" in2="SourceAlpha" operator="in" result="haloDentro" />
          {/* textura de humo dentro de la figura */}
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves={3} seed={id.length * 3} result="ruido" />
          <feColorMatrix in="ruido" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.2 0 0 0 -0.75" result="mancha" />
          <feFlood floodColor={humo} floodOpacity={0.75} />
          <feComposite in2="mancha" operator="in" />
          <feComposite in2="SourceAlpha" operator="in" result="humo" />
          <feMerge>
            <feMergeNode in="SourceGraphic" /><feMergeNode in="humo" /><feMergeNode in="haloDentro" /><feMergeNode in="borde" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </>
  );

export const Brillo: React.FC<{ id: string; x: number; y: number; r: number; color: string; op?: number }> = ({ id, x, y, r, color, op = 1 }) => (
  <>
    <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={0.9} /><stop offset="0.35" stopColor={color} stopOpacity={0.32} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={op} style={{ mixBlendMode: "screen" }} />
  </>
);

export const Cielo: React.FC<{ id: string; arriba: string; medio: string; abajo: string }> = ({ id, arriba, medio, abajo }) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={arriba} /><stop offset="0.62" stopColor={medio} /><stop offset="1" stopColor={abajo} /></linearGradient></defs>
    <rect x={-300} y={-300} width={ANCHO + 600} height={ALTO + 600} fill={`url(#${id})`} />
  </>
);

/** Bancos de niebla que se cruzan despacio. */
export const Niebla: React.FC<{ id: string; t: number; y: number; color: string; op?: number }> = ({ id, t, y, color, op = 0.35 }) => {
  const r = azar(id.length * 13 + 5);
  return (
    <>
      <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={1} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      {Array.from({ length: 6 }, (_, i) => {
        const x = r() * 1400 - 160, v = (r() - 0.5) * 60, alto = 60 + r() * 90;
        return <ellipse key={i} cx={x + v * t} cy={y + (r() - 0.5) * 140} rx={380 + r() * 260} ry={alto} fill={`url(#${id})`} opacity={op} />;
      })}
    </>
  );
};

/** Motas cuadradas que flotan. */
export const Motas: React.FC<{ semilla: number; t: number; n: number; color: string; vy?: number }> = ({ semilla, t, n, color, vy = -45 }) => {
  const r = azar(semilla), m = useMarco();
  return <>{Array.from({ length: n }, (_, i) => {
    const x0 = m.x + r() * m.w, y0 = r() * m.h, v = 0.5 + r(), lado = 3 + r() * 7, fase = r() * 6;
    const y = m.y + (((y0 + vy * v * t) % m.h) + m.h) % m.h;
    return <rect key={i} x={x0 + Math.sin(t * v + fase) * 26} y={y} width={lado} height={lado} fill={color} opacity={0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + fase))} />;
  })}</>;
};

/** Estallido de píxeles: salen disparados, frenan, caen y se achican. */
export const Estallido: React.FC<{ semilla: number; t: number; x: number; y: number; colores: string[]; n?: number; alcance?: number; dura?: number }> =
  ({ semilla, t, x, y, colores, n = 90, alcance = 720, dura = 1.5 }) => {
    if (t < 0 || t > dura) return null;
    const r = azar(semilla), av = tramo(t, 0, dura, Easing.out(Easing.exp));
    return <>{Array.from({ length: n }, (_, i) => {
      const a = r() * Math.PI * 2, d = alcance * (0.25 + r() * 0.85), lado = (14 + Math.floor(r() * 5) * 10) * (1 - tramo(t, dura * 0.35, dura, SUAVE)), c = colores[Math.floor(r() * colores.length)];
      const px = Math.round((x + Math.cos(a) * d * av) / 6) * 6, py = Math.round((y + Math.sin(a) * d * av + 260 * t * t) / 6) * 6;
      return <rect key={i} x={px - lado / 2} y={py - lado / 2} width={lado} height={lado} fill={c} />;
    })}</>;
  };

/** Onda de sonido hecha de cuadraditos (rombo escalonado, no un círculo). */
export const Onda: React.FC<{ t: number; x: number; y: number; color: string; alcance?: number; dura?: number }> = ({ t, x, y, color, alcance = 900, dura = 1.3 }) => {
  if (t < 0 || t > dura) return null;
  const radio = alcance * tramo(t, 0, dura), op = 1 - tramo(t, 0.15, dura, SUAVE), n = 56;
  return <g opacity={op}>{Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))) * 1.25;
    return <rect key={i} x={Math.round((x + Math.cos(a) * radio * k) / 14) * 14 - 8} y={Math.round((y + Math.sin(a) * radio * k) / 14) * 14 - 8} width={16} height={16} fill={color} />;
  })}</g>;
};

/** Cambio de escena: la pantalla se cubre de píxeles y se destapa. t = segundos respecto del corte. */
export const Corte: React.FC<{ t: number; semilla: number }> = ({ t, semilla }) => {
  const m = useMarco();
  if (Math.abs(t) > 0.32) return null;
  const r = azar(semilla), lado = m.w / 12, cubre = 1 - Math.abs(t) / 0.32;
  return <>{Array.from({ length: 12 * 22 }, (_, i) => {
    const s = Math.max(0, Math.min(1, (cubre * 1.7 - r() * 0.7) * 1.3)), c = r() > 0.93 ? VIOLETA : "#0b0716";
    const X = m.x + (i % 12) * lado, Y = m.y + Math.floor(i / 12) * lado;
    return s > 0 ? <rect key={i} x={X + (lado / 2) * (1 - s) - 1} y={Y + (lado / 2) * (1 - s) - 1} width={lado * s + 2} height={lado * s + 2} fill={c} /> : null;
  })}</>;
};
