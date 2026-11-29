import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const outDir = path.join(root, "apps/ui-catalog/public");
fs.mkdirSync(outDir, { recursive: true });

// Pure Node PNG encoder (RGBA8) so PWA icon assets are 100% genuine PNG files with zero external binary deps.
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function renderEmpireCrownIcon(size, safeMarginRatio) {
  const rgba = Buffer.alloc(size * size * 4);
  const pad = size * safeMarginRatio;
  const inner = size - pad * 2;
  const mapX = (u) => pad + u * inner;
  const mapY = (v) => pad + v * inner;

  const crownPoly = [
    [mapX(0.14), mapY(0.76)],
    [mapX(0.08), mapY(0.28)],
    [mapX(0.32), mapY(0.50)],
    [mapX(0.50), mapY(0.16)],
    [mapX(0.68), mapY(0.50)],
    [mapX(0.92), mapY(0.28)],
    [mapX(0.86), mapY(0.76)],
  ];

  const basePoly = [
    [mapX(0.14), mapY(0.80)],
    [mapX(0.86), mapY(0.80)],
    [mapX(0.84), mapY(0.90)],
    [mapX(0.16), mapY(0.90)],
  ];

  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.52;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const dist = Math.hypot(x - cx, y - cy) / maxR;
      // Obsidian ink background with subtle magenta-cyan lunar halo
      let r = Math.round(5 + Math.max(0, 1 - dist) * 14);
      let g = Math.round(6 + Math.max(0, 1 - dist) * 10);
      let b = Math.round(11 + Math.max(0, 1 - dist) * 24);
      const a = 255;

      // Subtle cyan frame ring
      if (Math.abs(dist - 0.86) < 0.025 && safeMarginRatio < 0.14) {
        r = 0;
        g = 229;
        b = 255;
      }

      if (pointInPolygon(x, y, crownPoly)) {
        // Electric yellow crown
        r = 255;
        g = 232;
        b = 0;
      } else if (pointInPolygon(x, y, basePoly)) {
        // Electric magenta crown band
        r = 255;
        g = 0;
        b = 128;
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = a;
    }
  }
  return encodePng(size, size, rgba);
}

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#05060b" rx="72"/>
  <circle cx="256" cy="256" r="220" fill="none" stroke="#00e5ff" stroke-width="10" opacity="0.7"/>
  <polygon points="96,356 68,166 174,254 256,112 338,254 444,166 416,356" fill="#ffe800"/>
  <rect x="96" y="372" width="320" height="44" rx="8" fill="#ff0080"/>
</svg>
`;

fs.writeFileSync(path.join(outDir, "icon.svg"), iconSvg, "utf8");
fs.writeFileSync(path.join(outDir, "pwa-192x192.png"), renderEmpireCrownIcon(192, 0.10));
fs.writeFileSync(path.join(outDir, "pwa-512x512.png"), renderEmpireCrownIcon(512, 0.10));
fs.writeFileSync(path.join(outDir, "pwa-maskable-512x512.png"), renderEmpireCrownIcon(512, 0.18));
fs.writeFileSync(path.join(outDir, "apple-touch-icon.png"), renderEmpireCrownIcon(180, 0.12));

console.log("Generated PWA icons in apps/ui-catalog/public/");
