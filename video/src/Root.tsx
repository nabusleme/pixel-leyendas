import React from "react";
import { CalculateMetadataFunction, Composition, Still } from "remotion";
import { COLA, FPS } from "./guion";
import { Episodio3D, Short3D } from "./tres/Short3D";
import { DatosMiniatura3D, Miniatura3D } from "./tres/Miniatura3D";
import { ESCENARIOS } from "./tres/escenas";
import { Catalogo } from "./tres/Catalogo";
import { Banner, Logo } from "./tres/Marca";
import ejemplo from "../public/episodios/ejemplo/episodio.json";

// La duración depende del largo de la voz de cada episodio
const duracion: CalculateMetadataFunction<Episodio3D> = ({ props }) => ({
  durationInFrames: Math.ceil((props.finVoz + COLA) * FPS),
});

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
    <Still id="Miniatura3D" component={Miniatura3D} width={1080} height={1920}
      defaultProps={{ texto: "EL REY QUE NUNCA DESPERTÓ", toma: { desde: 0, hasta: 4, escena: "trono", figura: "rey", luz: "noche" },
        serie: "LA LEYENDA DEL REINO DORMIDO", parte: 1, total: 3 } as DatosMiniatura3D} />
    {/* Identidad del canal (marca/) */}
    <Still id="Logo" component={Logo} width={800} height={800} />
    <Still id="Banner" component={Banner} width={2560} height={1440} />
    {/* Hoja de contacto: todos los escenarios en una imagen, para revisarlos de un vistazo */}
    <Still id="Catalogo" component={Catalogo} width={1080 * 2} height={1920 * 2} defaultProps={{ escenarios: [...ESCENARIOS] }} />
  </>
);
