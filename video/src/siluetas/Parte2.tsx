/** "La campana de Varnholt", parte 2: la boca. */
import React from "react";
import { EscenaCierre } from "./escenasVarnholt";
import { EscenaAjeno, EscenaArriba, EscenaCadenas, EscenaHuida, EscenaLabios, EscenaMadre, EscenaNombre, EscenaPrecio, EscenaPrimera, EscenaRecuerdos, EscenaRugido } from "./escenasVarnholt2";
import { Marco, tiempos } from "./Marco";
import { DatosParte, finParte, PortadaVarnholt } from "./Parte1";
import { fontFamily } from "./Varnholt";

const CLAVES = ["nombre", "olvidara", "rugió", "Ysra", "recuerdos", "Teo", "borraba", "campana", "recuerda", "llave", "boca", "apagado", "madre", "quién"];

export const Parte2: React.FC<DatosParte> = (datos) => {
  const { ini, abs, c } = tiempos(datos.escenas), borran = [["borraba", 0], ["para", 0], ["siempre", 0.15]] as const;
  return (
    <Marco datos={datos} fin={finParte(datos)} parte={2} claves={CLAVES} silencio={[abs("labios", "labios") - 0.3, ini("cierre")]}
      destellos={[0, abs("rugido", "rugió"), abs("cadenas", "llave"), abs("madre", "madre")]}
      efectos={[
        { archivo: "golpe", en: 0, v: 0.7 }, { archivo: "campana", en: abs("rugido", "rugió"), v: 0.62 }, { archivo: "golpe", en: abs("rugido", "rugió"), v: 0.6 },
        { archivo: "apaga", en: abs("diente", "olvidara"), v: 0.35 }, ...borran.map(([p, d]) => ({ archivo: "apaga", en: abs("precio", p) + d, v: 0.35 })),
        { archivo: "raspa", en: abs("ajeno", "encadenaba") + 0.3, v: 0.3 }, { archivo: "raspa", en: abs("ajeno", "encadenaba") + 0.8, v: 0.3 }, { archivo: "golpe", en: abs("ajeno", "encadenaba") + 1.4, v: 0.45 },
        { archivo: "apaga", en: abs("primera", "nadie"), v: 0.4 }, { archivo: "raspa", en: abs("cadenas", "llave"), v: 0.45 }, { archivo: "golpe", en: abs("huida", "boca") - 0.4, v: 0.75 },
        { archivo: "golpe", en: abs("madre", "madre"), v: 0.7 }, { archivo: "apaga", en: abs("madre", "Teo"), v: 0.4 },
      ]}
      dibujos={{
        diente: (l) => <EscenaNombre t={l} olvidara={c("diente", "olvidara")} />,
        rugido: (l) => <EscenaRugido t={l} rugio={c("rugido", "rugió")} peor={c("rugido", "algo")} recuerdos={c("rugido", "recuerdos")} />,
        recuerdos: (l) => <EscenaRecuerdos t={l} farol={c("recuerdos", "Su", 1) - 0.2} teo={c("recuerdos", "La") - 0.2} />,
        precio: (l) => <EscenaPrecio t={l} borran={borran.map(([p, d]) => c("precio", p) + d)} />,
        ajeno: (l) => <EscenaAjeno t={l} mujer={c("ajeno", "mujer")} encadena={c("ajeno", "encadenaba")} />,
        primera: (l) => <EscenaPrimera t={l} nombre={c("primera", "nombre")} nadie={c("primera", "nadie")} />,
        cadenas: (l) => <EscenaCadenas t={l} rotas={c("cadenas", "rotas")} llave={c("cadenas", "llave")} />,
        huida: (l) => <EscenaHuida t={l} boca={c("huida", "boca")} dura={ini("arriba") - ini("huida")} />,
        arriba: (l) => <EscenaArriba t={l} mujer={c("arriba", "mujer")} llave={c("arriba", "llave")} />,
        madre: (l) => <EscenaMadre t={l} madre={c("madre", "madre")} olvidar={c("madre", "Teo")} />,
        labios: (l) => <EscenaLabios t={l} habla={c("labios", "y", 1)} fin={c("labios", "eres") + 0.45} />,
        cierre: (l) => <EscenaCierre t={l} sigueme={c("cierre", "Sígueme")} siguiente={3} fuente={fontFamily} />,
      }} />
  );
};

export const Portada2: React.FC = () => <PortadaVarnholt parte={2} lineas={["SU NOMBRE", "YA ESTABA", "ESCRITO"]} fondo={<EscenaRugido t={9} rugio={1} peor={6.6} recuerdos={7.6} />} />;
