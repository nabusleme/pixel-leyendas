/** "La campana de Varnholt", parte 3: el último nombre. */
import React from "react";
import { EscenaCierre } from "./escenasVarnholt";
import { EscenaAbrazo, EscenaCalla, EscenaEntrega, EscenaFaroles, EscenaGancho, EscenaLejos, EscenaPlato, EscenaRegreso, EscenaSalida, EscenaTrato, EscenaValleOscuro } from "./escenasVarnholt3";
import { Marco, tiempos } from "./Marco";
import { DatosParte, finParte, PortadaVarnholt } from "./Parte1";
import { fontFamily } from "./Varnholt";

const CLAVES = ["cuarenta", "desaparecer", "boca", "extraña", "trato", "pueblo", "Cuarenta", "llave", "abrazó", "nombre", "calló", "nombres", "Teo", "plato", "quién", "Nadie", "campana"];

export const Parte3: React.FC<DatosParte> = (datos) => {
  const { ini, abs, c } = tiempos(datos.escenas), nombre = abs("nombre", "nombre"), enc = abs("faroles", "encendido"), mueve = abs("lejos", "empezó");
  return (
    <Marco datos={datos} fin={finParte(datos)} parte={3} claves={CLAVES} silencio={[abs("plato", "mesa") + 0.1, ini("faroles")]}
      destellos={[0, mueve + 0.3]}
      efectos={[
        { archivo: "golpe", en: 0, v: 0.7 }, { archivo: "apaga", en: abs("gancho", "desaparecer"), v: 0.4 }, { archivo: "golpe", en: abs("salida", "salía"), v: 0.7 },
        { archivo: "apaga", en: abs("trato", "pueblo"), v: 0.4 }, ...Array.from({ length: 5 }, (_, i) => ({ archivo: "apaga", en: abs("valle", "faroles") + i * 0.22, v: 0.16 })),
        { archivo: "raspa", en: abs("llave", "llave"), v: 0.4 }, { archivo: "golpe", en: nombre + 0.45, v: 0.7 }, { archivo: "raspa", en: abs("silencio", "calló") - 0.4, v: 0.35 }, { archivo: "golpe", en: abs("silencio", "calló"), v: 0.4 },
        ...Array.from({ length: 6 }, (_, i) => ({ archivo: "apaga", en: enc - 1.1 + i * 0.32, v: 0.13 })), { archivo: "campana", en: mueve + 0.3, v: 0.62 },
      ]}
      dibujos={{
        gancho: (l) => <EscenaGancho t={l} cuarenta={c("gancho", "cuarenta")} desaparecer={c("gancho", "desaparecer")} />,
        salida: (l) => <EscenaSalida t={l} salia={c("salida", "salía")} madre={c("salida", "madre")} />,
        trato: (l) => <EscenaTrato t={l} madre={c("trato", "madre")} cambio={c("trato", "cambio")} pueblo={c("trato", "pueblo")} />,
        valle: (l) => <EscenaValleOscuro t={l} faroles={c("valle", "faroles")} familias={c("valle", "familias")} />,
        llave: (l) => <EscenaAbrazo t={l} llave={c("llave", "llave")} abrazo={c("llave", "abrazó")} camino={c("llave", "caminó")} />,
        nombre: (l) => <EscenaEntrega t={l} unico={c("nombre", "único")} nombre={c("nombre", "nombre")} />,
        silencio: (l) => <EscenaCalla t={l} callo={c("silencio", "calló")} />,
        regreso: (l) => <EscenaRegreso t={l} minero={c("regreso", "minero")} abrazo={c("regreso", "abrazó")} madre={c("regreso", "madre")} teo={c("regreso", "Teo")} />,
        plato: (l) => <EscenaPlato t={l} plato={c("plato", "plato")} quien={c("plato", "quién")} />,
        faroles: (l) => <EscenaFaroles t={l} encendido={c("faroles", "encendido")} nadie={c("faroles", "Nadie")} />,
        lejos: (l) => <EscenaLejos t={l} otra={c("lejos", "otra")} mueve={c("lejos", "empezó")} />,
        cierre: (l) => <EscenaCierre t={l} sigueme={c("cierre", "Sígueme")} siguiente={0} fuente={fontFamily} palabra="NUEVA LEYENDA" tam={114} boton="SÍGUEME · PRONTO" fondo={<g transform="translate(0 430)"><EscenaLejos t={l + 5} otra={0} mueve={1} /></g>} />,
      }} />
  );
};

export const Portada3: React.FC = () => <PortadaVarnholt parte={3} lineas={["TENÍA QUE", "DESAPARECER"]} fondo={<EscenaGancho t={3.45} cuarenta={0.5} desaparecer={3.1} />} />;
