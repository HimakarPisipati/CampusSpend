import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { updateFavicon } from "../utils/favicon";

export type AccentId = "coral" | "royal" | "electric" | "cyan" | "emerald" | "vibrant";

export interface AccentTheme {
  id: AccentId;
  name: string;
  primary: string;       // HEX
  hover: string;         // HEX
  glow: string;          // rgba or css color
  rgb: string;           // "r, g, b"
  gradientFrom: string;  // for gradients
  gradientTo: string;    // for gradients
  gradient: string;      // linear gradient CSS string
}

export const ACCENT_PALETTES: Record<AccentId, AccentTheme> = {
  coral: {
    id: "coral",
    name: "Coral",
    primary: "#FF5A5F",
    hover: "#E0484D",
    glow: "rgba(255, 90, 95, 0.25)",
    rgb: "255, 90, 95",
    gradientFrom: "#FF5A5F",
    gradientTo: "#FF7E40",
    gradient: "linear-gradient(135deg, #FF5A5F, #FF7E40)",
  },
  royal: {
    id: "royal",
    name: "Royal",
    primary: "#7C3AED",
    hover: "#6D28D9",
    glow: "rgba(124, 58, 237, 0.25)",
    rgb: "124, 58, 237",
    gradientFrom: "#7C3AED",
    gradientTo: "#4F46E5",
    gradient: "linear-gradient(135deg, #7C3AED, #4F46E5)",
  },
  electric: {
    id: "electric",
    name: "Electric",
    primary: "#4F46E5",
    hover: "#4338CA",
    glow: "rgba(79, 70, 229, 0.25)",
    rgb: "79, 70, 229",
    gradientFrom: "#4F46E5",
    gradientTo: "#2563EB",
    gradient: "linear-gradient(135deg, #4F46E5, #2563EB)",
  },
  cyan: {
    id: "cyan",
    name: "Cyan",
    primary: "#06B6D4",
    hover: "#0891B2",
    glow: "rgba(6, 182, 212, 0.25)",
    rgb: "6, 182, 212",
    gradientFrom: "#06B6D4",
    gradientTo: "#3B82F6",
    gradient: "linear-gradient(135deg, #06B6D4, #3B82F6)",
  },
  emerald: {
    id: "emerald",
    name: "Emerald",
    primary: "#10B981",
    hover: "#059669",
    glow: "rgba(16, 185, 129, 0.25)",
    rgb: "16, 185, 129",
    gradientFrom: "#10B981",
    gradientTo: "#06B6D4",
    gradient: "linear-gradient(135deg, #10B981, #06B6D4)",
  },
  vibrant: {
    id: "vibrant",
    name: "Vibrant",
    primary: "#EC4899",
    hover: "#DB2777",
    glow: "rgba(236, 72, 153, 0.25)",
    rgb: "236, 72, 153",
    gradientFrom: "#EC4899",
    gradientTo: "#8B5CF6",
    gradient: "linear-gradient(135deg, #EC4899, #8B5CF6)",
  },
};

const STORAGE_KEY = "campusspend_accent_color";

interface AccentContextType {
  accent: AccentId;
  setAccent: (accent: AccentId) => void;
  currentTheme: AccentTheme;
  palettes: AccentTheme[];
}

const AccentContext = createContext<AccentContextType | undefined>(undefined);

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [accent, setAccentState] = useState<AccentId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as AccentId;
      if (saved && ACCENT_PALETTES[saved]) {
        return saved;
      }
    } catch {
      // Fallback
    }
    return "coral";
  });

  const setAccent = (newAccent: AccentId) => {
    if (ACCENT_PALETTES[newAccent]) {
      setAccentState(newAccent);
      try {
        localStorage.setItem(STORAGE_KEY, newAccent);
      } catch (e) {
        console.error("Failed to save accent to localStorage:", e);
      }
    }
  };

  const currentTheme = useMemo(() => ACCENT_PALETTES[accent] || ACCENT_PALETTES.coral, [accent]);
  const palettes = useMemo(() => Object.values(ACCENT_PALETTES), []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent-primary", currentTheme.primary);
    root.style.setProperty("--accent-hover", currentTheme.hover);
    root.style.setProperty("--accent-glow", currentTheme.glow);
    root.style.setProperty("--accent-rgb", currentTheme.rgb);
    root.style.setProperty("--accent-from", currentTheme.gradientFrom);
    root.style.setProperty("--accent-to", currentTheme.gradientTo);
    root.style.setProperty("--accent-gradient", currentTheme.gradient);
    root.setAttribute("data-accent", accent);

    // Dynamic browser tab favicon matching selected accent
    updateFavicon(currentTheme.primary, currentTheme.gradientTo);
  }, [currentTheme, accent]);

  return (
    <AccentContext.Provider value={{ accent, setAccent, currentTheme, palettes }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  const context = useContext(AccentContext);
  if (!context) {
    throw new Error("useAccent must be used within an AccentProvider");
  }
  return context;
}
