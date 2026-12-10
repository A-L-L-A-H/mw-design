"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { SkinDensity, SkinId } from "./types.js";
import { DEFAULT_SKIN_ID, themeRegistry } from "./index.js";

export const DEFAULT_THEME_STORAGE_KEY = "mw-ui-theme";

export type ThemeMode = "light" | "dark" | "high-contrast";

export interface ThemeState {
  mode: ThemeMode;
  skin: SkinId;
  density: SkinDensity;
}

export interface ThemeContextValue extends ThemeState {
  setMode: (mode: ThemeMode) => void;
  setSkin: (skin: SkinId) => void;
  setDensity: (density: SkinDensity) => void;
  toggleDark: () => void;
}

export interface ThemeProviderProps {
  children: ReactNode;
  defaultMode?: ThemeMode;
  defaultSkin?: SkinId;
  defaultDensity?: SkinDensity;
  storageKey?: string | null;
  /** Throw on an unknown defaultSkin instead of falling back to DEFAULT_SKIN_ID. */
  strictSkin?: boolean;
  targetElement?: HTMLElement | null;
}

const DEFAULT_THEME_STATE: ThemeState = {
  mode: "dark",
  skin: "moonwitness-ink",
  density: "comfortable",
};

const VALID_MODES = new Set<ThemeMode>(["light", "dark", "high-contrast"]);

function validateSkinProp(skin: SkinId | undefined, strict = false): SkinId {
  if (skin !== undefined && !themeRegistry.has(skin)) {
    if (strict) {
      const available = themeRegistry.list().map((s) => s.id).join(", ");
      throw new Error(
        `Unknown skin ID "${skin}". Available skins: ${available}`,
      );
    }
    if (typeof console !== "undefined") {
      console.warn(
        `[MoonWitness Theme] Unknown skin "${skin}"; falling back to ${DEFAULT_SKIN_ID}.`,
      );
    }
    return DEFAULT_SKIN_ID;
  }
  return skin ?? DEFAULT_THEME_STATE.skin;
}

export function applyThemeState(
  state: ThemeState,
  root: HTMLElement | null = typeof document !== "undefined"
    ? document.documentElement
    : null,
): void {
  if (!root) return;
  root.dataset.theme = state.mode;
  root.dataset.skin = state.skin;
  root.dataset.density = state.density;
  root.classList.toggle("dark", state.mode === "dark");
  root.classList.toggle("high-contrast", state.mode === "high-contrast");
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(
  storageKey: string | null | undefined,
  fallback: ThemeState,
): ThemeState {
  if (!storageKey || typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ThemeState>;
    const mode: ThemeMode =
      parsed.mode === "light" ||
      parsed.mode === "dark" ||
      parsed.mode === "high-contrast"
        ? parsed.mode
        : fallback.mode;
    const density: SkinDensity =
      parsed.density === "compact" || parsed.density === "comfortable"
        ? parsed.density
        : fallback.density;
    // Unknown skin fallback: resolve via themeRegistry.resolve() to DEFAULT_SKIN_ID
    let skin: SkinId = fallback.skin;
    if (typeof parsed.skin === "string" && parsed.skin) {
      if (!themeRegistry.has(parsed.skin) && typeof console !== "undefined") {
        console.warn(
          `[MoonWitness Theme] Unknown stored skin "${parsed.skin}"; falling back to ${DEFAULT_SKIN_ID}.`,
        );
      }
      skin = themeRegistry.resolve(parsed.skin).id;
    }
    return { mode, skin, density };
  } catch {
    return fallback;
  }
}

export function ThemeProvider({
  children,
  defaultMode = DEFAULT_THEME_STATE.mode,
  defaultSkin = DEFAULT_THEME_STATE.skin,
  defaultDensity = DEFAULT_THEME_STATE.density,
  storageKey = DEFAULT_THEME_STORAGE_KEY,
  strictSkin = false,
  targetElement,
}: ThemeProviderProps) {
  // Validate defaultSkin prop at provider creation time
  const validatedDefaultSkin = validateSkinProp(defaultSkin, strictSkin);

  const [state, setState] = useState<ThemeState>(() =>
    readStoredTheme(storageKey, {
      mode: defaultMode,
      skin: validatedDefaultSkin,
      density: defaultDensity,
    }),
  );

  useEffect(() => {
    const root =
      targetElement ??
      (typeof document !== "undefined" ? document.documentElement : null);
    applyThemeState(state, root);
    if (storageKey && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Ignore storage quota / private mode failures.
      }
    }
  }, [state, storageKey, targetElement]);

  const setMode = useCallback((mode: ThemeMode) => {
    // Validate against VALID_MODES
    if (!VALID_MODES.has(mode)) {
      console.warn(`[MoonWitness Theme] Invalid mode "${mode}". Valid modes: light, dark, high-contrast`);
      return;
    }
    setState((current) => ({ ...current, mode }));
  }, []);

  const setSkin = useCallback((skin: SkinId) => {
    // Validate skin at runtime when setting
    if (!themeRegistry.has(skin)) {
      const available = themeRegistry.list().map((s) => s.id).join(", ");
      throw new Error(
        `Unknown skin ID "${skin}". Available skins: ${available}`,
      );
    }
    setState((current) => ({ ...current, skin }));
  }, []);

  const setDensity = useCallback((density: SkinDensity) => {
    setState((current) => ({ ...current, density }));
  }, []);

  const toggleDark = useCallback(() => {
    setState((current) => ({
      ...current,
      mode: current.mode === "dark" ? "light" : "dark",
    }));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      ...state,
      setMode,
      setSkin,
      setDensity,
      toggleDark,
    }),
    [state, setMode, setSkin, setDensity, toggleDark],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return context;
}
