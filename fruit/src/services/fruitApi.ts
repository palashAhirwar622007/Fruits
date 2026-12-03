import mangoImg from "../assets/fruitImages/mango.png";
import { alphonsoMango, type FruitData } from "../data/fruits";

export interface ApiFruitImage {
  url: string;
  alt: string;
}

export interface ApiFruitTheme {
  primary: string;
  secondary: string;
  accents: string;
}

export interface ApiFruitSpecs {
  brix: number;
  pH: number;
  peakMonths: string[];
  caloriesPer100g: number;
  vitaminCinMg: number;
  potassiumInMg: number;
  fiberinGram: number;
  others: string[] | null;
}

export interface ApiFruit {
  _id?: string;
  slug: string;
  name: string;
  botanicalName: string;
  family: string;
  origin: string;
  tagline: string;
  tastingNotes?: string[];
  image: ApiFruitImage;
  theme: ApiFruitTheme;
  specs: ApiFruitSpecs;
  culinaryPairings?: string[];
  storageTip?: string | null;
}

export interface ApiDailyFruitResponse {
  success: boolean;
  date?: string;
  dailyIndex?: number;
  totalFruits?: number;
  data: ApiFruit;
}

export interface ApiAllFruitsResponse {
  success: boolean;
  count?: number;
  data: ApiFruit[];
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const BACKEND_FALLBACK_URL = "http://localhost:7000/api";

/**
 * Checks if a string is a non-empty, non-placeholder image URL
 */
const isValidImageUrl = (url?: string): boolean => {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim().toLowerCase();
  if (
    trimmed === "" ||
    trimmed === "placeholder" ||
    trimmed === "none" ||
    trimmed === "null" ||
    trimmed === "undefined"
  ) {
    return false;
  }
  return true;
};

/**
 * Adapts MongoDB backend IFruit document into the typed FruitData structure
 * expected by editorial frontend components.
 */
export const mapApiFruitToFruitData = (api: ApiFruit): FruitData => {
  const imageUrl = isValidImageUrl(api.image?.url) ? api.image.url : mangoImg;

  // Format peak months string
  const harvestWindow =
    api.specs?.peakMonths && api.specs.peakMonths.length > 0
      ? `Peak ${api.specs.peakMonths.join(" — ")}`
      : "Peak May — June";

  return {
    id: api.slug || "alphonso-mango",
    name: api.name || "Alphonso",
    imageUrl,
    botanicalName: api.botanicalName || "Mangifera indica",
    classification: `${api.family || "Anacardiaceae"} / ${api.name || "Alphonso"}`,
    tagline: api.tagline || alphonsoMango.tagline,
    description: api.tagline || alphonsoMango.description,
    palette: {
      primary: api.theme?.primary || alphonsoMango.palette.primary,
      secondary: api.theme?.secondary || alphonsoMango.palette.secondary,
      accent:api.theme?.accents || alphonsoMango.palette.accent,
      surface: alphonsoMango.palette.surface,
      text: api.theme?.accents || alphonsoMango.palette.text,
      textMuted: alphonsoMango.palette.textMuted,
      accentGlow: "rgba(232, 137, 22, 0.28)",
    },
    telemetry: {
      brix: api.specs?.brix ? `${api.specs.brix}° Bx` : alphonsoMango.telemetry.brix,
      origin: api.origin || alphonsoMango.telemetry.origin,
      vitaminC: api.specs?.vitaminCinMg
        ? `${api.specs.vitaminCinMg} mg / 100g`
        : alphonsoMango.telemetry.vitaminC,
      acidity: api.specs?.pH ? `0.24% Citric eq • pH ${api.specs.pH}` : alphonsoMango.telemetry.acidity,
      harvest: harvestWindow,
      elevation: alphonsoMango.telemetry.elevation,
      ph: api.specs?.pH ? String(api.specs.pH) : alphonsoMango.telemetry.ph,
    },
    tastingNotes: api.tastingNotes,
    culinaryPairings: api.culinaryPairings,
    storageTip: api.storageTip,
  };
};

/**
 * Fetches the deterministic Fruit of the Day from the backend API.
 * Gracefully falls back to local alphonsoMango on network failure.
 */
export const fetchDailyFruit = async (): Promise<{ fruit: FruitData; isLive: boolean }> => {
  const tryFetch = async (baseUrl: string): Promise<ApiDailyFruitResponse> => {
    const res = await fetch(`${baseUrl}/fruits/daily`, {
      headers: {
        Accept: "application/json",
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    return res.json();
  };

  try {
    // Attempt standard route first (proxied via Vite /api in dev or relative in prod)
    let json: ApiDailyFruitResponse;
    try {
      json = await tryFetch(API_BASE_URL);
    } catch {
      // Fallback directly to localhost:7000 if proxy or relative path misses
      json = await tryFetch(BACKEND_FALLBACK_URL);
    }

    if (json.success && json.data) {
      return {
        fruit: mapApiFruitToFruitData(json.data),
        isLive: true,
      };
    }

    throw new Error("API returned unsuccessful response");
  } catch (error) {
    console.warn("⚠️ [Fruit API] Could not fetch live fruit from backend, falling back to local archive:", error);
    return {
      fruit: alphonsoMango,
      isLive: false,
    };
  }
};

/**
 * Getting all fruits
 * @returns ALl Fruits
 */

export const fetchAllFruits = async (): Promise<{ fruits: FruitData[]; isLive: boolean }> => {
  const tryFetch = async (baseUrl: string): Promise<ApiAllFruitsResponse> => {
    const res = await fetch(`${baseUrl}/fruits`, {
      headers: {
        Accept: "application/json",
      }
    });
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    return res.json();
  };

  try {
    let json: ApiAllFruitsResponse;
    try {
      json = await tryFetch(API_BASE_URL);
    } catch {
      json = await tryFetch(BACKEND_FALLBACK_URL);
    }

    if (json.success && Array.isArray(json.data)) {
      return {
        fruits: json.data.map(mapApiFruitToFruitData),
        isLive: true
      };
    }
    throw new Error("API returned unsuccessful response for all fruits");

  } catch (error) {
    console.warn("⚠️ [Fruit API] Could not fetch fruits list, falling back to local archive:", error);
    return {
      fruits: [alphonsoMango],
      isLive: false,
    };
  }
}
