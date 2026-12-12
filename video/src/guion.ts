/**
 * Datos de un episodio. Los genera automatizacion/producir.py y llegan al video como props:
 *   npx remotion render Short3D out.mp4 --props=episodio.json --gl=angle
 * Todos los tiempos van en segundos.
 */
export type Palabra = { texto: string; inicio: number; fin: number };

export type Episodio = {
  audio: string; // ruta dentro de public/
  palabras: Palabra[]; // para subtítulos (con signos ¿? ¡!)
  finVoz: number;
  enfasis: number[]; // segundos de las palabras clave (subtítulo amarillo)
};

export const FPS = 30;
export const COLA = 1.6; // segundos extra después de la voz (deja leer el "CONTINUARÁ")
