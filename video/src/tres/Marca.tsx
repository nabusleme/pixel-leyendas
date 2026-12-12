/**
 * Identidad del canal, con el mismo 3D de los videos:
 *   npx remotion still Logo   ../marca/logo.png   --gl=angle   (800×800, foto de perfil de YouTube)
 *   npx remotion still Banner ../marca/banner.png --gl=angle   (2560×1440, banner de YouTube)
 * En el banner, lo importante va en la zona segura del centro (1546×423), que se ve en celulares.
 */
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { FUENTE } from "../fuente";
import { Camara } from "./comun";
import { EscenaLeyenda } from "./escenas";
import { Figura, ObjetoMagico } from "./figuras";
import { estiloTexto } from "./Short3D";

const AMARILLO = "#facc15";
const TINTA = "#0b0820";

const Nombre: React.FC<{ tam: number; dosLineas?: boolean }> = ({ tam, dosLineas }) => (
  <div style={{ textAlign: "center", lineHeight: 0.95, transform: "rotate(-3deg)" }}>
    <span style={{ ...estiloTexto(tam, "#fff", TINTA), marginRight: dosLineas ? 0 : tam * 0.3 }}>PIXEL</span>
    {dosLineas ? <br /> : null}
    <span style={estiloTexto(tam, AMARILLO, TINTA)}>LEYENDAS</span>
  </div>
);

export const Logo: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #7c3aed 0%, #3b0764 55%, #0b0820 100%)" }}>
    <AbsoluteFill>
      <ThreeCanvas width={800} height={800} dpr={1}
        gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}>
        <Camara pos={[0, 1.55, 6.2]} mira={[0, 1.2, 0]} fov={40} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 5, 5]} intensity={2.2} />
        <ObjetoMagico nombre="cristal" t={0.6} position={[0, 2.05, 0]} scale={1.15} />
        <ObjetoMagico nombre="espada" t={1.9} position={[-1.05, 1.5, 0.4]} rotation={[0, 0, 0.5]} scale={0.75} />
        <ObjetoMagico nombre="espada" t={2.7} position={[1.05, 1.5, 0.4]} rotation={[0, 0, -0.5]} scale={0.75} />
      </ThreeCanvas>
    </AbsoluteFill>
    {/* YouTube recorta la foto en un círculo: el texto va angosto y cerca del centro, para que quepa entero */}
    <div style={{ position: "absolute", top: 400, width: "100%", display: "flex", justifyContent: "center" }}>
      <Nombre tam={88} dosLineas />
    </div>
  </AbsoluteFill>
);

export const Banner: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <ThreeCanvas width={2560} height={1440} shadows="soft" dpr={1}
      gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}>
      <EscenaLeyenda t={2.5} dur={4} toma={{ desde: 0, hasta: 4, escena: "reino", luz: "atardecer", efecto: "magia" }} />
      <Figura nombre="heroe" t={1} position={[-3.0, 0, 0.6]} rotation={[0, 0.35, 0]} scale={1.2} />
      <Figura nombre="mago" t={2} position={[-4.4, 0, -0.4]} rotation={[0, 0.45, 0]} scale={1.15} />
      <Figura nombre="dragon" t={0.6} position={[5.2, 1.2, -3]} rotation={[0, -0.6, 0]} scale={0.8} />
      <Figura nombre="villano" t={0.3} position={[3.4, 0, 0.6]} rotation={[0, -0.4, 0]} scale={1.2} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(8,4,30,0.62) 0%, rgba(8,4,30,0.25) 38%, rgba(0,0,0,0) 60%)" }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 10 }}>
      <Nombre tam={150} />
      <div style={{ marginTop: 18, fontFamily: FUENTE, fontSize: 44, color: "#fff", background: "#7c3aed",
        padding: "10px 40px", borderRadius: 999, border: `7px solid ${TINTA}`, boxShadow: `0 9px 0 ${TINTA}` }}>
        HISTORIAS DE VIDEOJUEGOS · NUEVA PARTE CADA DÍA
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
