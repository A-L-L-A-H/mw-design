# Continuous Upgrade & Ecosystem Synchronization Strategy

> **Ecosystem:** `mw-design` (Provider) ⟷ `mw-mylove`, `mw-web`, `mw-corpus`, `mw-echo`, `mw-moonwitness`, `mw-web-avatar` (Consumers)  
> **Status:** Active Roadmap  
> **TaskID:** `urn:mw:work:local/repo:continuous-upgrade:W1/T01`

---

## 1. Siklus Rilis Otomatis (Automated Release Cycle)

Siklus rilis diotomatisasi sepenuhnya menggunakan **Changesets** dan **GitHub Actions** untuk memastikan setiap perubahan design tokens, primitives, atau komponen di `mw-design` ter-publish secara deterministik ke npm (`@moonwitness/ui` / `@allah/mw-design`).

### Mekanisme Rilis:
1. **Changeset Generation:** Setiap PR yang mengubah token atau komponen wajib menyertakan changeset (`bun changeset`).
2. **Release PR Pipeline:** GitHub Action memantau branch `main`. Ketika ada perubahan di `packages/`, pipeline otomatis membuat atau memperbarui PR "Version Packages" yang menaikkan versi minor/patch/major secara semver dan memperbarui `CHANGELOG.md`.
3. **Publish Pipeline:** Saat PR version di-merge ke `main`, action otomatis mem-build (`bun run build`), memverifikasi artefak, dan melakukan `npm publish --access public` menggunakan token terpusat dengan OIDC trusted publishing.

---

## 2. Sinkronisasi Consumer dari npm (Consumer Synchronization)

Consumer dari seluruh daftar di `scripts/consumers.json` mengonsumsi artefak `mw-design` melalui npm registry untuk menjaga pemisahan kepemilikan kode (decoupled repository architecture).

### Mekanisme Sinkronisasi:
1. **Automated Dependency Updates (Renovate / Dependabot):** Setiap consumer memakai Dependabot npm mingguan dengan grup `moonwitness-design-system` sehingga `@moonwitness/ui`, `@moonwitness/assets`, dan `@moonwitness/design-tokens` naik bersama dalam satu PR.
2. **Auto-Merge Patch / Minor:** Untuk update patch (`x.x.X`) dan minor (`x.X.0`), pipeline CI di consumer otomatis menjalankan test suite dan visual verification. Jika lolos, PR di-auto-merge.
3. **Breaking Change Protocol (Major):** Update major (`X.x.x`) memerlukan PR manual dengan laporan migrasi otomatis yang dihasilkan oleh parser perubahan tokens/komponen.

---

## 3. Watcher untuk Deteksi Drift (Drift Detection Watcher)

Untuk mencegah divergensi antara desain token di `mw-design` dan implementasi lokal di consumer, diterapkan cron-based/CI-based drift detector.

### Mekanisme Deteksi:
1. **Token Hashing / Manifest Sync:** `mw-design` menghasilkan `token-manifest.json` saat build. Watcher membandingkan checksum token manifest di consumer repository dengan versi terbaru di registry.
2. **Alerting Pipeline:** Jika terdeteksi *token drift* (misalnya consumer memakai nilai warna primitif keras alih-alih semantic token), pipeline CI mengeluarkan warning atau memblokir build di consumer.
3. **Automated Synchronization Script (`scripts/sync-consumers.mjs`, `scripts/sync-tokens.ts`):** `bun scripts/sync-consumers.mjs --check` dan `bun scripts/sync-tokens.ts --check` membaca daftar consumer dari `scripts/consumers.json`. Skrip memindai `package.json` di root, `apps/*`, `packages/*`, `web/`, dan `frontend/`. Jika `token-manifest.json` belum ada, watcher jatuh ke perbandingan versi `@moonwitness/design-tokens` yang terpasang/deklaratif terhadap `dist-tags.latest`. Gate CI: `bun run verify:registry` (tanpa sibling checkout) dan `bun run verify:consumers` (lokal, butuh sibling checkout).

### Upgrade Radar (Jadwal Harian)
Workflow GitHub Actions **`.github/workflows/upgrade-radar.yml`** menjalankan dua job setiap hari pukul 02:00 UTC:
1. **Provider drift** — `bun run verify:registry` memverifikasi `@moonwitness/ui`, `@moonwitness/assets`, `@moonwitness/design-tokens` lokal terhadap `dist-tags.latest` npm.
2. **Consumer drift** — `node scripts/sync-consumers.mjs --remote --check` membaca manifest consumer dari GitHub (branch `dev`) dan membandingkannya dengan npm tanpa perlu checkout sibling. Jika drift ditemukan, job membuka atau mengomentari issue `chore(deps): @moonwitness consumer drift` berlabel `moonwitness-drift`.


---

## 4. Pipeline Audit Visual Berkala (Periodic Visual Audit Pipeline)

Audit visual dilakukan secara berkala untuk menjamin kepatuhan UI terhadap standar aksesibilitas WCAG 2.2 AA dan konsistensi token.

### Komponen Pipeline:
1. **Automated Visual Regression (Playwright / Storybook Test):** Menjalankan snapshot testing setiap malam (cron GitHub Actions) dan pada setiap PR lintas ekosistem.
2. **Token Linting (`design-token-validator`):** Memastikan tidak ada komponen aplikasi yang menggunakan raw HTML elements (`<button>`, `<input>`) atau hardcoded class names di luar desain system ownership.
3. **Accessibility Audit (Axe-core):** Pemeriksaan otomatis kontras warna, aria labels, dan struktur DOM pada semua komponen bersamaan dengan rilis minor/major.

---

## 5. Version Pinning Strategy

Strategi versioning yang ketat mencegah *breaking changes* tak terduga dan memastikan stabilitas produksi lintas aplikasi ecosystem.

### Kebijakan Pinning:
1. **Consumer Dependency Range:** 
   - Semua consumer pada `scripts/consumers.json` menggunakan **caret range terkontrol** (`^x.y.z`) untuk minor/patch update otomatis, namun dikunci via lockfile (`bun.lock`).
2. **Peer Dependencies & Shared Tokens:** Primitive token packages dan core UI di-pin dengan presisi ketat untuk menghindari konflik versi React atau Tailwind.
3. **Deprecation Lifecycle:** Setiap perubahan prop atau token lama diberi anotasi `@deprecated` dengan masa tenggang minimal 1 siklus minor (2 minggu) sebelum dihapus pada rilis major berikutnya.

---
*Verified & Shipped under TaskOS W1/T01. Drift gates T03–T05: `bun run verify:registry` (CI), `bun run verify:consumers` + `bun run verify:tokens` (lokal). Upgrade Radar W1/T01–T02: daily cron `.github/workflows/upgrade-radar.yml`.*
