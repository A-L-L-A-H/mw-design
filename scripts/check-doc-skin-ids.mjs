#!/usr/bin/env node
/**
 * Validates that README.md only uses registered skin IDs.
 * Exit code 0 = all skin IDs in README are registered.
 * Exit code 1 = unknown skin IDs found.
 */

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createThemeRegistry, BUILTIN_SKINS, DEFAULT_SKIN_ID } from "../packages/ui/dist/skin-catalog.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  const readmePath = join(__dirname, "..", "packages", "ui", "README.md");
  const readme = await readFile(readmePath, "utf8");

  const registry = createThemeRegistry(BUILTIN_SKINS, DEFAULT_SKIN_ID);
  const registeredSkins = new Set(registry.list().map((s) => s.id));

  // Find all defaultSkin="..." patterns in the README
  const skinIdPattern = /defaultSkin\s*=\s*["'`]([^"'`]+)["'`]/g;
  const matches = [...readme.matchAll(skinIdPattern)];

  let hasErrors = false;
  for (const match of matches) {
    const skinId = match[1];
    if (!registeredSkins.has(skinId)) {
      console.error(`❌ UNKNOWN SKIN ID in README: "${skinId}"`);
      console.error(`   Line context: ${match[0]}`);
      console.error(`   Registered skins: ${[...registeredSkins].join(", ")}`);
      hasErrors = true;
    } else {
      console.log(`✅ Registered skin ID found: "${skinId}"`);
    }
  }

  if (hasErrors) {
    process.exit(1);
  } else {
    console.log("\n✅ All skin IDs in README are registered.");
    process.exit(0);
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});