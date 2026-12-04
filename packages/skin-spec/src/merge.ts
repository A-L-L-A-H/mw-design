export type TokenMap = Readonly<Record<string, string>>;

export const COMPOSITION_LAYERS = [
  "primitive",
  "semantic",
   "mode",
   "density",
   "skin",
   "brand",
  "user",
] as const;

export type CompositionLayer = (typeof COMPOSITION_LAYERS)[number];

export function mergeTokenMaps(
  ...layers: readonly (TokenMap | undefined | null)[]
): Readonly<Record<string, string>> {
  const merged: Record<string, string> = {};
  for (const layer of layers) {
    if (!layer) continue;
    for (const [name, value] of Object.entries(layer)) {
      if (typeof value === "string") merged[name] = value;
    }
  }
  return merged;
}

/**
 * Deterministic key/value serializer used by parity fixtures and hashing.
 * Key order is lexical; values are stored verbatim so byte comparisons are exact.
 */
export function serializeTokenMap(tokens: TokenMap): string {
  return Object.keys(tokens)
    .sort()
    .map((name) => `${name}=${tokens[name]}`)
    .join("\n");
}
