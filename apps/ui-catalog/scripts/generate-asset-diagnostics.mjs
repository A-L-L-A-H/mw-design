import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runAssetQa } from "../../../packages/assets/scripts/asset-qa.mjs";
import { validateSceneBundle } from "../../../packages/assets/scripts/scene-schema.mjs";

const catalogRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assetsRoot = resolve(catalogRoot, "../../packages/assets");
const manifest = JSON.parse(
  await readFile(resolve(assetsRoot, "manifest.json"), "utf8"),
);
const assetQa = await runAssetQa(assetsRoot, { manifest });
const scenes = manifest.assets.filter((asset) => asset.kind === "scene");
const sceneErrors = [];

for (const scene of scenes) {
  const scenePath = resolve(assetsRoot, scene.path);
  const descriptor = JSON.parse(await readFile(scenePath, "utf8"));
  try {
    validateSceneBundle(descriptor, manifest, scene.path);
  } catch (error) {
    sceneErrors.push({
      path: scene.path,
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  assetQa: {
    status: assetQa.ok ? "passed" : "failed",
    totalManifestAssets: assetQa.summary.totalManifestAssets,
    errorCount: assetQa.summary.errorCount,
    warningCount: assetQa.summary.warningCount,
    errors: assetQa.errors,
    warnings: assetQa.warnings,
  },
  sceneValidation: {
    status: sceneErrors.length === 0 ? "passed" : "failed",
    validSceneCount: scenes.length - sceneErrors.length,
    errorCount: sceneErrors.length,
    errors: sceneErrors,
  },
};

const outputPath = resolve(catalogRoot, "generated/asset-diagnostics.json");
const tempPath = `${outputPath}.tmp-${process.pid}`;

// generatedAt is volatile, so comparing the full payload would rewrite the
// tracked report on every build and leave the tree permanently dirty. Write
// only when the actual diagnostics changed; keep the old timestamp otherwise.
let previous = null;
try {
  previous = JSON.parse(await readFile(outputPath, "utf8"));
} catch {
  previous = null;
}
const comparable = (value) => {
  if (!value || typeof value !== "object") return value;
  const { generatedAt: _ignored, ...rest } = value;
  return rest;
};
const unchanged =
  previous !== null &&
  JSON.stringify(comparable(previous)) === JSON.stringify(comparable(report));

if (unchanged) {
  await rm(tempPath, { force: true });
} else {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(tempPath, `${JSON.stringify(report, null, 2)}\n`);
  await rename(tempPath, outputPath);
}
if (!assetQa.ok || sceneErrors.length > 0) {
  process.stderr.write(
    `Asset diagnostics failed; report written to ${outputPath}\n`,
  );
  process.exitCode = 1;
} else {
  process.stdout.write(
    `Validated ${assetQa.summary.totalManifestAssets} assets and ${scenes.length} scene bundle(s); report: ${outputPath}\n`,
  );
}
