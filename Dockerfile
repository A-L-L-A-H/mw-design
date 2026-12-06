# Builder image tracks the Bun version CI uses (.github/workflows/ci.yml).
FROM oven/bun:1.4.5-alpine AS builder
WORKDIR /app

# The lockfile is part of the build so container dependencies match CI
# instead of floating to whatever the registry resolves on the day.
COPY package.json bun.lock tsconfig.base.json ./
COPY packages/ui/package.json packages/ui/package.json
COPY packages/assets/package.json packages/assets/package.json
COPY packages/tokens/package.json packages/tokens/package.json
COPY apps/ui-catalog/package.json apps/ui-catalog/package.json

RUN bun install --frozen-lockfile

# server/ is needed because apps/ui-catalog/vite.config.ts imports
# ../../server/empireAiHandler for the dev-mode /api/ai middleware; the
# build typechecks that config, so omitting the folder fails the build.
COPY packages/ packages/
COPY apps/ apps/
COPY server/ server/

RUN bun --filter @moonwitness/ui build \
  && bun --filter @moonwitness/design-tokens build \
  && bun --filter @moonwitness/ui-catalog build:built

FROM nginx:alpine AS runtime

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
# nginx.conf `include security-headers.conf;` resolves relative to the
# prefix (usually /etc/nginx). Without this copy nginx aborts at startup
# with "open() /etc/nginx/security-headers.conf failed (2)".
COPY deploy/security-headers.conf /etc/nginx/security-headers.conf

COPY --from=builder /app/apps/ui-catalog/dist /usr/share/nginx/html
# Only the published asset trees are image content; scripts, tests,
# sources and manifests stay in the builder stage.
COPY --from=builder /app/packages/assets/animation /usr/share/nginx/workspace/animation
COPY --from=builder /app/packages/assets/brand /usr/share/nginx/workspace/brand
COPY --from=builder /app/packages/assets/environments /usr/share/nginx/workspace/environments
COPY --from=builder /app/packages/assets/fonts /usr/share/nginx/workspace/fonts
COPY --from=builder /app/packages/assets/icons /usr/share/nginx/workspace/icons
COPY --from=builder /app/packages/assets/illustrations /usr/share/nginx/workspace/illustrations
COPY --from=builder /app/packages/assets/materials /usr/share/nginx/workspace/materials
COPY --from=builder /app/packages/assets/scenes /usr/share/nginx/workspace/scenes
COPY --from=builder /app/packages/assets/sounds /usr/share/nginx/workspace/sounds

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health >/dev/null || exit 1

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
