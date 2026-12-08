import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleEmpireAiRoute } from "./server/empireAiHandler.ts";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(rootDir, "apps/ui-catalog/dist");
const assetsDir = path.resolve(rootDir, "packages/assets");
// PORT is the platform convention (Docker/CI/Heroku-style); MW_SERVICE_PORT is
// the documented deployment variable. Accept both so .env.example is honest.
const PORT = Number(process.env.PORT ?? process.env.MW_SERVICE_PORT ?? 8080);
const SERVICE_NAME = process.env.MW_SERVICE_NAME?.trim() || "moonwitness-ui-catalog";

// Build info for the /health probe (ISS-0023). Version comes from the root
// package manifest; the commit is injected by CI/deploy environments.
const packageVersion = (() => {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8")) as {
      version?: string;
    };
    return manifest.version ?? "unknown";
  } catch {
    return "unknown";
  }
})();
const commitSha = process.env.GIT_SHA ?? process.env.COMMIT_SHA ?? "unknown";
const serverStartedAt = Date.now();

const ASSET_PREFIXES = [
  "/brand/",
  "/illustrations/",
  "/animation/",
  "/environments/",
  "/materials/",
  "/scenes/",
  "/sounds/",
];

const MIME_MAP: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".wav": "audio/wav",
};

function safeDecodeURIComponent(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function buildCspHeader(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
    "font-src 'self' data: fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

function serveFile(res: http.ServerResponse, filePath: string, cspNonce?: string): void {
  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader("Content-Type", MIME_MAP[ext] ?? "application/octet-stream");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  if (cspNonce) {
    res.setHeader("Content-Security-Policy", buildCspHeader(cspNonce));
  }

  // For HTML files, inject CSP nonce
  if (ext === ".html" && cspNonce) {
    const html = fs.readFileSync(filePath, "utf8");
    const injectedHtml = injectCspNonce(html, cspNonce);
    res.end(injectedHtml);
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on("error", (err) => {
    console.error("[Server] File stream error:", err.message);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end("Internal Server Error");
    } else {
      res.destroy();
    }
  });
  stream.pipe(res);
}

/**
 * Generates a CSP nonce for the current request
 */
function generateCspNonce(): string {
  return crypto.randomBytes(16).toString("base64");
}

/**
 * Injects CSP nonce into HTML response
 */
function injectCspNonce(html: string, nonce: string): string {
  return html
    .replace(/<script/g, `<script nonce="${nonce}"`)
    .replace(
      "</head>",
      `<script nonce="${nonce}">window.__CSP_NONCE__ = "${nonce}";</script></head>`
    );
}

// Graceful shutdown handling
let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.info(`[Server] Received ${signal}, starting graceful shutdown...`);

  // Stop accepting new connections
  server.close((err) => {
    if (err) {
      console.error("[Server] Error during server close:", err.message);
      process.exit(1);
    }
    console.info("[Server] HTTP server closed");
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    console.error("[Server] Forced shutdown after timeout");
    process.exit(1);
  }, 10_000);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

const server = http.createServer(async (req, res) => {
  try {
    const pathname = (req.url ?? "/").split("?")[0];
    // Generate CSP nonce for this request
    const cspNonce = generateCspNonce();

    // Liveness/readiness probe with build info (ISS-0023)
    if (pathname === "/health") {
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(
        JSON.stringify({
          status: "ok",
          service: SERVICE_NAME,
          version: packageVersion,
          commit: commitSha,
          uptimeSeconds: Math.round((Date.now() - serverStartedAt) / 1000),
          timestamp: new Date().toISOString(),
        }),
      );
      return;
    }

    // Readiness probe (SEC-11)
    if (pathname === "/ready") {
      // Check if dist/index.html exists
      const indexHtml = path.join(distDir, "index.html");
      const hasDist = fs.existsSync(indexHtml) && fs.statSync(indexHtml).isFile();

      // Check Redis if configured
      let redisOk = true;
      const redisUrl = process.env.REDIS_URL?.trim();
      if (redisUrl) {
        try {
          const Redis = (await import("ioredis")).default;
          const client = new Redis(redisUrl, { maxRetriesPerRequest: 1, lazyConnect: true });
          await client.ping();
          await client.quit();
        } catch {
          redisOk = false;
        }
      }

      const ready = hasDist && redisOk;
      res.statusCode = ready ? 200 : 503;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(
        JSON.stringify({
          status: ready ? "ready" : "degraded",
          dist: hasDist,
          redis: redisOk ? "connected" : (redisUrl ? "unavailable" : "not-configured"),
          timestamp: new Date().toISOString(),
        }),
      );
      return;
    }

    // Server-side Gemini AI proxy endpoints (/api/ai/*)
    if (pathname.startsWith("/api/ai/")) {
      await handleEmpireAiRoute(req, res, pathname);
      return;
    }

    // Workspace assets fallback
    if (ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
      const decodedAssetPath = safeDecodeURIComponent(pathname.slice(1));
      if (decodedAssetPath === null || decodedAssetPath.includes("\0")) {
        res.statusCode = 400;
        res.end("Bad Request");
        return;
      }
      const resolved = path.resolve(assetsDir, decodedAssetPath);
      // Symlink containment check
      let realResolved: string;
      try {
        realResolved = fs.realpathSync(resolved);
      } catch {
        res.statusCode = 404;
        res.end("Not Found");
        return;
      }
      const realAssetsDir = fs.realpathSync(assetsDir);
      if (realResolved.startsWith(realAssetsDir + path.sep) && fs.existsSync(realResolved) && fs.statSync(realResolved).isFile()) {
        serveFile(res, realResolved, cspNonce);
        return;
      }
    }

    // Built static catalog files
    const cleanDecoded = safeDecodeURIComponent(pathname === "/" ? "index.html" : pathname.slice(1));
    if (cleanDecoded === null || cleanDecoded.includes("\0")) {
      res.statusCode = 400;
      res.end("Bad Request");
      return;
    }
    const target = path.resolve(distDir, cleanDecoded);
    // Symlink containment check
    let realTarget: string;
    try {
      realTarget = fs.realpathSync(target);
    } catch {
      res.statusCode = 404;
      res.end("Not Found");
      return;
    }
    const realDistDir = fs.realpathSync(distDir);
    if (realTarget.startsWith(realDistDir + path.sep) && fs.existsSync(realTarget) && fs.statSync(realTarget).isFile()) {
      serveFile(res, realTarget, cspNonce);
      return;
    }

    // SPA fallback: only for navigation requests. A missing asset must answer
    // 404 — serving index.html with text/html makes the browser parse HTML as
    // CSS/JS and hides broken paths (see ISS-0028).
    const acceptsHtml = (req.headers.accept ?? "").includes("text/html");
    const looksLikeAsset =
      path.extname(pathname) !== "" ||
      (pathname.endsWith("/") && pathname !== "/");
    const indexHtml = path.join(distDir, "index.html");
    if (!looksLikeAsset && acceptsHtml && fs.existsSync(indexHtml)) {
      serveFile(res, indexHtml, cspNonce);
      return;
    }

    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end("Not Found");
  } catch (err) {
    console.error("[Server] Unhandled request error:", err instanceof Error ? err.message : String(err));
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ error: "Internal Server Error" }));
    } else {
      res.destroy();
    }
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.info(`A-L-L-A-H.COM — Empire of Light server listening on http://0.0.0.0:${PORT}`);
});