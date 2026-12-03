import mangoImg from "../assets/fruitImages/mango.png";

export interface FruitPalette {
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
  text: string;
  textMuted: string;
  accentGlow: string;
}

export interface FruitTelemetry {
  brix: string;
  origin: string;
  vitaminC: string;
  acidity: string;
  harvest: string;
  ph: string;
}

export interface FruitData {
  id: string;
  name: string;
  imageUrl: string;
  botanicalName: string;
  classification: string;
  tagline: string;
  description: string;
  palette: FruitPalette;
  telemetry: FruitTelemetry;
  tastingNotes?: string[];
  culinaryPairings?: string[];
  storageTip?: string | null;
}

export const alphonsoMango: FruitData = {
  id: "alphonso-mango",
  name: "Alphonso",
  imageUrl: mangoImg,
  botanicalName: "Mangifera indica 'Alphonso'",
  classification: "Anacardiaceae / King of Mangoes",
  tagline: "The golden crown of Konkan coastal terroir",
  description:
    "Grown along the microclimatic coastal slopes of Ratnagiri and Sindhudurg, the Alphonso is revered globally for its saffron-tinted, fibreless pulp, buttery mouthfeel, and delicate balance of natural fruit sugars and sun-ripened aromatics.",
  palette: {
    primary: "#E88916", // Saffron Amber / Gold
    secondary: "#2E5A36", // Deep Monsoon Foliage Green
    surface: "#FAF6EE", // Warm Parchment Papyrus
    accent: "140F0A",
    text: "#1C1917", // Warm Smoked Onyx
    textMuted: "#6B635B", // Muted Umber
    accentGlow: "rgba(232, 137, 22, 0.28)",
  },
  telemetry: {
    brix: "19° Bx",
    origin: "Konkan Coast, Ratnagiri",
    vitaminC: "36.4 mg / 100g",
    acidity: "0.24% Citric eq",
    harvest: "Peak May — June",
    ph: "3.9",
  },
};
