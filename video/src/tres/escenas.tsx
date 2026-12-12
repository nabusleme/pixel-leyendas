/**
 * Catálogo de escenarios 3D de Pixel Leyendas. Cada toma del video elige un escenario y lo llena
 * con personajes genéricos (figuras.tsx), un objeto clave, la luz y un efecto.
 * Todo es original y hecho por código: nada de imágenes, modelos ni música de los juegos.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import {
  azar, Camara, Cielo, entre, FondoEspacio, low, Planeta, Sol, suave, suaveS, type NombrePlaneta,
} from "./comun";
import { Figura, Halo, ObjetoMagico, type NombreFigura, type NombreObjeto } from "./figuras";

export const ESCENARIOS = [
  "reino", "aldea", "bosque", "mazmorra", "ruinas", "volcan", "desierto", "nieve", "mar", "espacio",
  "ciudad", "templo", "abismo", "trono",
] as const;
export type Escenario = (typeof ESCENARIOS)[number];
export type Luz = "dia" | "atardecer" | "noche";
export type Efecto = "destello" | "temblor" | "lluvia" | "nieve" | "brasas" | "magia";

export type Toma3D = {
  desde: number; // segundos (del video completo)
  hasta: number;
  escena: Escenario;
  figura?: NombreFigura; // protagonista de la toma
  figura2?: NombreFigura; // segundo personaje, enfrentado al primero
  objeto?: NombreObjeto; // objeto clave flotando al centro
  luz?: Luz;
  efecto?: Efecto;
  texto?: string; // rótulo de arriba (se dibuja en la capa 2D)
  texto2?: string;
  contador?: { hasta: number; sufijo: string };
};

export type PropsEscena = { t: number; dur: number; toma: Toma3D };
type V3 = [number, number, number];

// ---------------------------------------------------------------- luz y ambiente

const CIELOS: Record<Luz, { cielo: [number, string][]; sol: string; fuerza: number; hemi: string; niebla: string }> = {
  dia: { cielo: [[0, "#3b82f6"], [0.4, "#93c5fd"], [0.5, "#e0f2fe"], [1, "#e0f2fe"]], sol: "#fff4dc", fuerza: 2.6, hemi: "#ffffff", niebla: "#d6e7f5" },
  atardecer: { cielo: [[0, "#312e81"], [0.3, "#c2410c"], [0.47, "#fdba74"], [0.5, "#fde68a"], [1, "#fde68a"]], sol: "#ffb36b", fuerza: 2.3, hemi: "#ffd6a8", niebla: "#e8a774" },
  noche: { cielo: [[0, "#020617"], [0.4, "#1e1b4b"], [0.5, "#312e81"], [1, "#312e81"]], sol: "#a5b4fc", fuerza: 1.1, hemi: "#6366f1", niebla: "#1e1b4b" },
};

const Exterior: React.FC<{ luz: Luz; suelo: string; niebla?: [number, number]; sinSuelo?: boolean }> = ({ luz, suelo, niebla = [20, 60], sinSuelo }) => {
  const c = CIELOS[luz];
  return (
    <>
      <Cielo paradas={c.cielo} />
      <fog attach="fog" args={[c.niebla, niebla[0], niebla[1]]} />
      <hemisphereLight args={[c.hemi, suelo, luz === "noche" ? 0.55 : 0.9]} />
      <directionalLight position={[6, 9, 7]} intensity={c.fuerza} color={c.sol} castShadow shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004} shadow-normalBias={0.03}
        shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
      {!sinSuelo && <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[60, 48]} />{suave(suelo, 1)}</mesh>}
      {luz === "noche" && <Estrellitas />}
    </>
  );
};

const Interior: React.FC<{ fondo: string; luz?: number }> = ({ fondo, luz = 0.35 }) => (
  <>
    <color attach="background" args={[fondo]} />
    <fog attach="fog" args={[fondo, 10, 30]} />
    <hemisphereLight args={["#c7d2fe", "#1c1917", luz]} />
    <directionalLight position={[3, 8, 6]} intensity={0.9} color="#e0e7ff" castShadow shadow-mapSize={[1024, 1024]}
      shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
  </>
);

const Estrellitas: React.FC = () => {
  const pos = useMemo(() => {
    const r = azar(5), a = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const th = r() * Math.PI * 2, ph = r() * 1.2, d = 55;
      a.set([d * Math.sin(ph) * Math.cos(th), d * Math.cos(ph), d * Math.sin(ph) * Math.sin(th)], i * 3);
    }
    return a;
  }, []);
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial size={0.25} color="#e0e7ff" fog={false} />
    </points>
  );
};

/** Partículas que caen o suben (lluvia, nieve, brasas, chispas mágicas, luciérnagas). */
const Particulas: React.FC<{ t: number; tipo: "lluvia" | "nieve" | "brasas" | "magia" | "luciernagas"; n?: number }> = ({ t, tipo, n = 120 }) => {
  const r = useMemo(() => {
    const g = azar(tipo.length * 13);
    return Array.from({ length: n }, () => [g() * 16 - 8, g() * 9, g() * 12 - 9, g()]);
  }, [n, tipo]);
  const conf = {
    lluvia: { vel: -9, color: "#bfdbfe", tam: [0.015, 0.4, 0.015] as V3, brilla: false },
    nieve: { vel: -0.8, color: "#ffffff", tam: [0.05, 0.05, 0.05] as V3, brilla: false },
    brasas: { vel: 1.2, color: "#fb923c", tam: [0.04, 0.04, 0.04] as V3, brilla: true },
    magia: { vel: 0.7, color: "#c4b5fd", tam: [0.05, 0.05, 0.05] as V3, brilla: true },
    luciernagas: { vel: 0.15, color: "#fef08a", tam: [0.045, 0.045, 0.045] as V3, brilla: true },
  }[tipo];
  return (
    <>
      {r.map(([x, y0, z, v], i) => {
        const alto = 9;
        let y = (y0 + t * conf.vel * (0.6 + v * 0.8)) % alto;
        if (y < 0) y += alto;
        const dx = tipo === "nieve" || tipo === "luciernagas" || tipo === "magia" ? Math.sin(t * (0.8 + v) + i) * 0.35 : 0;
        return (
          <mesh key={i} position={[x + dx, y, z]} scale={conf.tam}>
            <sphereGeometry args={[1, 5, 4]} />
            {conf.brilla
              ? <meshBasicMaterial color={conf.color} toneMapped={false} transparent opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />
              : <meshBasicMaterial color={conf.color} transparent opacity={0.75} />}
          </mesh>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- piezas de decorado

const Pino: React.FC<{ p: V3; s?: number; color?: string; nieve?: boolean }> = ({ p, s = 1, color = "#2f6b3a", nieve }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.1, 0.13, 0.6, 6]} />{low("#5b3a22")}</mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, 0.9 + i * 0.55, 0]} castShadow><coneGeometry args={[0.85 - i * 0.22, 1.0, 7]} />{low(nieve && i === 2 ? "#f1f5f9" : color)}</mesh>
    ))}
  </group>
);

const Roca: React.FC<{ p: V3; s?: number | V3; c?: string; r?: number }> = ({ p, s = 1, c = "#78716c", r = 0 }) => (
  <mesh position={p} scale={s} rotation={[r, r * 2, r * 0.5]} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]} />{low(c)}</mesh>
);

const Antorcha: React.FC<{ p: V3; t: number; luz?: boolean }> = ({ p, t, luz = true }) => (
  <group position={p}>
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.05, 0.035, 0.5, 6]} />{low("#5b3a22")}</mesh>
    <mesh position={[0, 0.33, 0]} scale={[0.12, 0.2 + Math.sin(t * 13 + p[0]) * 0.03, 0.12]}><sphereGeometry args={[1, 8, 6]} />
      <meshBasicMaterial color="#fb923c" toneMapped={false} /></mesh>
    <Halo color="#fb923c" tam={1.3} p={[0, 0.35, 0]} opacidad={0.6} />
    {luz && <pointLight position={[0, 0.5, 0.3]} intensity={5 + Math.sin(t * 11 + p[0]) * 1.2} color="#fb923c" distance={7} />}
  </group>
);

const Torre: React.FC<{ p: V3; h: number; r?: number; techo?: string; muro?: string }> = ({ p, h, r = 0.7, techo = "#1d4ed8", muro = "#b8b2a6" }) => (
  <group position={p}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 1.05, h, 14]} />{low(muro)}</mesh>
    <mesh position={[0, h + 0.75, 0]} castShadow><coneGeometry args={[r * 1.15, 1.5, 14]} />{low(techo)}</mesh>
    <mesh position={[0, h * 0.65, r * 0.98]}><boxGeometry args={[0.18, 0.36, 0.05]} /><meshBasicMaterial color="#fde68a" /></mesh>
  </group>
);

const Castillo: React.FC<{ p: V3; s?: number; muro?: string; techo?: string }> = ({ p, s = 1, muro = "#c2bcb0", techo = "#1d4ed8" }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 1.3, 1.9]} castShadow receiveShadow><boxGeometry args={[4.4, 2.6, 0.5]} />{low(muro)}</mesh>
    <mesh position={[0, 1.3, -1.9]} castShadow><boxGeometry args={[4.4, 2.6, 0.5]} />{low(muro)}</mesh>
    <mesh position={[-2.1, 1.3, 0]} castShadow><boxGeometry args={[0.5, 2.6, 3.8]} />{low(muro)}</mesh>
    <mesh position={[2.1, 1.3, 0]} castShadow><boxGeometry args={[0.5, 2.6, 3.8]} />{low(muro)}</mesh>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[-2 + i * 0.5, 2.75, 1.9]} castShadow><boxGeometry args={[0.25, 0.3, 0.52]} />{low(muro)}</mesh>
    ))}
    <mesh position={[0, 0.7, 2.16]}><boxGeometry args={[1, 1.4, 0.05]} />{low("#3b2a20")}</mesh>
    <Torre p={[-2.2, 0, 2]} h={3.6} techo={techo} muro={muro} />
    <Torre p={[2.2, 0, 2]} h={3.6} techo={techo} muro={muro} />
    <Torre p={[-2.2, 0, -2]} h={3.6} techo={techo} muro={muro} />
    <Torre p={[2.2, 0, -2]} h={3.6} techo={techo} muro={muro} />
    <Torre p={[0, 0, -0.5]} h={5.4} r={0.95} techo={techo} muro={muro} />
  </group>
);

const Casa: React.FC<{ p: V3; r?: number; techo?: string; t: number; humo?: boolean }> = ({ p, r = 0, techo = "#b45309", t, humo }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh position={[0, 0.6, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 1.2, 1.3]} />{low("#e7dcc6")}</mesh>
    <mesh position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 0.8, 1]} castShadow><coneGeometry args={[1.35, 1, 4]} />{low(techo)}</mesh>
    <mesh position={[0, 0.4, 0.66]}><boxGeometry args={[0.36, 0.8, 0.04]} />{low("#5b3a22")}</mesh>
    <mesh position={[0.48, 0.75, 0.66]}><boxGeometry args={[0.3, 0.3, 0.04]} /><meshBasicMaterial color="#fde68a" /></mesh>
    <mesh position={[0.45, 1.8, 0]} castShadow><boxGeometry args={[0.22, 0.6, 0.22]} />{low("#7c6f64")}</mesh>
    {humo && [0, 1, 2].map((i) => {
      const k = ((t * 0.5 + i / 3) % 1);
      return <mesh key={i} position={[0.45 + k * 0.3, 2.2 + k * 1.5, 0]} scale={0.15 + k * 0.25}><sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#d6d3d1" transparent opacity={0.6 * (1 - k)} /></mesh>;
    })}
  </group>
);

const Columna: React.FC<{ p: V3; h?: number; rota?: boolean; c?: string }> = ({ p, h = 3, rota, c = "#d6cfc2" }) => (
  <group position={p}>
    <mesh position={[0, 0.1, 0]} castShadow receiveShadow><boxGeometry args={[0.7, 0.2, 0.7]} />{low(c)}</mesh>
    <mesh position={[0, h / 2, 0]} rotation={[0, 0, rota ? 0.08 : 0]} castShadow><cylinderGeometry args={[0.25, 0.28, h, 10]} />{low(c)}</mesh>
    {!rota && <mesh position={[0, h + 0.1, 0]} castShadow><boxGeometry args={[0.7, 0.2, 0.7]} />{low(c)}</mesh>}
  </group>
);

const Agua: React.FC<{ t: number; color?: string; y?: number }> = ({ t, color = "#1d6fb8", y = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y + Math.sin(t) * 0.03, 0]} receiveShadow>
    <circleGeometry args={[60, 48]} />
    <meshPhysicalMaterial color={color} roughness={0.15} clearcoat={1} metalness={0.1} />
  </mesh>
);

// ---------------------------------------------------------------- escenarios

const DECORADO: Record<Escenario, React.FC<{ t: number; luz: Luz }>> = {
  reino: ({ luz }) => (
    <>
      <Exterior luz={luz} suelo="#5f9a45" />
      <mesh position={[1.5, 0.4, -13]} scale={[10, 1.6, 7]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />{suave("#5f9a45", 1)}</mesh>
      <Castillo p={[1.5, 1.9, -13]} s={1.1} />
      {[[-6, -6], [-8, -10], [7, -6], [9, -9], [-4, -9], [5, -11]].map(([x, z], i) => <Pino key={i} p={[x, 0, z]} s={1.1 + (i % 3) * 0.3} />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.015, -4]}><planeGeometry args={[1.6, 16]} />{suave("#c8b48a", 1)}</mesh>
    </>
  ),
  aldea: ({ t, luz }) => (
    <>
      <Exterior luz={luz} suelo="#7cb35a" />
      <Casa p={[-3.2, 0, -4]} r={0.4} t={t} humo />
      <Casa p={[3.4, 0, -5]} r={-0.4} techo="#9a3412" t={t} />
      <Casa p={[-0.5, 0, -9]} r={0.1} techo="#a16207" t={t} humo />
      <Casa p={[5.5, 0, -11]} r={-0.2} t={t} />
      {[[-6, -8], [7, -7], [-8, -13], [2, -14]].map(([x, z], i) => <Pino key={i} p={[x, 0, z]} s={1.2} color="#3f8f3a" />)}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-5 + i * 0.6, 0.35, -1.5]} castShadow><boxGeometry args={[0.08, 0.7, 0.08]} />{low("#8b5a2b")}</mesh>
      ))}
      <mesh position={[-2.9, 0.5, -1.5]}><boxGeometry args={[4.4, 0.06, 0.05]} />{low("#8b5a2b")}</mesh>
    </>
  ),
  bosque: ({ t, luz }) => {
    const r = azar(9);
    const arboles = Array.from({ length: 26 }, () => [(r() - 0.5) * 22, -2 - r() * 16, 1 + r() * 1.2]);
    return (
      <>
        <Exterior luz={luz === "dia" ? "atardecer" : luz} suelo="#1f3d2b" niebla={[6, 26]} />
        {arboles.map(([x, z, s], i) => (Math.abs(x) < 2.2 && z > -5 ? null : <Pino key={i} p={[x, 0, z]} s={s * 1.4} color={i % 2 ? "#14532d" : "#166534"} />))}
        {[[-1.8, -1.2], [2.0, -0.8], [-3, -3], [3.2, -3.5], [0.8, -4]].map(([x, z], i) => (
          <group key={i} position={[x, 0, z]} scale={0.6 + (i % 2) * 0.4}>
            <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.07, 0.09, 0.4, 8]} />{suave("#f5f5f4")}</mesh>
            <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.25, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.2} toneMapped={false} /></mesh>
          </group>
        ))}
        <pointLight position={[0, 1.5, -2]} intensity={6} color="#22d3ee" distance={9} />
        <Particulas t={t} tipo="luciernagas" n={50} />
      </>
    );
  },
  mazmorra: ({ t }) => (
    <>
      <Interior fondo="#0c0a09" luz={0.55} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 40]} />{low("#44403c")}</mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 3.5, 2.5, -8]} receiveShadow><boxGeometry args={[0.6, 5, 36]} />{low("#57534e")}</mesh>
          {[-1, -6, -11].map((z) => <Antorcha key={z} p={[s * 3.1, 2, z]} t={t} luz={z > -7} />)}
        </group>
      ))}
      {[-3, -8, -13].map((z) => (
        <mesh key={z} position={[0, 5, z]} rotation={[0, 0, 0]}><torusGeometry args={[3.4, 0.35, 6, 12, Math.PI]} />{low("#44403c")}</mesh>
      ))}
      <mesh position={[0, 2.5, -20]}><boxGeometry args={[7, 5, 0.5]} />{low("#292524")}</mesh>
      {[-2.2, 2.2].map((x) => (
        <group key={x} position={[x, 3.5, -4]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[0, -i * 0.18, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2]}><torusGeometry args={[0.07, 0.02, 6, 10]} />
              <meshStandardMaterial color="#71717a" metalness={0.8} roughness={0.4} /></mesh>
          ))}
        </group>
      ))}
    </>
  ),
  ruinas: ({ t, luz }) => (
    <>
      <Exterior luz={luz === "dia" ? "atardecer" : luz} suelo="#8a8f6a" niebla={[10, 40]} />
      {[[-3, -4, 3.2, false], [3, -4, 1.4, true], [-3.5, -9, 2.2, true], [3.5, -9, 3.2, false], [0, -14, 3.5, false]].map(([x, z, h, rota], i) => (
        <Columna key={i} p={[x as number, 0, z as number]} h={h as number} rota={rota as boolean} c="#cfc6b4" />
      ))}
      <Roca p={[1.8, 0.3, -2.5]} s={[0.6, 0.35, 0.5]} c="#bdb4a2" />
      <Roca p={[-2, 0.25, -6.5]} s={[0.8, 0.3, 0.5]} c="#bdb4a2" r={0.4} />
      {/* cabeza de estatua gigante medio enterrada */}
      <group position={[5.5, 0, -12]} rotation={[0.1, -0.6, 0.15]}>
        <mesh position={[0, 1.6, 0]} castShadow><boxGeometry args={[2.4, 3.2, 2.2]} />{low("#a8a29e")}</mesh>
        <mesh position={[0, 1.7, 1.15]}><boxGeometry args={[0.5, 1.1, 0.4]} />{low("#a8a29e")}</mesh>
        {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 2.3, 1.11]}><boxGeometry args={[0.5, 0.18, 0.05]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.6 + 0.4 * Math.sin(t * 2)} toneMapped={false} /></mesh>)}
      </group>
      {[[-6, -12], [-8, -6], [8, -5]].map(([x, z], i) => <Pino key={i} p={[x, 0, z]} s={1.3} color="#4d7c0f" />)}
    </>
  ),
  volcan: ({ t }) => (
    <>
      <Cielo paradas={[[0, "#0c0a09"], [0.4, "#450a0a"], [0.5, "#9a3412"], [1, "#9a3412"]]} />
      <fog attach="fog" args={["#431407", 12, 45]} />
      <hemisphereLight args={["#fb923c", "#1c1917", 0.6]} />
      <directionalLight position={[-4, 8, 4]} intensity={1.2} color="#fdba74" castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[60, 48]} />{low("#292524")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.3]} position={[2.5, 0.02, -6]}><planeGeometry args={[2.2, 30]} />
        <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={1.4 + Math.sin(t * 2) * 0.3} toneMapped={false} /></mesh>
      <group position={[-2, 0, -20]}>
        <mesh position={[0, 4.5, 0]} castShadow><cylinderGeometry args={[1.8, 8, 9, 10]} />{low("#1c1917")}</mesh>
        <mesh position={[0, 9.05, 0]}><cylinderGeometry args={[1.7, 1.7, 0.1, 10]} /><meshBasicMaterial color="#fb923c" toneMapped={false} /></mesh>
        <Halo color="#f97316" tam={10} p={[0, 9.5, 0]} opacidad={0.7} />
      </group>
      <pointLight position={[2.5, 1, -3]} intensity={10} color="#f97316" distance={12} />
      {[[-4, -3], [5, -5], [-6, -9], [6.5, -10]].map(([x, z], i) => <Roca key={i} p={[x, 0.6, z]} s={1 + (i % 2) * 0.7} c="#1c1917" r={i} />)}
      <Particulas t={t} tipo="brasas" n={70} />
    </>
  ),
  desierto: ({ luz }) => (
    <>
      <Exterior luz={luz} suelo="#e3b778" niebla={[18, 60]} />
      {[[-8, -14, 6], [6, -18, 8], [14, -12, 5], [-15, -20, 7]].map(([x, z, s], i) => (
        <mesh key={i} position={[x, -s * 0.55, z]} scale={[s * 1.6, s, s]}><sphereGeometry args={[1, 18, 10]} />{suave("#e9c38a", 1)}</mesh>
      ))}
      <group position={[2.5, -0.6, -11]} rotation={[0, 0.5, 0.05]}>
        <mesh position={[0, 2.2, 0]} castShadow><coneGeometry args={[4, 4.5, 4]} />{low("#c9975a")}</mesh>
      </group>
      <Columna p={[-3, 0, -5]} h={2} rota c="#d8b98a" />
      <Columna p={[-1.6, 0, -6]} h={3} c="#d8b98a" />
      <Sol position={[-12, 14, -40]} radio={2.2} halo={16} />
    </>
  ),
  nieve: ({ t, luz }) => (
    <>
      <Exterior luz={luz} suelo="#eef4f9" niebla={[12, 50]} />
      {[[-7, -22, 11], [5, -26, 14], [16, -20, 9], [-17, -18, 8]].map(([x, z, h], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, h / 2, 0]}><coneGeometry args={[h * 0.6, h, 6]} />{low("#94a3b8")}</mesh>
          <mesh position={[0, h * 0.82, 0]}><coneGeometry args={[h * 0.6 * 0.36, h * 0.36, 6]} />{low("#f8fafc")}</mesh>
        </group>
      ))}
      {[[-4, -4], [4, -6], [-6, -9], [6, -10], [-2, -12], [2.5, -14]].map(([x, z], i) => <Pino key={i} p={[x, 0, z]} s={1.2 + (i % 2) * 0.4} nieve color="#1f4d3a" />)}
      <Particulas t={t} tipo="nieve" n={120} />
    </>
  ),
  mar: ({ t, luz }) => (
    <>
      <Exterior luz={luz} suelo="#1d6fb8" sinSuelo niebla={[18, 60]} />
      <Agua t={t} color={luz === "noche" ? "#0c2a4d" : "#1d6fb8"} />
      {[[-9, -18, 3], [10, -22, 4]].map(([x, z, s], i) => (
        <group key={i} position={[x, -0.5, z]}>
          <mesh scale={[s * 1.6, s * 0.7, s]}><sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />{low("#e9c38a")}</mesh>
          <Pino p={[0, s * 0.6, 0]} s={1.4} color="#3f8f3a" />
        </group>
      ))}
      {/* barco de vela que navega */}
      <group position={[2.5 - ((t * 0.4) % 6), 0.1 + Math.sin(t * 1.5) * 0.08, -6]} rotation={[Math.sin(t * 1.3) * 0.04, -1.2, 0]}>
        <mesh position={[0, 0.3, 0]} scale={[1, 0.5, 2.4]} castShadow><sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{low("#7c2d12")}</mesh>
        <mesh position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 2.4, 1]}><circleGeometry args={[1, 12]} />{low("#a16207")}</mesh>
        <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.06, 0.06, 3.4, 6]} />{low("#5b3a22")}</mesh>
        <mesh position={[0, 2.2, 0.05]} castShadow><planeGeometry args={[1.8, 2]} /><meshStandardMaterial color="#f5f5f4" side={THREE.DoubleSide} /></mesh>
      </group>
    </>
  ),
  espacio: ({ t }) => {
    const planetas: NombrePlaneta[] = ["marte", "jupiter", "tierra"];
    return (
      <>
        <FondoEspacio t={t} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-6, 3, 6]} intensity={2.4} color="#fff7ed" />
        <Planeta nombre={planetas[1]} radio={4} giro={t * 0.08} position={[4, -1, -12]} />
        {/* nave */}
        <group position={[-1.5 + Math.sin(t * 0.5) * 0.5, 3.2 + Math.sin(t * 1.2) * 0.15, -4]} rotation={[0.1, 0.9 + Math.sin(t * 0.5) * 0.1, 0.12]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><coneGeometry args={[0.35, 1.8, 8]} /><meshStandardMaterial color="#e5e7eb" metalness={0.6} roughness={0.3} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} position={[k * 0.45, 0, -0.4]} rotation={[0, 0, k * 0.2]}><boxGeometry args={[0.7, 0.05, 0.5]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} /></mesh>)}
          <mesh position={[0, 0, -0.95]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#38bdf8" toneMapped={false} /></mesh>
          <Halo color="#38bdf8" tam={1.4} p={[0, 0, -1.05]} />
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><circleGeometry args={[6, 24]} />{low("#4b5563")}</mesh>
      </>
    );
  },
  ciudad: ({ t }) => {
    const r = azar(44);
    const torres = Array.from({ length: 22 }, () => [(r() - 0.5) * 26, -6 - r() * 18, 3 + r() * 9, r()]);
    return (
      <>
        <Cielo paradas={[[0, "#020617"], [0.4, "#3b0764"], [0.5, "#7e22ce"], [1, "#7e22ce"]]} />
        <fog attach="fog" args={["#2e1065", 10, 42]} />
        <hemisphereLight args={["#a78bfa", "#0f172a", 0.5]} />
        <directionalLight position={[3, 8, 6]} intensity={0.8} color="#c4b5fd" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[60, 48]} />
          <meshStandardMaterial color="#111827" roughness={0.2} metalness={0.6} /></mesh>
        {torres.map(([x, z, h, v], i) => (Math.abs(x) < 3 && z > -9 ? null : (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]}><boxGeometry args={[1.6, h, 1.6]} /><meshStandardMaterial color="#1e1b4b" roughness={0.5} /></mesh>
            {Array.from({ length: Math.floor(h / 1.1) }, (_, k) => (
              <mesh key={k} position={[0, 0.8 + k * 1.1, 0.81]}><planeGeometry args={[1.2, 0.18]} />
                <meshBasicMaterial color={v > 0.5 ? "#22d3ee" : "#f472b6"} toneMapped={false} transparent opacity={(k + i) % 3 ? 0.9 : 0.25} /></mesh>
            ))}
          </group>
        )))}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-12 + ((t * 3 + i * 7) % 24), 4 + i * 1.3, -10 - i * 2]}><boxGeometry args={[0.4, 0.12, 0.2]} />
            <meshBasicMaterial color={i % 2 ? "#fde047" : "#f472b6"} toneMapped={false} /></mesh>
        ))}
        <pointLight position={[0, 3, 0]} intensity={4} color="#f472b6" distance={10} />
        <pointLight position={[-3, 2, -3]} intensity={4} color="#22d3ee" distance={10} />
      </>
    );
  },
  templo: ({ t }) => (
    <>
      <Interior fondo="#0f0a1e" luz={0.3} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[14, 40]} />{low("#3f3a52")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, t * 0.2]} position={[0, 0.02, -3]}><ringGeometry args={[1.6, 1.8, 6]} />
        <meshBasicMaterial color="#fbbf24" toneMapped={false} /></mesh>
      {[-1, 1].flatMap((s) => [-1, -5, -9].map((z) => <Columna key={`${s}${z}`} p={[s * 3.2, 0, z]} h={5} c="#6b6585" />))}
      <mesh position={[0, 0.5, -3]} castShadow><cylinderGeometry args={[0.8, 1, 1, 6]} />{low("#575170")}</mesh>
      <mesh position={[0, 6, -3]}><cylinderGeometry args={[0.7, 0.9, 11, 16, 1, true]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.12 + 0.04 * Math.sin(t * 2)} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <pointLight position={[0, 2.5, -3]} intensity={8} color="#fde68a" distance={10} />
      <Particulas t={t} tipo="magia" n={40} />
    </>
  ),
  abismo: ({ t }) => (
    <>
      <color attach="background" args={["#05010f"]} />
      <fog attach="fog" args={["#140a2e", 10, 40]} />
      <hemisphereLight args={["#a78bfa", "#05010f", 0.5]} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#c4b5fd" castShadow />
      <FondoEspacio t={t} />
      {[[0, -0.6, 0, 3.2], [-6, 1.5, -10, 2.2], [7, 3, -14, 2.8], [-3, 5, -20, 1.6], [5, -2, -8, 1.4]].map(([x, y, z, s], i) => (
        <group key={i} position={[x, y + Math.sin(t * 0.8 + i) * 0.2, z]}>
          <mesh position={[0, 0.3, 0]} scale={[s, 0.25, s]}><cylinderGeometry args={[1, 1, 1, 9]} />{low("#4c1d95")}</mesh>
          <mesh position={[0, -s * 0.5, 0]}><coneGeometry args={[s, s * 1.6, 9]} />{low("#2e1065")}</mesh>
          {i > 0 && <Pino p={[0, 0.42, 0]} s={0.6} color="#7c3aed" />}
        </group>
      ))}
      <Particulas t={t} tipo="magia" n={60} />
    </>
  ),
  trono: ({ t }) => (
    <>
      <Interior fondo="#140b07" luz={0.35} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 30]} />{low("#3f2e22")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -3]}><planeGeometry args={[1.8, 16]} />{low("#991b1b")}</mesh>
      {/* trono */}
      <group position={[0, 0, -8]}>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.15 + i * 0.3, 0.8 - i * 0.4]} receiveShadow castShadow><boxGeometry args={[4 - i * 0.6, 0.3, 1.2]} />{low("#57534e")}</mesh>)}
        <mesh position={[0, 1.6, -0.5]} castShadow><boxGeometry args={[1.4, 0.4, 1]} />{low("#7f1d1d")}</mesh>
        <mesh position={[0, 3.2, -0.95]} castShadow><boxGeometry args={[1.5, 3, 0.25]} />{low("#a16207")}</mesh>
        <mesh position={[0, 4.9, -0.95]}><coneGeometry args={[0.35, 0.6, 4]} /><meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} /></mesh>
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          {[-2, -6].map((z) => <Columna key={z} p={[s * 3.6, 0, z]} h={6} c="#57534e" />)}
          <mesh position={[s * 3.0, 3.6, -4]} rotation={[0, 0, Math.sin(t + s) * 0.03]}><planeGeometry args={[0.9, 3]} />
            <meshStandardMaterial color="#7f1d1d" side={THREE.DoubleSide} /></mesh>
          <Antorcha p={[s * 2.4, 1.6, -6.5]} t={t} />
        </group>
      ))}
    </>
  ),
};

/** Cámara de cada escenario: [posición inicial, posición final, hacia dónde mira]. */
const CAMARA: Partial<Record<Escenario, [V3, V3, V3]>> = {
  reino: [[0.5, 2.4, 9.5], [0, 2.1, 7.6], [0, 2.2, -4]],
  mazmorra: [[0, 1.8, 6.5], [0, 1.7, 4.6], [0, 1.6, -6]],
  templo: [[0.4, 2, 6.8], [0, 1.8, 5], [0, 1.6, -3]],
  trono: [[0, 2.2, 6.5], [0, 2, 4.6], [0, 2, -6]],
  espacio: [[0, 2.4, 7.5], [0.6, 2.2, 6], [0, 2, -4]],
  abismo: [[0, 2.6, 8], [0.5, 2.3, 6.3], [0, 1.6, -4]],
  ciudad: [[0, 2.2, 8], [0, 2, 6.2], [0, 2.6, -6]],
};
const CAMARA_BASE: [V3, V3, V3] = [[0.5, 2.1, 8.8], [0, 1.9, 7], [0, 1.6, -3]];

/** Escena completa de una toma: decorado + personajes/objeto + efectos 3D. */
export const EscenaLeyenda: React.FC<PropsEscena> = ({ t, dur, toma }) => {
  const luz: Luz = toma.luz ?? (toma.escena === "ciudad" ? "noche" : "dia");
  const Decorado = DECORADO[toma.escena] ?? DECORADO.reino;
  const [a, b, mira] = CAMARA[toma.escena] ?? CAMARA_BASE;
  const k = suaveS(entre(t, 0, Math.max(dur, 2.5)));
  const temblor = toma.efecto === "temblor" ? Math.sin(t * 47) * 0.08 * (1 - entre(t, 0, 1.6)) : 0;
  // con dos personajes o personaje + objeto, la cámara se aleja un poco para que quepan en el cuadro vertical
  const atras = toma.figura2 ? 1.7 : toma.objeto && toma.figura ? 1.0 : 0;
  const pos: V3 = [a[0] + (b[0] - a[0]) * k + temblor, a[1] + (b[1] - a[1]) * k + temblor * 0.6 + atras * 0.15, a[2] + (b[2] - a[2]) * k + atras];
  // posiciones: con objeto, el objeto al centro y el personaje a un lado; con dos personajes, enfrentados
  // (el cuadro vertical es angosto: a la altura de los personajes caben ~±1,4 de ancho)
  const uno = toma.figura, dos = toma.figura2;
  const grande = (f?: NombreFigura) => f === "dragon" || f === "monstruo";
  const entra = suaveS(entre(t, 0, 0.6));
  return (
    <>
      <Camara pos={pos} mira={mira} fov={44} t={t} />
      <Decorado t={t} luz={luz} />
      {/* luz suave desde la cámara: que los personajes oscuros (villano) no queden en silueta */}
      <directionalLight position={[0, 3, 12]} intensity={0.7} color="#e0e7ff" />
      {toma.objeto && <ObjetoMagico nombre={toma.objeto} t={t} position={[uno ? 0.55 : 0, 1.9, 1.4]} scale={uno ? 0.85 : 1.1} />}
      {uno && !dos && (
        <Figura nombre={uno} t={t}
          position={toma.objeto ? [-0.75, 0, 1.4] : grande(uno) ? [0, 0, toma.escena === "templo" ? -1.2 : -3.2] : [0, 0, 1.4]}
          rotation={[0, toma.objeto ? 0.5 : grande(uno) ? -0.45 : 0.15, 0]} scale={grande(uno) ? 0.95 : 1.15} />
      )}
      {uno && dos && (
        <>
          <Figura nombre={uno} t={t} position={grande(uno) ? [-1.0, 0, -2.6] : [-0.78 - (1 - entra) * 0.5, 0, 1.6]}
            rotation={[0, 0.85, 0]} scale={grande(uno) ? 0.75 : 1.0} />
          <Figura nombre={dos} t={t + 1.3} position={grande(dos) ? [1.0, 0, -2.6] : [0.78 + (1 - entra) * 0.5, 0, 1.6]}
            rotation={[0, -0.85, 0]} scale={grande(dos) ? 0.75 : 1.0} />
        </>
      )}
      {toma.efecto === "lluvia" && <Particulas t={t} tipo="lluvia" n={160} />}
      {toma.efecto === "nieve" && toma.escena !== "nieve" && <Particulas t={t} tipo="nieve" n={110} />}
      {toma.efecto === "brasas" && toma.escena !== "volcan" && <Particulas t={t} tipo="brasas" n={60} />}
      {toma.efecto === "magia" && <Particulas t={t} tipo="magia" n={70} />}
    </>
  );
};
