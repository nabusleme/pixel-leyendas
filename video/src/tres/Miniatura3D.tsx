/**
 * Carátula de un Short: la primera toma congelada, el sello "PARTE 1/3" arriba y el titular enorme abajo.
 *   npx remotion still Miniatura3D out.jpg --props=props.json --gl=angle
 */
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { EscenaLeyenda, Toma3D } from "./escenas";
import { largoTitular, Sello, Titular } from "./Short3D";

export type DatosMiniatura3D = { texto: string; toma: Toma3D; serie: string; parte: number; total: number };

export const Miniatura3D: React.FC<DatosMiniatura3D> = ({ texto, toma, serie, parte, total }) => {
  const limpia: Toma3D = { ...toma, texto: undefined, texto2: undefined, contador: undefined, efecto: undefined };
  const tam = Math.min(170, 960 / (largoTitular(texto) * 0.8), 3000 / Math.max(texto.length, 1));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: "scale(1.08)", filter: "saturate(1.3) contrast(1.08)" }}>
        <ThreeCanvas width={1080} height={1920} shadows="soft" dpr={1}
          gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}>
          <EscenaLeyenda t={1.8} dur={4} toma={limpia} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 45%, rgba(8,4,30,0.75) 85%, rgba(8,4,30,0.85) 100%)" }} />
      <Sello serie={serie} parte={parte} total={total} escala={1.15} />
      <div style={{ position: "absolute", bottom: 380, left: 40, right: 40, display: "flex", justifyContent: "center", transform: "rotate(-3deg)" }}>
        <Titular texto={texto} tam={tam} ancho={1000} />
      </div>
    </AbsoluteFill>
  );
};
