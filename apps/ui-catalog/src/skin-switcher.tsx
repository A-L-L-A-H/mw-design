/** T27 (UG-027) skin/DNA switch showcase. */
import { useEffect, useMemo, useState } from "react";
import * as themes from "@moonwitness/ui/themes";
import {
  applyShowcaseSelection,
  getRegisteredPreset,
  getRegisteredSkin,
  readShowcaseSelection,
  writeShowcaseSelection,
  type ShowcaseSelection,
} from "./url-state.js";

const SKINS = themes.BUILTIN_SKINS;
const PRESETS = themes.GENRE_DNA_PRESETS;

function sameSelection(a: ShowcaseSelection, b: ShowcaseSelection): boolean {
  return a.skin === b.skin && a.dna === b.dna && a.mode === b.mode && a.density === b.density;
}

/**
 * Controlled skin/DNA switcher. The URL is the single source of truth: when it
 * changes (including on refresh/back/forward), the component rehydrates from it.
 */
export function SkinSwitcher() {
  const [selection, setSelection] = useState<ShowcaseSelection>(() =>
    readShowcaseSelection(typeof window === "undefined" ? "" : window.location.search),
  );

  useEffect(() => {
    let sync = () => setSelection(readShowcaseSelection(window.location.search));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    applyShowcaseSelection(selection);
  }, [selection]);

  let activeSkin = useMemo(() => getRegisteredSkin(selection.skin), [selection.skin]);
  let activePreset = useMemo(() => getRegisteredPreset(selection.dna), [selection.dna]);

  function commit(next: ShowcaseSelection): void {
    if (sameSelection(next, selection)) return;
    writeShowcaseSelection(next);
    setSelection(next);
  }

  function selectSkin(skin: string): void {
    let skinMeta = getRegisteredSkin(skin);
    if (!skinMeta) return;
    commit({ ...selection, skin, dna: null });
  }

  function selectPreset(id: string): void {
    let preset = getRegisteredPreset(id);
    if (!preset) return;
    commit({ ...selection, skin: preset.skin, dna: preset.id, mode: preset.mode, density: preset.density });
  }

  return (
    <section className="catalog-skin-switcher" data-testid="skin-switch-showcase" aria-labelledby="skin-switcher-heading">
      <header className="catalog-skin-switcher-header">
        <h3 id="skin-switcher-heading">Skin &amp; DNA switch showcase</h3>
        <p>
          {SKINS.length} registered skins · {PRESETS.length} DNA presets · selection is URL-backed.
        </p>
      </header>

      <div className="catalog-skin-switcher-group" role="group" aria-label="Registered skins">
        {SKINS.map((skin) => (
          <button
            key={skin.id}
            type="button"
            data-skin-option={skin.id}
            data-active={skin.id === selection.skin ? "true" : "false"}
            aria-pressed={skin.id === selection.skin}
            onClick={() => selectSkin(skin.id)}
          >
            {skin.label}
          </button>
        ))}
      </div>

      <div className="catalog-skin-switcher-group" role="group" aria-label="DNA presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            data-dna-option={preset.id}
            data-active={preset.id === selection.dna ? "true" : "false"}
            aria-pressed={preset.id === selection.dna}
            onClick={() => selectPreset(preset.id)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="catalog-skin-switcher-state" data-testid="skin-switcher-state">
        <span data-state-skin>{activeSkin?.id ?? selection.skin}</span>
        <span data-state-dna>{activePreset?.id ?? "none"}</span>
        <span data-state-mode>{selection.mode}</span>
        <span data-state-density>{selection.density}</span>
        <code data-state-url>{`?skin=${selection.skin}&dna=${selection.dna ?? ""}&mode=${selection.mode}&density=${selection.density}`}</code>
      </div>
    </section>
  );
}

export default SkinSwitcher;
