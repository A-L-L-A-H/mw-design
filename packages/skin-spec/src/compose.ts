import { createHash } from "node:crypto";
import type { ColorMode, SkinDensity, SkinSpec } from "./types.js";
import { COMPOSITION_LAYERS, mergeTokenMaps, serializeTokenMap, type TokenMap } from "./merge.js";

export interface ComposeOptions {
  readonly mode?: ColorMode;
  readonly density?: SkinDensity;
  readonly brand?: TokenMap;
  readonly user?: TokenMap;
}

export interface ComposedSkin {
  readonly hash: string;
  readonly tokens: Readonly<Record<string, string>>;
  readonly bytes: string;
}

const cache = new Map<string, ComposedSkin>();

function hashContent(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

/**
 * Pure deterministic 7-layer composition:
 * primitive -> semantic -> mode -> density -> skin -> brand -> user.
 * Inputs are read-only; results are content-hash memoized.
 */
export function composeSkin(spec: SkinSpec, options: ComposeOptions = {}): ComposedSkin {
  const mode = options.mode ?? spec.defaultMode;
  const density = options.density ?? spec.defaultDensity;
  const layers: readonly TokenMap[] = [
    spec.layers.primitive ?? {},
    spec.layers.semantic ?? {},
    spec.layers.mode?.[mode] ?? {},
    spec.layers.density?.[density] ?? {},
    spec.layers.skin ?? {},
    options.brand ?? {},
    options.user ?? {},
  ];
  const tokens = mergeTokenMaps(...layers);
  const bytes = serializeTokenMap(tokens);
  const key = hashContent(bytes);
  const hit = cache.get(key);
  if (hit) return hit;
  const result: ComposedSkin = Object.freeze({ hash: key, tokens: Object.freeze(tokens), bytes });
  cache.set(key, result);
  return result;
}

export function clearComposeCache(): void {
  cache.clear();
}

export { COMPOSITION_LAYERS };
