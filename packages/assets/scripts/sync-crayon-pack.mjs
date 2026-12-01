import { existsSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { atomicWrite } from "./atomic-write.mjs";
import { replaceGeneratedAssets } from "./manifest-ownership.mjs";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST_PATH = resolve(packageRoot, "manifest.json");
const LICENSES_PATH = resolve(packageRoot, "licenses.json");
const PACK_JSON_PATH = resolve(packageRoot, "crayon-pack.json");
const OUT_DIR = "illustrations/crayon-pack";
const SRC_DIR = "source/crayon-pack";
const BRAIN_DIR =
  "C:/Users/bjo16/.gemini/antigravity/brain/848561d8-8f14-404a-bb75-54e2fb0519da";

const ITEMS = [
  { id: "crayon-lockup-dark", rel: "brand/crayon-lockup-dark", kind: "brand", src: `${BRAIN_DIR}/crayon_taskos_banner_1796142024859.jpg`, width: 640, height: 360, quality: 78 },
  { id: "crayon-lockup-light", rel: "brand/crayon-lockup-light", kind: "brand", src: `${BRAIN_DIR}/crayon_taskos_banner_1796142023052.jpg`, width: 640, height: 360, quality: 78 },
  { id: "bg-crayon-classroom", rel: "backgrounds/bg-crayon-classroom", kind: "background", src: `${BRAIN_DIR}/kindergarten_dashboard_bg_1796142023692.jpg`, width: 1280, height: 720, quality: 76 },
  { id: "bg-crayon-sketchbook", rel: "backgrounds/bg-crayon-sketchbook", kind: "background", src: `${BRAIN_DIR}/sketchbook_bg_16x9_1796142026739.jpg`, width: 1280, height: 720, quality: 74 },
  { id: "bg-crayon-playground", rel: "backgrounds/bg-crayon-playground", kind: "background", src: `${BRAIN_DIR}/twilight_playground_bg_1796142026014.jpg`, width: 1280, height: 720, quality: 72 },
  { id: "bg-crayon-exhibition", rel: "backgrounds/bg-crayon-exhibition", kind: "background", src: `${BRAIN_DIR}/art_exhibition_hall_bg_1796142036788.jpg`, width: 1280, height: 720, quality: 76 },
  { id: "mascot-bu-guru", rel: "characters/mascot-bu-guru", kind: "character", src: `${BRAIN_DIR}/bu_guru_chibi_avatar_v2_1796145118365.jpg`, width: 512, height: 512, quality: 84 },
  { id: "kid-crayon-red", rel: "characters/kid-crayon-red", kind: "character", src: `${BRAIN_DIR}/moonwitness_chibi_avatar_1796143190649.jpg`, width: 512, height: 512, quality: 84 },
  { id: "kid-crayon-cyan", rel: "characters/kid-crayon-cyan", kind: "character", src: `${BRAIN_DIR}/chibi_manga_avatar_cyan_1796142077266.jpg`, width: 512, height: 512, quality: 84 },
  { id: "kid-crayon-yellow", rel: "characters/kid-crayon-yellow", kind: "character", src: `${BRAIN_DIR}/moonwitness_chibi_avatar_1796142085370.jpg`, width: 512, height: 512, quality: 84 },
  { id: "boss-kertas-raksasa", rel: "stickers/boss-kertas-raksasa", kind: "sticker", src: `${BRAIN_DIR}/paper_boss_sprite_1796143390580.jpg`, width: 512, height: 512, quality: 84 },
  { id: "stamp-bintang-100", rel: "stickers/stamp-bintang-100", kind: "sticker", src: `${BRAIN_DIR}/comic_star_100_stamp_v2_1796143258882.jpg`, width: 512, height: 512, quality: 84 },
  { id: "sticker-dalam-garis", rel: "stickers/sticker-dalam-garis", kind: "sticker", src: `${BRAIN_DIR}/ok_comic_sticker_emblem_1796145097846.jpg`, width: 512, height: 512, quality: 84 },
  { id: "state-empty-sketchbook", rel: "states/state-empty-sketchbook", kind: "illustration", src: `${BRAIN_DIR}/sketchbook_crayon_box_manga_1796143280110.jpg`, width: 512, height: 512, quality: 82 },
];

async function renderItem(item) {
  const pngRel = `${SRC_DIR}/${item.rel}.png`;
  const webpRel = `${OUT_DIR}/${item.rel}.webp`;
  const oldRuntimePng = resolve(packageRoot, `${OUT_DIR}/${item.rel}.png`);
  if (existsSync(oldRuntimePng)) await rm(oldRuntimePng, { force: true });

  if (!existsSync(item.src)) throw new Error(`Missing source artwork: ${item.src}`);

  const pngAbs = resolve(packageRoot, pngRel);
  const webpAbs = resolve(packageRoot, webpRel);
  await mkdir(dirname(pngAbs), { recursive: true });
  await mkdir(dirname(webpAbs), { recursive: true });

  const pipeline = sharp(item.src).resize(item.width, item.height, { fit: "cover", position: "centre" });
  const pngBuf = await pipeline.clone().png({ compressionLevel: 9 }).toBuffer();
  const webpBuf = await pipeline.clone().webp({ quality: item.quality }).toBuffer();
  await atomicWrite(pngAbs, pngBuf);
  await atomicWrite(webpAbs, webpBuf);

  const variantBase = item.id.replace(/[^a-z0-9-]/g, "-");
  return {
    records: [
      {
        path: pngRel,
        kind: "source",
        variant: `${variantBase}-source`,
        width: item.width,
        height: item.height,
        pack: "crayon-pack",
        domain: "visual-universe",
        status: "approved",
        license: "ISC",
        format: "png",
        source: "scripts/sync-crayon-pack.mjs",
      },
      {
        path: webpRel,
        kind: item.kind,
        variant: variantBase,
        width: item.width,
        height: item.height,
        pack: "crayon-pack",
        domain: "visual-universe",
        status: "approved",
        license: "ISC",
        format: "webp",
        source: pngRel,
      },
    ],
    provenance: {
      path: pngRel,
      creator: "MoonWitness contributors",
      source: "Original MoonWitness Crayon Pack artwork generated for @moonwitness/assets",
      license: "ISC",
      modifications: `Resized and encoded to WebP (${webpRel}) via scripts/sync-crayon-pack.mjs.`,
      status: "approved",
      distribution: "distributable under ISC package license",
    },
  };
}

const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
const licenses = JSON.parse(await readFile(LICENSES_PATH, "utf8"));
const generated = [];
const provenances = [];
for (const item of ITEMS) {
  const { records, provenance } = await renderItem(item);
  generated.push(...records);
  provenances.push(provenance);
}

const ownedPaths = new Set([
  ...manifest.assets
    .filter((a) => a.path.startsWith(`${OUT_DIR}/`) || a.path.startsWith(`${SRC_DIR}/`))
    .map((a) => a.path),
  ...generated.map((a) => a.path),
]);

manifest.assets = replaceGeneratedAssets(manifest.assets, generated, ownedPaths);
await atomicWrite(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);

const existingSources = Array.isArray(licenses.sourceAssets) ? licenses.sourceAssets : [];
licenses.sourceAssets = [
  ...existingSources.filter((entry) => !entry.path.startsWith(`${SRC_DIR}/`)),
  ...provenances,
];
await atomicWrite(LICENSES_PATH, `${JSON.stringify(licenses, null, 2)}\n`);

const packMeta = {
  pack: "crayon-pack",
  version: "1.0.0",
  items: ITEMS.map((item) => ({
    id: item.id,
    kind: item.kind,
    path: `${OUT_DIR}/${item.rel}.webp`,
    importPath: `@moonwitness/assets/${OUT_DIR}/${item.rel}.webp`,
    sourcePath: `${SRC_DIR}/${item.rel}.png`,
  })),
};
await atomicWrite(PACK_JSON_PATH, `${JSON.stringify(packMeta, null, 2)}\n`);
console.log(`Synced ${ITEMS.length} crayon-pack AI artworks (${generated.length} files + provenance).`);
