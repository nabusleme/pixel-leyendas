/**
 * Personajes y objetos genéricos de fantasía, hechos con formas simples (estilo figura de juguete).
 * Son ORIGINALES a propósito: nunca imitan a personajes de un videojuego real (eso sería copiar
 * propiedad ajena). Representan "el héroe", "el villano", "el mago"... de cualquier historia.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { low, suave, texturaBrillo } from "./comun";

export type NombreFigura =
  | "heroe" | "heroina" | "caballero" | "mago" | "rey" | "villano" | "aldeano" | "robot" | "fantasma" | "monstruo" | "dragon";
export type NombreObjeto = "espada" | "cristal" | "corona" | "llave" | "cofre" | "orbe" | "libro" | "mascara";

export const FIGURAS: NombreFigura[] = ["heroe", "heroina", "caballero", "mago", "rey", "villano", "aldeano", "robot", "fantasma", "monstruo", "dragon"];
export const OBJETOS: NombreObjeto[] = ["espada", "cristal", "corona", "llave", "cofre", "orbe", "libro", "mascara"];

type G = ThreeElements["group"];
type V3 = [number, number, number];

const brillo = (color: string, intensidad = 1.4) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensidad} toneMapped={false} />
);
const metal = (color: string, rug = 0.35) => <meshStandardMaterial color={color} metalness={0.75} roughness={rug} />;

/** Halo brillante (sprite aditivo) para ojos, orbes y cristales. */
export const Halo: React.FC<{ color: string; tam: number; p?: V3; opacidad?: number }> = ({ color, tam, p = [0, 0, 0], opacidad = 0.8 }) => {
  const tex = useMemo(() => texturaBrillo(color), [color]);
  return (
    <sprite position={p} scale={[tam, tam, 1]}>
      <spriteMaterial map={tex} transparent opacity={opacidad} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
};

const Espada: React.FC<{ hoja?: string; brilla?: boolean } & G> = ({ hoja = "#e5e7eb", brilla, ...p }) => (
  <group {...p}>
    <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[0.07, 0.9, 0.02]} />{brilla ? brillo("#bfe3ff", 0.9) : metal(hoja, 0.2)}</mesh>
    <mesh position={[0, 1.02, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.05, 0.05, 0.02]} />{metal(hoja, 0.2)}</mesh>
    <mesh position={[0, 0.08, 0]} castShadow><boxGeometry args={[0.3, 0.05, 0.06]} />{metal("#d4a72c")}</mesh>
    <mesh position={[0, -0.06, 0]}><cylinderGeometry args={[0.025, 0.025, 0.22, 8]} />{suave("#5b3a22")}</mesh>
    <mesh position={[0, -0.19, 0]}><sphereGeometry args={[0.04, 10, 8]} />{metal("#d4a72c")}</mesh>
  </group>
);

/** Cuerpo humanoide de juguete: piernas, torso, cabeza. Mide ~1,8 de alto. */
const Humanoide: React.FC<{
  t: number; ropa: string; piernas: string; piel?: string; pelo?: string; capa?: string; cinturon?: string;
  brazoDer?: React.ReactNode; brazoIzq?: React.ReactNode; cabeza?: React.ReactNode; ojos?: string; manga?: string;
}> = ({ t, ropa, piernas, piel = "#f2c9a0", pelo, capa, cinturon = "#5b3a22", brazoDer, brazoIzq, cabeza, ojos, manga }) => {
  const resp = Math.sin(t * 2.2) * 0.012;
  const vuelo = Math.sin(t * 1.8) * 0.08;
  return (
    <group>
      {[-0.13, 0.13].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.32, 0]} castShadow><boxGeometry args={[0.17, 0.62, 0.2]} />{low(piernas)}</mesh>
          <mesh position={[0, 0.05, 0.04]} castShadow><boxGeometry args={[0.19, 0.12, 0.28]} />{low("#3b2a20")}</mesh>
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[0.5, 0.66, 0.3]} />{low(ropa)}</mesh>
        <mesh position={[0, 0.66, 0]}><boxGeometry args={[0.52, 0.08, 0.32]} />{low(cinturon)}</mesh>
        {/* brazos */}
        <group position={[0.33, 1.2, 0]} rotation={[-0.15, 0, 0.12]}>
          <mesh position={[0, -0.27, 0]} castShadow><boxGeometry args={[0.15, 0.56, 0.17]} />{low(manga ?? ropa)}</mesh>
          <mesh position={[0, -0.58, 0]}><sphereGeometry args={[0.08, 10, 8]} />{low(piel)}</mesh>
          {brazoDer}
        </group>
        <group position={[-0.33, 1.2, 0]} rotation={[0.1, 0, -0.12]}>
          <mesh position={[0, -0.27, 0]} castShadow><boxGeometry args={[0.15, 0.56, 0.17]} />{low(manga ?? ropa)}</mesh>
          <mesh position={[0, -0.58, 0]}><sphereGeometry args={[0.08, 10, 8]} />{low(piel)}</mesh>
          {brazoIzq}
        </group>
        {/* cabeza */}
        <group position={[0, 1.55, 0]}>
          <mesh castShadow><boxGeometry args={[0.4, 0.4, 0.38]} />{low(piel)}</mesh>
          {pelo && <mesh position={[0, 0.17, -0.03]} castShadow><boxGeometry args={[0.44, 0.14, 0.44]} />{low(pelo)}</mesh>}
          {pelo && <mesh position={[0, 0.02, -0.19]}><boxGeometry args={[0.44, 0.34, 0.08]} />{low(pelo)}</mesh>}
          {[-0.09, 0.09].map((x) => (
            <mesh key={x} position={[x, 0.02, 0.195]}><boxGeometry args={[0.06, 0.08, 0.01]} />
              {ojos ? brillo(ojos, 2) : <meshStandardMaterial color="#1a1a1a" />}</mesh>
          ))}
          {cabeza}
        </group>
        {capa && (
          <mesh position={[0, 0.82, -0.2]} rotation={[0.12 + vuelo, 0, 0]} castShadow>
            <boxGeometry args={[0.56, 1.0, 0.04]} />{low(capa)}
          </mesh>
        )}
      </group>
    </group>
  );
};

/** Un personaje genérico. Mira hacia +z (la cámara); usa rotation para que mire a otro lado. */
export const Figura: React.FC<{ nombre: NombreFigura; t: number } & G> = ({ nombre, t, ...props }) => {
  const flota = Math.sin(t * 1.6) * 0.12;
  let cuerpo: React.ReactNode = null;
  switch (nombre) {
    case "heroe":
      cuerpo = (
        <Humanoide t={t} ropa="#2563eb" piernas="#6b4a2d" pelo="#5b3a22" capa="#dc2626"
          brazoDer={<Espada position={[0, -0.62, 0.08]} rotation={[1.1 + Math.sin(t * 1.5) * 0.06, 0, 0]} scale={0.9} />} />
      );
      break;
    case "heroina":
      cuerpo = (
        <Humanoide t={t} ropa="#0d9488" piernas="#4b5563" pelo="#f59e0b" capa="#7c3aed"
          cabeza={<mesh position={[0, -0.2, -0.24]} castShadow><boxGeometry args={[0.2, 0.5, 0.1]} />{low("#f59e0b")}</mesh>}
          brazoDer={(
            <group position={[0, -0.6, 0.06]} rotation={[0.2, 0, 0]}>
              <mesh position={[0, 0.25, 0]}><torusGeometry args={[0.38, 0.025, 6, 20, Math.PI]} />{suave("#7a4b2d")}</mesh>
            </group>
          )} />
      );
      break;
    case "caballero":
      cuerpo = (
        <Humanoide t={t} ropa="#9ca3af" piernas="#6b7280" manga="#9ca3af" piel="#9ca3af" cinturon="#374151" capa="#1d4ed8"
          cabeza={(
            <>
              <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.44, 0.48, 0.42]} />{metal("#cbd5e1")}</mesh>
              <mesh position={[0, 0.04, 0.215]}><boxGeometry args={[0.32, 0.05, 0.01]} /><meshStandardMaterial color="#111827" /></mesh>
              <mesh position={[0, 0.36, 0]}><coneGeometry args={[0.06, 0.25, 6]} />{suave("#dc2626")}</mesh>
            </>
          )}
          brazoDer={<Espada position={[0, -0.62, 0.08]} rotation={[1.0, 0, 0]} />}
          brazoIzq={(
            <group position={[-0.05, -0.4, 0.14]}>
              <mesh castShadow><cylinderGeometry args={[0.3, 0.3, 0.06, 6]} />{metal("#1d4ed8", 0.5)}</mesh>
              <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.12, 0.12, 0.02, 6]} />{metal("#facc15")}</mesh>
            </group>
          )} />
      );
      break;
    case "mago":
      cuerpo = (
        <group>
          <mesh position={[0, 0.6, 0]} castShadow><coneGeometry args={[0.45, 1.3, 8]} />{low("#5b21b6")}</mesh>
          <Humanoide t={t} ropa="#6d28d9" piernas="#5b21b6" capa="#4c1d95"
            cabeza={(
              <>
                <mesh position={[0, 0.3, 0]} rotation={[-0.15, 0, 0.1]} castShadow><coneGeometry args={[0.32, 0.7, 8]} />{low("#5b21b6")}</mesh>
                <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.42, 0.42, 0.04, 16]} />{low("#4c1d95")}</mesh>
                <mesh position={[0, -0.25, 0.17]} rotation={[0.3, 0, 0]}><coneGeometry args={[0.17, 0.4, 6]} />{low("#f3f4f6")}</mesh>
              </>
            )}
            brazoDer={(
              <group position={[0, -0.6, 0.05]}>
                <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.03, 0.03, 1.7, 6]} />{suave("#6b4a2d")}</mesh>
                <mesh position={[0, 1.08, 0]}><icosahedronGeometry args={[0.11, 0]} />{brillo("#38bdf8", 1.6 + Math.sin(t * 4) * 0.5)}</mesh>
                <Halo color="#38bdf8" tam={0.9 + Math.sin(t * 4) * 0.12} p={[0, 1.08, 0]} />
              </group>
            )} />
        </group>
      );
      break;
    case "rey":
      cuerpo = (
        <Humanoide t={t} ropa="#b91c1c" piernas="#7f1d1d" pelo="#e5e7eb" capa="#991b1b"
          cabeza={(
            <group position={[0, 0.27, 0]}>
              <mesh><cylinderGeometry args={[0.22, 0.22, 0.12, 10, 1, true]} />{metal("#facc15", 0.25)}</mesh>
              {Array.from({ length: 5 }, (_, i) => (
                <mesh key={i} position={[Math.cos(i * 1.256) * 0.21, 0.1, Math.sin(i * 1.256) * 0.21]}><coneGeometry args={[0.04, 0.12, 4]} />{metal("#facc15", 0.25)}</mesh>
              ))}
            </group>
          )}
          brazoDer={(
            <group position={[0, -0.6, 0.05]} rotation={[0.4, 0, 0]}>
              <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.025, 0.025, 0.7, 6]} />{metal("#facc15")}</mesh>
              <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.07, 12, 10]} />{brillo("#ef4444", 0.8)}</mesh>
            </group>
          )} />
      );
      break;
    case "villano": {
      const pulso = 0.6 + 0.4 * Math.sin(t * 3);
      cuerpo = (
        <group scale={1.15}>
          <Halo color="#a21caf" tam={3.2} p={[0, 1.1, -0.3]} opacidad={0.35 * pulso} />
          <Humanoide t={t} ropa="#3b3552" piernas="#2a2540" piel="#4a4560" manga="#3b3552" cinturon="#4c0519" capa="#3b0764" ojos="#ef4444"
            cabeza={(
              <>
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.2, 0.28, 0]} rotation={[0, 0, -s * 0.5]} castShadow><coneGeometry args={[0.06, 0.4, 6]} />{low("#e7e5e4")}</mesh>
                ))}
              </>
            )}
            brazoDer={<Espada position={[0, -0.62, 0.08]} rotation={[1.2, 0, 0]} hoja="#7f1d1d" />} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.36, 1.32, 0]} rotation={[0, 0, -s * 0.6]} castShadow><coneGeometry args={[0.13, 0.35, 5]} />{metal("#27272a", 0.5)}</mesh>
          ))}
        </group>
      );
      break;
    }
    case "aldeano":
      cuerpo = (
        <Humanoide t={t} ropa="#a16207" piernas="#78716c" pelo="#3f2a1a"
          cabeza={<mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.15, 0.4, 0.14, 12]} />{low("#eab308")}</mesh>} />
      );
      break;
    case "robot":
      cuerpo = (
        <group>
          {[-0.14, 0.14].map((x) => <mesh key={x} position={[x, 0.33, 0]} castShadow><boxGeometry args={[0.16, 0.66, 0.2]} />{metal("#6b7280", 0.5)}</mesh>)}
          <group position={[0, Math.sin(t * 2) * 0.015, 0]}>
            <mesh position={[0, 1.0, 0]} castShadow><boxGeometry args={[0.62, 0.62, 0.4]} />{metal("#9ca3af", 0.45)}</mesh>
            <mesh position={[0, 1.0, 0.205]}><circleGeometry args={[0.1, 16]} />{brillo("#22d3ee", 1 + Math.sin(t * 5) * 0.5)}</mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.4, 1.0, 0]} rotation={[0, 0, s * 0.1]} castShadow><boxGeometry args={[0.14, 0.6, 0.16]} />{metal("#6b7280", 0.5)}</mesh>)}
            <mesh position={[0, 1.55, 0]} castShadow><boxGeometry args={[0.44, 0.36, 0.38]} />{metal("#d1d5db", 0.4)}</mesh>
            <mesh position={[0, 1.57, 0.195]}><boxGeometry args={[0.34, 0.09, 0.01]} />{brillo("#22d3ee", 2)}</mesh>
            <mesh position={[0, 1.83, 0]}><cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />{metal("#9ca3af")}</mesh>
            <mesh position={[0, 1.96, 0]}><sphereGeometry args={[0.04, 10, 8]} />{brillo((t % 1) < 0.5 ? "#ef4444" : "#7f1d1d", 2)}</mesh>
          </group>
        </group>
      );
      break;
    case "fantasma":
      cuerpo = (
        <group position={[0, 0.35 + flota, 0]}>
          <mesh position={[0, 0.75, 0]} rotation={[0, t * 0.4, 0]}>
            <coneGeometry args={[0.55, 1.5, 12, 1, true]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#93c5fd" emissiveIntensity={0.5} transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.55, 0]}><sphereGeometry args={[0.35, 16, 12]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#93c5fd" emissiveIntensity={0.5} transparent opacity={0.8} /></mesh>
          {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 1.58, 0.3]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color="#1e1b4b" /></mesh>)}
          <Halo color="#93c5fd" tam={2.6} p={[0, 1.1, 0]} opacidad={0.45} />
        </group>
      );
      break;
    case "monstruo": {
      const s = 1 + Math.sin(t * 2.4) * 0.04;
      cuerpo = (
        <group scale={[s, 2 - s, s]}>
          <mesh position={[0, 0.9, 0]} castShadow><icosahedronGeometry args={[0.95, 1]} />{low("#4c1d95")}</mesh>
          {[-0.32, 0.32].map((x) => (
            <group key={x} position={[x, 1.2, 0.78]}>
              <mesh><sphereGeometry args={[0.2, 14, 10]} />{brillo("#facc15", 1.2)}</mesh>
              <mesh position={[0, 0, 0.16]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color="#111" /></mesh>
            </group>
          ))}
          {[-1, 1].map((k) => <mesh key={k} position={[k * 0.55, 1.75, 0]} rotation={[0, 0, -k * 0.5]} castShadow><coneGeometry args={[0.12, 0.5, 6]} />{low("#e7e5e4")}</mesh>)}
          <mesh position={[0, 0.7, 0.86]} scale={[1, 0.35, 0.3]}><sphereGeometry args={[0.35, 14, 8]} /><meshBasicMaterial color="#1a0b2e" /></mesh>
        </group>
      );
      break;
    }
    case "dragon": {
      const ala = Math.sin(t * 3.2) * 0.55;
      const cuello = Array.from({ length: 6 }, (_, i) => i);
      cuerpo = (
        <group position={[0, 0.3 + Math.sin(t * 3.2) * 0.12, 0]} scale={1.3}>
          <mesh position={[0, 1.0, 0]} scale={[0.75, 0.6, 1.2]} castShadow><sphereGeometry args={[1, 16, 12]} />{low("#b91c1c")}</mesh>
          <mesh position={[0, 0.85, 0.15]} scale={[0.55, 0.45, 0.9]}><sphereGeometry args={[1, 14, 10]} />{low("#f59e0b")}</mesh>
          {cuello.map((i) => (
            <mesh key={i} position={[0, 1.35 + i * 0.17, 0.85 + i * 0.12 - i * i * 0.012]} castShadow>
              <sphereGeometry args={[0.28 - i * 0.015, 12, 10]} />{low("#b91c1c")}
            </mesh>
          ))}
          <group position={[0, 2.45, 1.45]} rotation={[0.25 + Math.sin(t * 1.3) * 0.08, 0, 0]}>
            <mesh castShadow scale={[0.35, 0.3, 0.55]}><dodecahedronGeometry args={[1, 0]} />{low("#b91c1c")}</mesh>
            <mesh position={[0, -0.08, 0.45]} scale={[0.25, 0.16, 0.3]}><boxGeometry args={[1, 1, 1]} />{low("#991b1b")}</mesh>
            {[-1, 1].map((k) => (
              <React.Fragment key={k}>
                <mesh position={[k * 0.2, 0.3, -0.2]} rotation={[-0.6, 0, -k * 0.3]} castShadow><coneGeometry args={[0.06, 0.45, 6]} />{low("#fde68a")}</mesh>
                <mesh position={[k * 0.2, 0.08, 0.25]}><sphereGeometry args={[0.06, 10, 8]} />{brillo("#facc15", 2)}</mesh>
              </React.Fragment>
            ))}
          </group>
          {[-1, 1].map((k) => (
            <group key={k} position={[k * 0.5, 1.4, -0.1]} rotation={[0, 0, k * (0.35 + ala)]}>
              <mesh position={[k * 1.1, 0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1]}>
                <circleGeometry args={[1.2, 3, k > 0 ? -0.6 : Math.PI - 0.6, 1.2]} />
                <meshStandardMaterial color="#7f1d1d" side={THREE.DoubleSide} roughness={0.8} flatShading />
              </mesh>
            </group>
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[Math.sin(t * 2 + i * 0.6) * 0.1 * i, 0.9 - i * 0.08, -1.0 - i * 0.3]} castShadow>
              <sphereGeometry args={[0.22 - i * 0.03, 10, 8]} />{low("#b91c1c")}
            </mesh>
          ))}
        </group>
      );
      break;
    }
  }
  return (
    <group {...props}>
      {cuerpo}
      {nombre !== "fantasma" && nombre !== "dragon" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><circleGeometry args={[0.45, 20]} />
          <meshBasicMaterial color="#000" transparent opacity={0.25} depthWrite={false} /></mesh>
      )}
    </group>
  );
};

/** Objeto clave de la historia: flota, gira y brilla. */
export const ObjetoMagico: React.FC<{ nombre: NombreObjeto; t: number } & G> = ({ nombre, t, ...props }) => {
  const giro = t * 0.8;
  const y = Math.sin(t * 1.7) * 0.08;
  let pieza: React.ReactNode = null;
  let color = "#facc15";
  switch (nombre) {
    case "espada": color = "#93c5fd"; pieza = <Espada position={[0, -0.5, 0]} scale={1.4} brilla />; break;
    case "cristal": color = "#a78bfa"; pieza = <mesh scale={[0.4, 0.7, 0.4]}><octahedronGeometry args={[1, 0]} />
      <meshPhysicalMaterial color="#c4b5fd" emissive="#7c3aed" emissiveIntensity={0.9} roughness={0.05} clearcoat={1} flatShading toneMapped={false} /></mesh>; break;
    case "corona": pieza = (
      <group rotation={[0.3, 0, 0]}>
        <mesh><cylinderGeometry args={[0.42, 0.38, 0.25, 12, 1, true]} /><meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} side={THREE.DoubleSide} /></mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i} position={[Math.cos(i * 1.047) * 0.42, 0.22, Math.sin(i * 1.047) * 0.42]}>
            <mesh><coneGeometry args={[0.07, 0.25, 4]} />{metal("#facc15", 0.2)}</mesh>
            <mesh position={[0, 0.16, 0]}><sphereGeometry args={[0.05, 10, 8]} />{brillo(["#ef4444", "#3b82f6", "#22c55e"][i % 3], 1)}</mesh>
          </group>
        ))}
      </group>
    ); break;
    case "llave": pieza = (
      <group rotation={[0, 0, 0.3]}>
        <mesh position={[0, 0.35, 0]}><torusGeometry args={[0.2, 0.06, 10, 20]} />{metal("#facc15", 0.2)}</mesh>
        <mesh position={[0, -0.15, 0]}><cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />{metal("#facc15", 0.2)}</mesh>
        <mesh position={[0.1, -0.45, 0]}><boxGeometry args={[0.2, 0.08, 0.06]} />{metal("#facc15", 0.2)}</mesh>
        <mesh position={[0.08, -0.3, 0]}><boxGeometry args={[0.15, 0.07, 0.06]} />{metal("#facc15", 0.2)}</mesh>
      </group>
    ); break;
    case "cofre": {
      const abre = Math.min(1, Math.max(0, (t - 0.6) / 1.2));
      pieza = (
        <group position={[0, -0.3, 0]} rotation={[0, -giro + 0.3, 0]}>
          <mesh castShadow><boxGeometry args={[0.9, 0.5, 0.6]} />{low("#92400e")}</mesh>
          <mesh position={[0, 0, 0.305]}><boxGeometry args={[0.92, 0.08, 0.02]} />{metal("#facc15")}</mesh>
          <group position={[0, 0.25, -0.3]} rotation={[-abre * 1.6, 0, 0]}>
            <mesh position={[0, 0.1, 0.3]} castShadow><boxGeometry args={[0.92, 0.2, 0.62]} />{low("#a16207")}</mesh>
          </group>
          {abre > 0.05 && <Halo color="#fde047" tam={1.4 * abre} p={[0, 0.35, 0]} />}
          {abre > 0.05 && <pointLight position={[0, 0.6, 0.2]} intensity={4 * abre} color="#fde047" distance={4} />}
        </group>
      );
      color = "#fde047";
      break;
    }
    case "orbe": color = "#22d3ee"; pieza = (
      <group>
        <mesh><sphereGeometry args={[0.35, 32, 24]} /><meshPhysicalMaterial color="#67e8f9" emissive="#0891b2" emissiveIntensity={0.9} transparent opacity={0.85} roughness={0.05} clearcoat={1} toneMapped={false} /></mesh>
        <mesh rotation={[1.2, giro * 2, 0]}><torusGeometry args={[0.55, 0.02, 8, 48]} />{brillo("#a5f3fc", 1.2)}</mesh>
      </group>
    ); break;
    case "libro": color = "#fde68a"; pieza = (
      <group rotation={[-0.5, 0, 0]}>
        {[-1, 1].map((k) => (
          <group key={k} rotation={[0, 0, -k * 0.25]}>
            <mesh position={[k * 0.3, 0, 0]}><boxGeometry args={[0.6, 0.04, 0.8]} />{low("#7c2d12")}</mesh>
            <mesh position={[k * 0.3, 0.03, 0]}><boxGeometry args={[0.55, 0.03, 0.74]} />{suave("#fef3c7")}</mesh>
          </group>
        ))}
      </group>
    ); break;
    case "mascara": color = "#f472b6"; pieza = (
      <group>
        <mesh scale={[0.45, 0.6, 0.2]}><sphereGeometry args={[1, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#f5f5f4" roughness={0.5} side={THREE.DoubleSide} /></mesh>
        {[-0.16, 0.16].map((x) => <mesh key={x} position={[x, 0.15, 0.17]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color="#111" /></mesh>)}
        {[-1, 1].map((k) => <mesh key={k} position={[k * 0.25, 0.42, 0.05]} rotation={[0, 0, -k * 0.4]}><coneGeometry args={[0.07, 0.3, 6]} />{brillo("#f472b6", 0.8)}</mesh>)}
      </group>
    ); break;
  }
  return (
    <group {...props}>
      <group position={[0, y, 0]} rotation={[0, nombre === "cofre" ? 0 : giro, 0]}>{pieza}</group>
      <Halo color={color} tam={2.2 + Math.sin(t * 3) * 0.15} opacidad={0.45} />
      <pointLight position={[0, 0.3, 0.8]} intensity={3} color={color} distance={5} />
    </group>
  );
};
