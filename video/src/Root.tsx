import React from "react";
import { CalculateMetadataFunction, Composition, Still } from "remotion";
import { COLA, FPS } from "./guion";
import { Episodio3D, Short3D } from "./tres/Short3D";
import { DatosMiniatura3D, Miniatura3D } from "./tres/Miniatura3D";
import { ESCENARIOS } from "./tres/escenas";
import { Catalogo } from "./tres/Catalogo";
import { Banner, Logo } from "./tres/Marca";
import { DatosVarnholt, duracionVarnholt, Varnholt } from "./siluetas/Varnholt";
import { DatosParte, finParte, Parte1, PortadaVarnholt } from "./siluetas/Parte1";
import { Holgado } from "./siluetas/comun";
import parte1 from "../public/varnholt/parte-1.json";
import { Parte3, Portada3 } from "./siluetas/Parte3";
import parte3 from "../public/varnholt/parte-3.json";
import { Parte2, Portada2 } from "./siluetas/Parte2";
import parte2 from "../public/varnholt/parte-2.json";
import { BannerSiluetas } from "./siluetas/Banner";
import varnholt from "../public/varnholt/alvaro.json";
import ejemplo from "../public/episodios/ejemplo/episodio.json";

// La duración depende del largo de la voz de cada episodio
const duracion: CalculateMetadataFunction<Episodio3D> = ({ props }) => ({
  durationInFrames: Math.ceil((props.finVoz + COLA) * FPS),
});

const conMargen = (P: React.FC<DatosParte>): React.FC<DatosParte> => (props) => <Holgado.Provider value><P {...props} /></Holgado.Provider>;
const CON_MARGEN = { 1: conMargen(Parte1), 2: conMargen(Parte2), 3: conMargen(Parte3) };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Short3D"
      component={Short3D}
      defaultProps={ejemplo as Episodio3D}
      calculateMetadata={duracion}
      durationInFrames={FPS * 30}
      fps={FPS}
      width={1080}
      height={1920}
    />
    {/* Prueba del estilo de siluetas (ver ESTILO.md) */}
    <Composition id="Varnholt" component={Varnholt} defaultProps={varnholt as DatosVarnholt} fps={FPS} width={1080} height={1920} durationInFrames={FPS * 18}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(duracionVarnholt(props.palabras) * FPS) })} />
    <Composition id="VarnholtParte1" component={Parte1} defaultProps={parte1 as DatosParte} fps={FPS} width={1080} height={1920} durationInFrames={FPS * 78}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(finParte(props) * FPS) })} />
    <Composition id="VarnholtParte2" component={Parte2} defaultProps={parte2 as DatosParte} fps={FPS} width={1080} height={1920} durationInFrames={FPS * 78}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(finParte(props) * FPS) })} />
    <Composition id="VarnholtParte3" component={Parte3} defaultProps={parte3 as DatosParte} fps={FPS} width={1080} height={1920} durationInFrames={FPS * 78}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(finParte(props) * FPS) })} />
    {/* Las mismas partes con más margen, para Instagram y TikTok */}
    {([[1, parte1], [2, parte2], [3, parte3]] as const).map(([n, d]) => (
      <Composition key={n} id={`VarnholtParte${n}Margen`} component={CON_MARGEN[n]} defaultProps={d as DatosParte} fps={FPS} width={1080} height={1920} durationInFrames={FPS * 78}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(finParte(props) * FPS) })} />))}
    <Still id="PortadaVarnholt3" component={Portada3} width={1080} height={1920} />
    <Still id="PortadaVarnholt2" component={Portada2} width={1080} height={1920} />
    <Still id="PortadaVarnholt" component={PortadaVarnholt} width={1080} height={1920} defaultProps={{ parte: 1, lineas: ["LA CAMPANA", "QUE COME", "NOMBRES"] }} />
    <Still id="Miniatura3D" component={Miniatura3D} width={1080} height={1920}
      defaultProps={{ texto: "EL REY QUE NUNCA DESPERTÓ", toma: { desde: 0, hasta: 4, escena: "trono", figura: "rey", luz: "noche" },
        serie: "LA LEYENDA DEL REINO DORMIDO", parte: 1, total: 3 } as DatosMiniatura3D} />
    {/* Identidad del canal (marca/) */}
    <Still id="Logo" component={Logo} width={800} height={800} />
    <Still id="BannerSiluetas" component={BannerSiluetas} width={2560} height={1440} />
    <Still id="Banner" component={Banner} width={2560} height={1440} />
    {/* Hoja de contacto: todos los escenarios en una imagen, para revisarlos de un vistazo */}
    <Still id="Catalogo" component={Catalogo} width={1080 * 2} height={1920 * 2} defaultProps={{ escenarios: [...ESCENARIOS] }} />
  </>
);
