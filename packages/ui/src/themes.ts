import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type SkinId =
  | "moonwitness-ink"
  | "empire-of-light"
  | "cartoon-pop"
  | "arcade-neon"
  | "clean-motion"
  | "cozy-rpg"
  | string;

export type SkinDensity = "comfortable" | "compact";
export type ThemeMode = "light" | "dark" | "high-contrast";

export interface ThemeSkinDescriptor {
  readonly id: SkinId;
  readonly label: string;
  readonly description: string;
}

export const DEFAULT_SKIN_ID: SkinId = "moonwitness-ink";

const SKINS: readonly ThemeSkinDescriptor[] = [
  {
    id: "moonwitness-ink",
    label: "MoonWitness Ink",
    description:
      "Neo-Manga Riot obsidian ink with electric yellow, magenta, and cyan brushwork.",
  },
  {
    id: "empire-of-light",
    label: "Empire of Light",
    description:
      "Full-intensity Nine Worlds street-zine ink with dual neon splatter shadows.",
  },
  {
    id: "cartoon-pop",
    label: "Cartoon Pop",
    description: "Bold cel-shaded borders with punchy rounded sticker geometry.",
  },
  {
    id: "arcade-neon",
    label: "Arcade Neon",
    description:
      "High-energy cyber-arcade magenta and electric cyan HUD accents.",
  },
  {
    id: "clean-motion",
    label: "Clean Motion",
    description: "Crisp architectural hairlines with restrained drop shadows.",
  },
  {
    id: "cozy-rpg",
    label: "Cozy RPG",
    description: "Warm parchment tones with lantern gold and forest teal accents.",
  },
];

export const themeRegistry = {
  list(): readonly ThemeSkinDescriptor[] {
    return SKINS;
  },
  get(id: SkinId): ThemeSkinDescriptor | undefined {
    return SKINS.find((entry) => entry.id === id);
  },
};

export interface ThemeContextValue {
  mode: ThemeMode;
  skin: SkinId;
  density: SkinDensity;
  setMode: (mode: ThemeMode) => void;
  setSkin: (skin: SkinId) => void;
  setDensity: (density: SkinDensity) => void;
  toggleDark: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "light",
  skin: DEFAULT_SKIN_ID,
  density: "comfortable",
  setMode: () => undefined,
  setSkin: () => undefined,
  setDensity: () => undefined,
  toggleDark: () => undefined,
});

function applyThemeToDocument(
  mode: ThemeMode,
  skin: SkinId,
  density: SkinDensity,
) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.dataset.skin = skin;
  root.dataset.density = density;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("high-contrast", mode === "high-contrast");
}

export function ThemeProvider({
  defaultMode = "light",
  defaultSkin = DEFAULT_SKIN_ID,
  defaultDensity = "comfortable",
  children,
}: {
  defaultMode?: ThemeMode;
  defaultSkin?: SkinId;
  defaultDensity?: SkinDensity;
  children: ReactNode;
}) {
  const [mode, setMode] = useState<ThemeMode>(defaultMode);
  const [skin, setSkin] = useState<SkinId>(defaultSkin);
  const [density, setDensity] = useState<SkinDensity>(defaultDensity);

  useEffect(() => {
    applyThemeToDocument(mode, skin, density);
  }, [mode, skin, density]);

  const toggleDark = useCallback(() => {
    setMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return createElement(
    ThemeContext.Provider,
    {
      value: {
        mode,
        skin,
        density,
        setMode,
        setSkin,
        setDensity,
        toggleDark,
      },
    },
    children,
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
