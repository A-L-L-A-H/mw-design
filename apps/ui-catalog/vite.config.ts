import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { handleEmpireAiRoute } from "../../server/empireAiHandler";

/**
 * CSP Nonce Plugin for Vite
 * Generates a unique nonce per request and injects it into index.html
 * Also exposes the nonce via a global variable for inline scripts
 */
function cspNoncePlugin(): PluginOption {
  return {
    name: "csp-nonce",
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        const nonce = crypto.randomBytes(16).toString("base64");
        (globalThis as any).__mwCspNonce = nonce;
        const csp = [
          "default-src 'self'",
          `script-src 'self' 'nonce-${nonce}' 'unsafe-eval'`,
          "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
          "font-src 'self' data: fonts.gstatic.com",
          "img-src 'self' data: https:",
          "connect-src 'self'",
          "frame-ancestors 'self'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; ");
        res.setHeader("Content-Security-Policy", csp);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((_req, res, next) => {
        const nonce = crypto.randomBytes(16).toString("base64");
        (globalThis as any).__mwCspNonce = nonce;
        const csp = [
          "default-src 'self'",
          `script-src 'self' 'nonce-${nonce}' 'unsafe-eval'`,
          "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
          "font-src 'self' data: fonts.gstatic.com",
          "img-src 'self' data: https:",
          "connect-src 'self'",
          "frame-ancestors 'self'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; ");
        res.setHeader("Content-Security-Policy", csp);
        next();
      });
    },
    transformIndexHtml(html) {
      return html.replace(/<script(?![^>]*\bnonce=)/g, (tag) => {
        const requestNonce = (globalThis as any).__mwCspNonce;
        return requestNonce ? tag.replace("<script", `<script nonce="${requestNonce}"`) : tag;
      });
    },
  };
}

const appDirectory = path.dirname(fileURLToPath(import.meta.url));
const assetsDirectory = path.resolve(appDirectory, "../../packages/assets");
const ASSET_PREFIXES = [
  "/brand/",
  "/illustrations/",
  "/animation/",
  "/environments/",
  "/materials/",
  "/scenes/",
  "/sounds/",
];

const MIME_TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".json": "application/json",
  ".wav": "audio/wav",
};

const serveWorkspaceAssetsPlugin: PluginOption = {
  name: "serve-workspace-assets",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const urlPath = req.url?.split("?")[0];
      if (!urlPath) {
        next();
        return;
      }
      if (urlPath.startsWith("/api/ai/")) {
        void handleEmpireAiRoute(req, res, urlPath).catch(() => {
          if (!res.writableEnded) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Internal AI proxy error." }));
          }
        });
        return;
      }
      if (!ASSET_PREFIXES.some((prefix) => urlPath.startsWith(prefix))) {
        next();
        return;
      }
      const relativePath = decodeURIComponent(urlPath.slice(1));
      const fullPath = path.resolve(assetsDirectory, relativePath);
      if (
        !fullPath.startsWith(assetsDirectory + path.sep) ||
        !fs.existsSync(fullPath)
      ) {
        next();
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      if (MIME_TYPES[ext]) {
        res.setHeader("Content-Type", MIME_TYPES[ext]);
      }
      fs.createReadStream(fullPath).pipe(res);
    });
  },
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const urlPath = req.url?.split("?")[0];
      if (urlPath && urlPath.startsWith("/api/ai/")) {
        void handleEmpireAiRoute(req, res, urlPath).catch(() => {
          if (!res.writableEnded) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Internal AI proxy error." }));
          }
        });
        return;
      }
      next();
    });
  },
};

const plugins: PluginOption[] = [
  react() as unknown as PluginOption,
  tailwindcss() as unknown as PluginOption,
  VitePWA({
    registerType: "autoUpdate",
    includeAssets: ["icon.svg", "apple-touch-icon.png"],
    manifest: {
      id: "/",
      name: "A-L-L-A-H.COM — Empire of Light",
      short_name: "EmpireLight",
      description:
        "Single-door ecosystem platform uniting the Empire of Light Portal, 9 Signature World Studios, Community, Admin Console, and MoonWitness UI SDK.",
      theme_color: "#05060b",
      background_color: "#05060b",
      display: "standalone",
      start_url: "/",
      scope: "/",
      icons: [
        {
          src: "/pwa-192x192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/pwa-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/pwa-maskable-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },
    workbox: {
      maximumFileSizeToCacheInBytes: 500 * 1024,
      globPatterns: ["**/*.{html,ico}", "**/*.svg", "**/*.woff2"],
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
          handler: "CacheFirst",
          options: {
            cacheName: "google-fonts-cache",
            expiration: {
              maxEntries: 10,
              maxAgeSeconds: 60 * 60 * 24 * 365,
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
        {
          urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
          handler: "CacheFirst",
          options: {
            cacheName: "gstatic-fonts-cache",
            expiration: {
              maxEntries: 10,
              maxAgeSeconds: 60 * 60 * 24 * 365,
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
      ],
    },
    devOptions: {
      enabled: true,
      type: "module",
    },
  }) as unknown as PluginOption,
  cspNoncePlugin(),
  serveWorkspaceAssetsPlugin,
];

export default defineConfig({
  base: process.env.MW_UI_CATALOG_BASE_PATH ?? "/",
  plugins,
  root: appDirectory,
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
    fs: {
      allow: [path.resolve(appDirectory, "../..")],
    },
  },
  preview: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsInlineLimit: 4096,
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('@radix-ui/react-dialog') || id.includes('@radix-ui/react-dropdown-menu') || id.includes('@radix-ui/react-tooltip')) {
            return 'vendor-radix';
          }
          if (id.includes('@moonwitness/ui')) {
            return 'vendor-ui';
          }
          if (id.includes('@moonwitness/design-tokens')) {
            return 'vendor-tokens';
          }
        },
      },
    },
  },
});
