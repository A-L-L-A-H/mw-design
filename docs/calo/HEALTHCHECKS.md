# Health Check Configuration for Coolify/Traefik

This document describes the exact health check endpoints and their configuration for the `calo-edge-api` service when deployed via Coolify with Traefik as the load balancer.

## Endpoint Summary

| Endpoint | Purpose | Auth | Used By |
|----------|---------|------|---------|
| `/readyz` | Shallow liveness (public) | None | Traefik LB healthcheck, Docker Compose healthcheck |
| `/readyz/deep` | Deep readiness (admin) | Admin token | Manual ops, monitoring |
| `/startupz` | Startup probe (public) | None | Coolify health check, Traefik startupProbe |
| `/health` | Basic health | None | Simple uptime checks |

---

## 1. Liveness Probe — `/readyz` (Shallow, Public)

**Purpose:** Indicates the HTTP server is listening, database is open, and migrations have run. Does **not** check upstream engine connectivity.

**Response:**
```json
{ "status": "ready" }
```

**Status Codes:**
- `200 OK` — Service is ready to accept traffic
- `503` — Not returned (this endpoint never fails once the server starts)

**Configuration:**
- **Docker Compose healthcheck** (container-level):
  ```yaml
  healthcheck:
    test: ['CMD', 'bun', '-e', "fetch('http://127.0.0.1:4000/readyz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
    interval: 30s
    timeout: 5s
    retries: 3
    start_period: 20s
  ```

- **Traefik LB healthcheck** (routing-level):
  ```yaml
  labels:
    - "traefik.enable=true"
    - "traefik.http.services.calo-edge-api.loadbalancer.server.port=4000"
    - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.path=/readyz"
    - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.interval=10s"
    - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.timeout=5s"
    - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.scheme=http"
  ```

**Coolify UI:**
- Health Check Path: `/readyz`
- Health Check Port: `4000`
- Interval: `10s` (matches Traefik)
- Timeout: `5s` (matches Traefik)
- Start Period: `20s` (matches Docker Compose `start_period`)

---

## 2. Readiness Probe — `/readyz/deep` (Admin-Protected)

**Purpose:** Comprehensive readiness check including upstream engine connectivity and management API. Used for manual verification and monitoring dashboards.

**Authentication:** Requires valid admin JWT token (Bearer token in Authorization header).

**Response (200):**
```json
{
  "ok": true,
  "db": true,
  "redis": true,
  "engine": true,
  "management": true,
  "models": 42,
  "latencyMs": 156,
  "checkedAt": "2026-12-12T14:30:00.000Z"
}
```

**Response (503 — degraded):**
```json
{
  "ok": false,
  "db": true,
  "redis": true,
  "engine": false,
  "management": true,
  "models": 0,
  "latencyMs": 3000,
  "checkedAt": "2026-12-12T14:30:00.000Z"
}
```

**Status Codes:**
- `200 OK` — All systems operational
- `403 Forbidden` — Invalid or missing admin token
- `503 Service Unavailable` — One or more dependencies down

**Checks Performed:**
1. Database: `SELECT 1` query
2. Redis: `PING` command
3. Engine inference: `GET /v1/models` with engine API key
4. Engine management: `GET /api/providers` with engine admin token

**Traefik/Coolify:** **NOT** configured as a load balancer healthcheck. Exposing this on the LB would allow unauthenticated traffic to hit admin checks.

**External Monitoring:** If needed, create a separate internal Traefik router with auth middleware, or use a sidecar that injects the admin token.

---

## 3. Startup Probe — `/startupz` (Public Deep Readiness)

**Purpose:** Indicates the application is fully initialized (DB + Redis + engine + management). Used by Coolify and Traefik `startupProbe` to delay traffic routing until fully ready.

**Authentication:** None (public). Designed for orchestrator probes.

**Response (200):**
```json
{
  "ok": true,
  "db": true,
  "redis": true,
  "inference": true,
  "management": true,
  "models": 42,
  "latencyMs": 156,
  "checkedAt": "2026-12-12T14:30:00.000Z"
}
```

**Response (503):**
```json
{
  "ok": false,
  "db": true,
  "redis": true,
  "inference": false,
  "management": true,
  "models": 0,
  "latencyMs": 3000,
  "checkedAt": "2026-12-12T14:30:00.000Z"
}
```

**Status Codes:**
- `200 OK` — Fully initialized
- `503 Service Unavailable` — Still starting up

**Configuration:**

**Coolify UI (recommended):**
- Health Check Path: `/startupz`
- Health Check Port: `4000`
- Start Period: `60s` (adjust to match Docker Compose `start_period` of 20s + engine startup)
- Interval: `10s`
- Timeout: `5s`

**Traefik (via dynamic config or labels):**
```yaml
# Traefik doesn't support startupProbe as a Docker label directly.
# Configure in Coolify UI or use a separate Traefik dynamic configuration:
# http:
#   services:
#     calo-edge-api:
#       loadBalancer:
#         healthCheck:
#           path: /startupz
#           interval: 10s
#           timeout: 5s
#         servers:
#           - url: "http://calo-edge-api:4000"
```

**Docker Compose:** Uses `start_period: 20s` on the shallow `/readyz` healthcheck. For a true startup probe, Coolify's health check with `/startupz` is the authoritative signal.

---

## 4. Docker Compose Healthcheck vs Traefik LB Healthcheck vs Coolify Health Check

| Layer | Tool | Endpoint | Interval | Timeout | Purpose |
|-------|------|----------|----------|---------|---------|
| Container | Docker Compose | `/readyz` | 30s | 5s | Container restart policy (`restart: unless-stopped`) |
| Routing | Traefik LB | `/readyz` | 10s | 5s | Remove unhealthy backends from rotation |
| Platform | Coolify | `/startupz` (startup), `/readyz` (liveness) | 10s | 5s | Platform-level deployments, rollbacks, health UI |

**Key Points:**
- Docker Compose healthcheck controls **container lifecycle** (restart on failure)
- Traefik LB healthcheck controls **traffic routing** (remove from pool on failure)
- Coolify health check controls **deployment lifecycle** (mark deployment healthy/unhealthy, trigger rollbacks)

**Interval Alignment:**
- Traefik (10s) < Docker Compose (30s) — Traefik detects failures faster and stops routing before Docker restarts the container
- Coolify matches Traefik (10s/5s) for consistent behavior

---

## 5. Validation Commands

### Local Development
```bash
# Start services
docker compose up -d calo-edge-api

# Wait for healthy
docker compose ps calo-edge-api

# Test endpoints
curl -s http://localhost:4000/readyz | jq .
curl -s http://localhost:4000/startupz | jq .
curl -s -H "Authorization: Bearer $ADMIN_TOKEN" http://localhost:4000/readyz/deep | jq .
curl -s http://localhost:4000/health | jq .
```

### In Container (exec)
```bash
docker compose exec calo-edge-api bun -e "fetch('http://127.0.0.1:4000/readyz').then(r=>console.log(r.ok,r.status))"
docker compose exec calo-edge-api bun -e "fetch('http://127.0.0.1:4000/startupz').then(r=>console.log(r.ok,r.status))"
```

### Traefik Verification
```bash
# Check Traefik dashboard: http://<traefik-dashboard>/api/http/services/calo-edge-api
# Look for "health" field on each server
curl -s http://traefik:8080/api/http/services/calo-edge-api | jq .
```

### Coolify Verification
1. Open Coolify dashboard → Project → Service → Health Checks
2. Verify "Healthy" status with green checkmark
3. Check health check logs for `/startupz` (initial) and `/readyz` (ongoing)

---

## 6. Environment Variables Required

| Variable | Description | Required For |
|----------|-------------|--------------|
| `CALO_ENGINE_BASE_URL` | Engine inference endpoint (e.g., `http://omniroute:20128/v1`) | `/startupz`, `/readyz/deep` engine check |
| `CALO_ENGINE_TOKEN_FILE` | Path to engine API key file | `/startupz`, `/readyz/deep` engine auth |
| `CALO_ENGINE_ADMIN_BASE_URL` | Engine admin endpoint (e.g., `http://omniroute:20129`) | `/startupz`, `/readyz/deep` management check |
| `CALO_ENGINE_ADMIN_TOKEN_FILE` | Path to engine admin token file | `/startupz`, `/readyz/deep` management auth |
| `JWT_SECRET` | JWT signing secret | `/readyz/deep` admin auth |
| `DATABASE_PATH` | SQLite database path | All endpoints (DB check) |
| `REDIS_URL` | Redis connection URL | All endpoints (Redis check) |

---

## 7. Troubleshooting

### Traefik shows backend as unhealthy
1. Check `/readyz` returns 200: `curl http://<container-ip>:4000/readyz`
2. Verify Traefik label `healthcheck.path=/readyz` (not `/health` or `/readyz/deep`)
3. Check Traefik logs: `docker compose logs traefik | grep calo-edge-api`

### Coolify deployment stuck at "Starting"
1. Check `/startupz` returns 503 during startup, 200 when ready
2. Verify Coolify Health Check Start Period ≥ 60s (engine takes ~30-60s to load models)
3. Check Coolify health check logs for timeout errors

### `/readyz/deep` returns 403
1. Verify `Authorization: Bearer <admin-token>` header
2. Check `JWT_SECRET` matches between edge-api and token issuer
3. Verify token has `role: "ADMIN"` claim

### Engine checks fail in `/startupz` and `/readyz/deep`
1. Verify `CALO_ENGINE_BASE_URL` is reachable from edge-api container
2. Check engine API key in `CALO_ENGINE_TOKEN_FILE` is valid
3. Check engine is healthy: `docker compose exec omniroute node -e "fetch('http://127.0.0.1:20128/v1/models').then(r=>console.log(r.ok))"`

---

## 8. Quick Reference: docker-compose.yml Labels (calo-edge-api)

```yaml
labels:
  # Traefik enable
  - "traefik.enable=true"
  
  # Service port
  - "traefik.http.services.calo-edge-api.loadbalancer.server.port=4000"
  
  # LB Healthcheck (liveness for routing)
  - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.path=/readyz"
  - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.interval=10s"
  - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.timeout=5s"
  - "traefik.http.services.calo-edge-api.loadbalancer.healthcheck.scheme=http"
  
  # Router (HTTP → HTTPS redirect handled by Traefik entrypoints)
  - "traefik.http.routers.calo-edge-api.rule=Host(\`calo-api.e-isp.id\`)"
  - "traefik.http.routers.calo-edge-api.entrypoints=websecure"
  - "traefik.http.routers.calo-edge-api.tls.certresolver=letsencrypt"
  
  # Startup probe: NOT a label — configure in Coolify UI:
  #   Health Check Path: /startupz
  #   Health Check Port: 4000
  #   Start Period: 60s
```

---

## 9. Related Files

- `mw-calo/apps/edge-api/src/server.ts` — Main app, registers `/readyz`, `/startupz`
- `mw-calo/apps/edge-api/src/deep-readiness.ts` — `/readyz/deep` handler
- `mw-calo/apps/edge-api/src/server-startupz.ts` — `/startupz` handler
- `mw-calo/docker-compose.yml` — Container healthcheck + Traefik labels
- `mw-calo/coolify-cron.json` — (Track B3) External cron backup config

---

## 10. Coolify Cron Job Backup Configuration

This section documents the external Coolify cron job configuration that serves as a backup for the in-process schedulers. The in-process scheduler (in `scheduler.ts`) runs jobs inside the edge-api container. Coolify cron jobs provide platform-level scheduling that survives container restarts and deployments.

### 10.1 Configuration File

**File:** `mw-calo/coolify-cron.json`

This JSON file defines three cron jobs that mirror the in-process scheduler jobs:

| Job Name | Schedule | Endpoint | Auth | Description |
|----------|----------|----------|------|-------------|
| `engine-health` | `*/5 * * * *` (every 5 min) | `POST /api/admin/cron/engine-health` | Admin Bearer token | Engine health check; triggers alert webhook on failure |
| `wallet-hold-sweep` | `0 * * * *` (hourly at :00) | `POST /api/internal/cron/sweep-holds` | HMAC (CRON_SECRET) | Sweep stale wallet holds; triggers alert webhook on failure |
| `monthly-credit` | `0 0 1 * *` (1st of month 00:00 UTC) | `POST /api/admin/cron/monthly-credit` | Admin Bearer token | Grant monthly promo credits; triggers alert webhook on failure |

### 10.2 Coolify UI Configuration

For each job, create a cron job in Coolify:

1. Go to **Project → Cron Jobs → Create Cron Job**
2. **Name:** `calo-engine-health` / `calo-wallet-hold-sweep` / `calo-monthly-credit`
3. **Schedule:** Copy from table above (e.g., `*/5 * * * *`)
4. **Command:** Copy from `coolify-cron.json` (the `command` field)
5. **Environment Variables:** Add the variables from the `environment` section
6. **Service:** Select `calo-edge-api` (runs in the same network)

### 10.3 Environment Variables Required

| Variable | Description | Source |
|----------|-------------|--------|
| `CALO_API_BASE_URL` | Edge API base URL (internal) | `http://calo-edge-api:4000` |
| `ADMIN_TOKEN` | Admin JWT token for admin endpoints | Generate via `/api/admin/auth/token` or set in `.env` |
| `CRON_SECRET` | HMAC secret for internal cron endpoints | Same as `PAYMENT_WEBHOOK_SECRET` |
| `ENGINE_HEALTH_WEBHOOK_URL` | Webhook URL for failure alerts | Set in Coolify or `engine_config` table |

### 10.4 Authentication Details

**Admin endpoints** (`/api/admin/cron/*`):
- Require `Authorization: Bearer <admin-token>`
- Admin token is a JWT with `role: "ADMIN"` claim
- Generate via admin UI or `/api/admin/auth/token` endpoint

**Internal cron endpoints** (`/api/internal/cron/*`):
- Require HMAC signature over `${timestamp}.${body}`
- Headers: `X-Cron-Timestamp` (ms since epoch), `X-Cron-Signature` (hex HMAC-SHA256)
- Secret: `CRON_SECRET` (same as `PAYMENT_WEBHOOK_SECRET`)
- Timestamp must be within 5 minutes (300,000 ms) of server time

### 10.5 Alerting on Failure

Each Coolify cron job command includes a fallback `curl` to `ENGINE_HEALTH_WEBHOOK_URL` on failure (using `||`). This posts:
```json
{
  "alert": "cron_failed",
  "job": "engine-health",
  "error": "HTTP request failed",
  "timestamp": "2026-12-12T14:30:00.000Z"
}
```

The in-process scheduler also alerts via `alertOnFailure` wrapper in `alerting.ts` when jobs fail.

### 10.6 Validation Commands

```bash
# Test engine-health endpoint (requires admin token)
curl -X POST http://localhost:4000/api/admin/cron/engine-health \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{}'

# Test wallet-hold-sweep endpoint (requires HMAC)
TS=$(date +%s%3N)
BODY='{"maxAgeMs":3600000}'
SIG=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "$CRON_SECRET" -hex | awk '{print $2}')
curl -X POST http://localhost:4000/api/internal/cron/sweep-holds \
  -H 'Content-Type: application/json' \
  -H "X-Cron-Timestamp: $TS" \
  -H "X-Cron-Signature: $SIG" \
  -d "$BODY"

# Test monthly-credit endpoint (requires admin token)
curl -X POST http://localhost:4000/api/admin/cron/monthly-credit \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{}'
```

### 10.7 In-Process vs Coolify Cron Comparison

| Aspect | In-Process Scheduler | Coolify Cron |
|--------|---------------------|--------------|
| **Runs in** | edge-api container | Coolify platform (sidecar or separate) |
| **Survives restart** | No (resets on restart) | Yes |
| **Survives deploy** | No | Yes |
| **Drift correction** | Yes (setTimeout alignment) | N/A (cron is wall-clock) |
| **Alerting** | `alertOnFailure` wrapper | Fallback curl in command |
| **Auth** | DI context (alertContext) | Explicit headers in command |
| **Use case** | Primary scheduler | Backup / platform guarantee |

**Recommendation:** Run both. The in-process scheduler provides drift-corrected, low-latency execution. Coolify cron provides platform-level guarantee that jobs run even if the container is restarting or the in-process scheduler has a bug.

---

## 11. Related Files (Updated)

- `mw-calo/apps/edge-api/src/server.ts` — Main app, registers `/readyz`, `/startupz`
- `mw-calo/apps/edge-api/src/deep-readiness.ts` — `/readyz/deep` handler
- `mw-calo/apps/edge-api/src/server-startupz.ts` — `/startupz` handler
- `mw-calo/docker-compose.yml` — Container healthcheck + Traefik labels
- `mw-calo/coolify-cron.json` — External cron backup config
- `mw-calo/apps/edge-api/src/routes/admin-alerts.ts` — Admin cron endpoints (`/api/admin/cron/*`)
- `mw-calo/apps/edge-api/src/routes/billing-cron.ts` — Internal cron endpoint (`/api/internal/cron/sweep-holds`)
- `mw-calo/apps/edge-api/src/scheduler.ts` — In-process scheduler definitions
- `mw-calo/apps/edge-api/src/alerting.ts` — Alert webhook + `alertOnFailure` wrapper
- `mw-calo/apps/edge-api/src/monthly-credit.ts` — Monthly credit grant logic
- `mw-calo/apps/edge-api/src/engine-health.ts` — Engine health check logic