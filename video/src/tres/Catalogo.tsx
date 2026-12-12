/**
 * Hoja de contacto con todos los escenarios (y un personaje en cada uno), para revisar el catálogo.
 *   npx remotion still Catalogo catalogo.jpg --gl=angle --image-format=jpeg
 */
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { FUENTE } from "../fuente";
import { EscenaLeyenda, type Escenario, type Toma3D } from "./escenas";
import { FIGURAS, OBJETOS } from "./figuras";

export const Catalogo: React.FC<{ escenarios: Escenario[] }> = ({ escenarios }) => (
  <AbsoluteFill style={{ background: "#111", display: "flex", flexDirection: "row", flexWrap: "wrap" }}>
    {escenarios.map((e, i) => {
      const toma: Toma3D = {
        desde: 0, hasta: 4, escena: e, figura: FIGURAS[i % FIGURAS.length],
        figura2: i % 4 === 3 ? FIGURAS[(i + 5) % FIGURAS.length] : undefined,
        objeto: i % 3 === 1 ? OBJETOS[i % OBJETOS.length] : undefined,
        luz: (["dia", "atardecer", "noche"] as const)[i % 3],
      };
      return (
        <div key={e} style={{ width: 540, height: 960, position: "relative" }}>
          <ThreeCanvas width={540} height={960} shadows="soft" dpr={1}
            gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }}>
            <EscenaLeyenda t={1.5} dur={4} toma={toma} />
          </ThreeCanvas>
          <div style={{ position: "absolute", top: 12, left: 12, fontFamily: FUENTE, fontSize: 30, color: "#fff",
            background: "rgba(0,0,0,0.6)", padding: "4px 14px", borderRadius: 10 }}>
            {e} · {toma.figura}{toma.figura2 ? ` vs ${toma.figura2}` : ""}{toma.objeto ? ` · ${toma.objeto}` : ""}
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);
