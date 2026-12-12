import { loadFont } from "@remotion/google-fonts/ArchivoBlack";

// Archivo Black (Google Fonts): igual en Windows y en Linux (GitHub Actions), donde no hay Arial Black.
const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });

export const FUENTE = `${fontFamily}, 'Arial Black', sans-serif`;
