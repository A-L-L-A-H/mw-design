# A-L-L-A-H.COM — Empire of Light: Grand Mega-Wave Roadmap (MW5–MW10)

Peta jalan evolusi jangka panjang skala ekosistem (**6 Mega-Wave: MW5 hingga MW10**) untuk mengangkat **A-L-L-A-H.COM — Empire of Light** dari aplikasi satu pintu operasional (MW1–MW4) menjadi platform kreasi, riset, komunitas, kecerdasan AI, mobile PWA, dan distribusi SDK desain yang matang, terpadu, serta tetap berjalan penuh secara *local-first* di browser tanpa beban infrastruktur database eksternal.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Keempat arah strategis jangka panjang berikut telah dikonfirmasi melalui sesi wawancara dan menjadi fondasi utama cetak biru **MW5–MW10**.

- **Strategi Penyimpanan & Autentikasi (Terkonfirmasi)**: **Tetap lokal di browser (*Local-First*)** dengan fokus penuh pada ekspansi kedalaman UI, interaksi, dan keandalan data—memperluas *Fake DB* saat ini menjadi **Local Engine v2** berversi dengan migrasi skema otomatis, ekspor/impor cadangan JSON tervalidasi, serta sesi SSO/RBAC persisten.
- **Kedalaman 9 Dunia (Terkonfirmasi)**: Mengubah kesembilan dunia (`01`–`09`) dari daftar kartu seragam menjadi **9 Modul Interaktif Khas Domain** secara bertahap (Batch I di **MW6** untuk Dunia `01`–`05`, Batch II di **MW7** untuk Dunia `06`–`09`) tanpa memecah konsistensi satu pintu.
- **5 Pilar Kapabilitas Ekosistem (Terkonfirmasi)**: Seluruh pilar prioritas diakomodasi dalam gelombang terpisah agar setiap pilar kuat dulu sebelum menyatu:
  1. Pencarian Global (`Cmd+K`), *deep-link* konten spesifik, dan Pusat Notifikasi lintas modul.
  2. Bilingual penuh **EN/ID** lintas seluruh layar dan optimalisasi **Mobile-First PWA** (dapat diinstal & berjalan *offline*).
  3. Asisten **AI** untuk riset dunia, penulisan manuskrip, dan triase moderasi Admin (berbasis rute proxy server aman).
  4. **Analitik Operasional Admin**, ekspor laporan (JSON/CSV), dan pengerasan keamanan/privasi data.
  5. Kesiapan distribusi **SDK `@moonwitness/ui`** siap pakai bagi developer eksternal dengan konstitusi kualitas yang diperluas.
- **Ritme Eksekusi (Terkonfirmasi)**: **6 Mega-Wave berurutan (MW5–MW10)**.

> [!NOTE]
> **Gerbang Eksekusi Bertahap**: Karena skala **MW5–MW10** mencakup enam gelombang ekosistem besar, setelah rencana ini disetujui kita dapat mengeksekusinya secara disiplin **per Mega-Wave** (dimulai dari **MW5** sebagai tulang punggung penghubung lintas modul, atau berlanjut berurutan sesuai konfirmasi Anda di setiap gerbang verifikasi) agar kualitas visual, unit test, dan uji browser tetap 100% terjaga tanpa regresi.

---

## 1. Overview & Core Concept

### Hasil Audit Mendalam Pasca MW1–MW4 (Mengapa MW5–MW10 Dibutuhkan)
Fondasi MW1–MW4 berhasil menyatukan Portal, 9 Workspace, Community, Admin, dan DOCS ke dalam satu pintu dengan 70 komponen UI tersertifikasi PixelFX, 903 aset terverifikasi, dan 7 hukum *Constitution Guard*. Namun, audit arsitektur menyeluruh menyingkap **5 celah struktural** yang menjadi target presisi **MW5–MW10**:

1. **Keseragaman Berlebih di 9 Dunia**: Seluruh dunia (`01`–`08`) saat ini berbagi satu pola kartu & formulir yang identik (hanya Dunia `09` yang memiliki formulir laporan sipil khusus). Identitas unik tiap dunia belum tercermin dalam mekanik kerja nyatanya.
2. **Utilitas Global Masih Terpisah-pisah**: Toggle bahasa `EN/ID` saat ini hanya hidup lokal di Hero Portal (tidak menerjemahkan Workspace, Community, atau Admin); Pencarian Global hanya memindai nama dunia dan DOCS (belum mengindeks 36+ entri dunia, posting komunitas, dan profil); dan rute URL berhenti di tingkat dunia (`#world/moonwitness`) tanpa *deep-link* ke item atau utas diskusi spesifik.
3. **Belum Ada Lingkar Umpan Balik Aktif & Mobile Ergonomi**: Ketika Admin menyetujui laporan atau seseorang membalas utas diskusi, pengguna belum menerima notifikasi terpusat. Selain itu, tata letak belum dioptimalkan untuk genggaman satu tangan di ponsel maupun instalasi **PWA *offline***.
4. **Ketiadaan Lapisan Kecerdasan & Analitik Tren**: Penulis di *Human-Pen*, peneliti di *Sin Can* / *Sidra*, serta moderator Admin masih melakukan sintesis teks dan triase laporan sepenuhnya manual, sementara Admin Dashboard baru menampilkan 4 angka KPI ringkas tanpa grafik tren, distribusi per dunia, atau paket ekspor laporan.
5. **Kesenjangan Konsumsi Developer Eksternal**: Pustaka `@moonwitness/ui` sudah lulus audit internal, namun belum memiliki halaman *Quickstart* interaktif, generator tema/token sekali salin yang teruji lintas skenario, serta aturan *Constitution Guard* untuk aksesibilitas dan i18n.

### Visi Ekosistem & Persona Pengguna
- **Warga & Pembelajar (*Explorer*)**: Menemukan konten apa saja dalam hitungan detik lewat `Cmd+K`, membuka *deep-link* yang dibagikan teman, membaca dalam Bahasa Indonesia atau Inggris secara konsisten, serta memasang Empire di layar utama ponsel sebagai PWA yang tetap lancar saat *offline*.
- **Kreator & Peneliti (*Creator*)**: Bekerja di studio khas masing-masing dunia (garis waktu bukti, editor manuskrip layar terbelah, graf pohon pengetahuan, kanvas stiker, papan misi) dibantu asisten riset & sunting AI terpadu.
- **Operator & Moderator (*Super Admin*)**: Mengawasi kesehatan ekosistem lewat grafik analitik nyata, memproses antrean moderasi dengan rekomendasi triase AI, mengunduh laporan audit CSV/JSON, serta mencadangkan atau memulihkan seluruh snapshot data lokal dengan aman.
- **Developer Eksternal (*SDK Consumer*)**: Memasang `@moonwitness/ui` dengan satu impor CSS dan satu provider tanpa konfigurasi berbelit, lengkap dengan dokumentasi terpadu dan garansi kualitas terotomatisasi.

---

## 2. User Experience & Visual Design

### Perjalanan Pengguna Lintas 6 Mega-Wave
1. **Navigasi Instan & Kesadaran Real-Time (MW5)**: Dari layar mana pun, pengguna menekan `Cmd/Ctrl + K` (atau ikon cari di bilah atas) untuk membuka **Empire Command Palette** yang mencari lintas 9 Dunia, seluruh Entri Dunia, Diskusi Komunitas, Profil, dan DOCS—lalu langsung melompat ke tampilan detail (*deep-link* `#world/<id>/item/<itemId>` atau `#community/post/<postId>`). Panel **Pusat Notifikasi** mencatat balasan komentar, perubahan status moderasi, dan pembaruan dunia yang diikuti dengan penanda belum dibaca yang akurat.
2. **Pengalaman Studio Khas di 9 Dunia (MW6 & MW7)**:
   - **01 MoonWitness**: *Evidence Timeline & Witness Chronicle* — tampilan kronologi vertikal dengan pin bukti, filter era/tingkat verifikasi, dan mode inspeksi perbandingan.
   - **02 Arsy**: *Signal & Broadcast Deck* — konsol saluran frekuensi dengan antrean siaran terjadwal, pratinjau audio sintesis/transkrip, dan penanda siaran langsung.
   - **03 Human-Pen**: *Split-Pane Manuscript Studio* — editor penulisan berstruktur (Markdown + pratinjau langsung + penghitung kata/estimasi baca + status draf/terbit).
   - **04 Sidra**: *Interactive Knowledge Tree Explorer* — peta simpul pengetahuan berhierarki (akar → cabang → ranting) yang dapat diklik untuk menelusuri relasi antar konsep.
   - **05 RockSoul DX**: *Quest Board & XP Forge* — papan misi interaktif dengan tahapan progres, penyelesaian misi yang menambah XP & level profil lokal, serta klaim lencana pencapaian.
   - **06 Crayon**: *Sticker & Poster Canvas Studio* — kanvas kolase kreatif memakai paket stiker resmi Empire (`@moonwitness/assets`), pengaturan lapisan/teks, dan ekspor poster PNG langsung dari browser.
   - **07 Sin Can**: *Canon & Reference Study Workbench* — layar baca dua kolom (teks rujukan + catatan tafsir/anotasi pribadi yang terhubung ke markah pengguna).
   - **08 Mythos**: *Lore & Symbol Codex* — indeks arsip simbol dengan matriks relasi antar entri, asal-usul, dan perbandingan lintas legenda.
   - **09 Angel With Shotgun**: *Civic Protection Case Board* — papan kasus keadilan berkolom (*Laporan Baru → Investigasi → Keputusan Terverifikasi*) yang tersinkron langsung dua arah dengan Antrean Moderasi Admin.
3. **Bilingual EN/ID & Genggaman Mobile PWA (MW8)**: Satu sakelar bahasa `EN | ID` di bilah navigasi (tersimpan persisten) langsung mengganti seluruh label UI, navigasi, validasi, dan status lintas 5 modul tanpa memuat ulang halaman. Pada layar ponsel (`375px–430px`), navigasi beralih ke **Bottom Tab Bar** di zona ibu jari bawah dengan tombol **Install App** terpasang di UI (dan panduan langkah Safari untuk iOS) serta banner halus saat perangkat berada dalam mode *offline*.
4. **Asisten AI Kontekstual (MW9)**: Tombol **AI Assist** muncul kontekstual tepat di tempat kerja—ringkas & bandingkan referensi di *Sin Can* / *Sidra*, bantu kerangka & sunting naskah di *Human-Pen* / *MoonWitness*, serta kartu **AI Triage Summary** di Antrean Moderasi Admin (menampilkan rekomendasi tingkat risiko & alasan terstruktur yang tetap memerlukan keputusan akhir manusia).
5. **Analitik Admin, Keamanan & SDK Developer (MW10)**: Tab **Analytics & Insights** di Admin menampilkan grafik tren aktivitas per dunia, tingkat penyelesaian moderasi, dan rasio peran yang dihitung 100% dari data aktual; ditambah tombol ekspor CSV/JSON, pemeriksaan integritas data impor, dan hub **SDK Quickstart** di DOCS.

### Identitas Visual, Ergonomi & Disiplin Desain
- **Bahasa Visual Empire of Light Terkunci Token**: Seluruh permukaan tetap berpegang pada tema gelap obsidian (`--mw-ink`), aksen kuning elektrik untuk CTA utama, sian untuk fokus/navigasi teknis, magenta untuk energi/peringatan, dan teks kontras tinggi ($\ge 4.5:1$) dengan distribusi warna terkendali **60% kanvas netral · 30% permukaan struktural · 10% aksen fungsional**. Nol warna mentah di CSS maupun TSX.
- **Disiplin Tata Letak SaaS & Konsol (MW6, MW7, MW10)**:
  - Sidebar navigasi desktop konsisten ($240\text{px}$–$260\text{px}$) + header breadcrumb kontekstual + area kerja satu tingkat elevasi (larangan keras menumpuk kartu di dalam kartu).
  - Tabel dan metrik analitik menggunakan baris rapat ($36\text{px}$–$44\text{px}$), perataan kanan untuk angka, serta **angka tabular** (`font-variant-numeric: tabular-nums`) pada seluruh statistik, XP, jumlah anggota, dan stempel waktu.
- **Ergonomi Mobile-First & PWA (MW8)**:
  - Target sentuh minimum **$44 \times 44\text{px}$** ($48\text{px}$ untuk CTA utama) di seluruh kontrol interaktif mobile.
  - **Batas 15% Sticky Surface**: Gabungan tinggi bilah atas + tab navigasi bawah di layar mobile tidak pernah melebihi 15% tinggi layar agar $\ge 85\%$ ruang tetap terbuka bagi konten.
  - Tata letak mobile meluas mulus menjadi grid multi-kolom penuh pada desktop `1440px` tanpa pernah terjebak menjadi kolom sempit di tengah layar.
- **Zero-Pill & Anti-Clutter**: Metadata statis (penulis, waktu, kategori, nama dunia) tetap dirender sebagai teks bersih berpemisah `·`; tidak ada skor fabrikasi atau ticker palsu; setiap umpan balik interaksi rutin tuntas dalam $\le 200\text{ms}$ hanya lewat properti kompositor (`transform`, `opacity`).

---

## 3. Key Product Decisions & Trade-Offs

- **Keputusan 1 — Evolusi Penyimpanan Lokal v2 (*Local-First*) dengan Cadangan JSON Tervalidasi**
  - *Pendekatan Terpilih*: Mempertahankan arsitektur lokal browser (diperluas ke skema `mw.empire.fake-db.v2` dengan migrasi otomatis dari `v1`, dukungan penyimpanan media kanvas *Crayon* lewat IndexedDB agar tidak membebani kuota `localStorage`, serta fitur **Export / Import Snapshot JSON** tervalidasi).
  - *Alasan*: Memberikan kecepatan pengembangan UI tertinggi, nol biaya/konfigurasi server database, berjalan 100% *offline* bersama PWA, dan tetap memungkinkan pengguna memindahkan atau mencadangkan seluruh data Empire antar perangkat.
  - *Alternatif yang Dipertimbangkan*: Migrasi ke Firestore atau Cloud SQL sekarang (ditunda sesuai pilihan Anda agar fokus penuh pada kedalaman produk UI dan 9 Dunia).

- **Keputusan 2 — Pemecahan 9 Modul Dunia Menjadi 2 Gelombang Berimbang (MW6 & MW7)**
  - *Pendekatan Terpilih*: Membangun modul khusus untuk Dunia `01`–`05` di **MW6** dan Dunia `06`–`09` di **MW7**, semuanya terpasang di dalam kerangka *World Workspace Shell* yang sama dengan tampilan Detail/Permalink terpadu.
  - *Alasan*: Memberi ruang rekayasa mendalam untuk setiap mekanik unik (seperti graf pohon *Sidra*, editor terbelah *Human-Pen*, dan kanvas stiker *Crayon*) sehingga tidak berubah menjadi 9 fitur dangkal yang terburu-buru.
  - *Alternatif yang Dipertimbangkan*: Mengerjakan 9 mesin berbeda sekaligus dalam satu gelombang (ditolak karena risiko regresi visual dan lonjakan kompleksitas terlalu tinggi).

- **Keputusan 3 — Arsitektur AI Melalui Proxy Server `/api/ai/*` dengan Model `gemini-4-hydrogen`**
  - *Pendekatan Terpilih*: Menyediakan lapisan server ringan khusus endpoint `/api/ai/*` menggunakan SDK resmi `@google/genai` dengan model **`gemini-4-hydrogen`** (untuk riset lintas dunia, asisten sunting tulisan, dan triase moderasi berformat JSON terstruktur lewat `responseSchema`). Seluruh kredensial API tetap tersimpan aman di sisi server tanpa pernah muncul di kode browser ataupun formulir UI.
  - *Alasan*: `gemini-4-hydrogen` cepat, hemat latensi, mendukung penalaran adaptif (`ThinkingLevel`) serta keluaran JSON terstruktur, dan langsung siap pakai tanpa membebani pengguna dengan pengaturan kunci API manual. Setiap galat jaringan/kuota diteruskan secara jujur ke UI tanpa hasil tiruan.
  - *Alternatif yang Dipertimbangkan*: Memanggil AI langsung dari browser atau memakai respons simulasi statis (ditolak karena melanggar batas keamanan kredensial dan menurunkan keaslian fitur AI).

- **Keputusan 4 — PWA Native Vite (`vite-plugin-pwa`) + Bilingual Terpusat**
  - *Pendekatan Terpilih*: Menggunakan `vite-plugin-pwa` dengan *Web App Manifest* lengkap (`id`, `short_name` $\le 12$ karakter, ikon `192x192`, `512x512`, *maskable* berzona aman 15%, serta `apple-touch-icon.png` 180px), tombol **Install App** terpasang di UI (tersembunyi otomatis saat sudah dalam mode `standalone`), dan kamus terjemahan **EN/ID** terpusat yang diverifikasi oleh hukum *Constitution Guard* baru.
  - *Alasan*: Menjadikan Empire of Light benar-benar terasa seperti aplikasi *native* lintas perangkat sekaligus menuntaskan ketidakkonsistenan bahasa di seluruh layar.

- **Keputusan 5 — Penguatan Konstitusi Kualitas (Hukum 8–10) untuk Skala SDK**
  - *Pendekatan Terpilih*: Memperluas *Constitution Guard* otomatis dari 7 hukum menjadi **10 Hukum**: menambahkan **Hukum 8 (Paritas Kamus EN/ID)**, **Hukum 9 (Keamanan Sanitasi & Batas Kredensial)**, dan **Hukum 10 (Verifikasi Paket Konsumen `@moonwitness/ui`)**.
  - *Alasan*: Memastikan pertumbuhan skala dari 4 Mega-Wave ke 10 Mega-Wave tetap konsisten tanpa ada komponen "belang", teks belum diterjemahkan, atau celah keamanan.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Diagram Arsitektur Ekosistem (MW5–MW10)

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│                 EMPIRE OF LIGHT — ECOSYSTEM SINGLE-DOOR SHELL                    │
│  Deep-Link Router: #portal │ #world/<id>[/item/<id>] │ #community[/post/<id>]    │
│                    #admin/<tab> │ #docs[/<section>]                              │
│  Global Overlays : Cmd+K Command Palette │ Notification Drawer │ Auth SSO Modal  │
│  Global Providers: MoonWitnessProvider + I18nProvider (EN/ID) + PWAInstallHook   │
└──────────┬──────────────────┬──────────────────┬─────────────────┬───────────────┘
           │                  │                  │                 │
           ▼                  ▼                  ▼                 ▼
┌───────────────────┐ ┌──────────────────┐ ┌──────────────┐ ┌──────────────────────┐
│  9 WORLD STUDIOS  │ │  COMMUNITY APP   │ │ ADMIN CONSOLE│ │ DOCS & SDK PORTAL    │
│ 01 Timeline       │ │ Feed + Deep-Link │ │ Live KPIs    │ │ 70 UI Components     │
│ 02 Broadcast Deck │ │ Threaded Reply   │ │ Trend Charts │ │ PixelFX Studio       │
│ 03 Markdown Desk  │ │ Profile + XP     │ │ User & World │ │ Quickstart & Tokens  │
│ 04 Knowledge Tree │ │ Bookmarks & Bell │ │ AI Triage    │ │ Consumer Pack Verify │
│ 05 Quest/XP Forge │ └────────┬─────────┘ │ CSV/JSON Exp │ └──────────────────────┘
│ 06 Crayon Canvas  │          │           │ Backup/Audit │
│ 07 Canon Reader   │          │           └──────┬───────┘
│ 08 Mythos Codex   │          │                  │
│ 09 Justice Board  │          │                  │
└─────────┬─────────┘          │                  │
          └────────────────────┴──────────────────┘
                               │
          ┌────────────────────┴─────────────────────┐
          ▼                                          ▼
┌────────────────────────────────────┐   ┌─────────────────────────────────────────┐
│ LOCAL-FIRST DATA ENGINE v2         │   │ SERVER-SIDE AI PROXY (/api/ai/*) [MW9]  │
│ • localStorage (Schema v2 + Mig.)  │   │ • @google/genai (gemini-4-hydrogen)     │
│ • IndexedDB (Crayon Canvas Media)  │   │ • /api/ai/research  (World Synthesis)   │
│ • Validated JSON Backup / Restore  │   │ • /api/ai/compose   (Manuscript Assist) │
│ • Event Bus -> Notifications + XP  │   │ • /api/ai/triage    (Moderation JSON)   │
│ • Pure TS Logic (node:test suite)  │   │ • Keys strictly in process.env          │
└────────────────────────────────────┘   └─────────────────────────────────────────┘
```

### Evolusi Model Data & State (*Local Engine v2*)
- **Migrasi Skema Tanpa Kehilangan Data (`v1 -> v2`)**: Saat pengguna lama membuka versi baru, mesin migrasi murni secara otomatis memutakhirkan data `mw.empire.fake-db.v1` ke `v2` dengan menambahkan struktur baru sambil mempertahankan seluruh entri, pengguna, dan sesi yang sudah ada.
- **Entitas Baru di `v2`**:
  - `notifications`: Daftar notifikasi lintas modul (`id`, `userId`, `type`, `titleKey`, `targetRoute`, `read`, `createdAt`).
  - `worldPayloads`: Data terstruktur khusus tiap studio dunia (`timelineMeta`, `broadcastSchedule`, `markdownDraft`, `treeParentId`, `questSteps`, `canvasLayers`, `canonCitations`, `symbolRelations`, `caseStage`).
  - `userProgress`: Poin XP, level, misi selesai (*RockSoul DX*), dan anotasi bacaan pribadi (*Sin Can*).
  - `preferences`: Pilihan bahasa (`en` | `id`), status PWA/banner, dan preferensi tampilan per pengguna.
- **Media Kanvas di IndexedDB**: Poster dan komposisi grafis dari *Crayon Studio* (Dunia `06`) disimpan di IndexedDB browser agar kuota `localStorage` tetap lega dan performa tetap instan.

### Jaminan Keamanan & Privasi Data (*Verified Safeguards*)
- **Isolasi Kredensial AI di Server**: Kunci API Gemini hanya dibaca pada sisi server (`process.env.GEMINI_API_KEY`) melalui rute `/api/ai/*` dengan pembatasan panjang input dan validasi isi permintaan; tidak ada kredensial yang dikirim ke browser ataupun UI input kunci API.
- **Rendering Aman & Sanitasi Tautan**: Seluruh konten buatan pengguna (manuskrip Markdown *Human-Pen*, komentar Community, deskripsi Dunia, dan hasil riset AI) dirender melalui pengikatan React yang aman tanpa injeksi HTML mentah, serta memblokir skema tautan berbahaya (`javascript:`, `data:`).
- **Validasi Skema Cadangan JSON**: Fitur *Import Snapshot* di Admin memvalidasi struktur, tipe data, ukuran berkas, dan batas jumlah rekaman secara ketat sebelum mengganti state lokal—jika berkas rusak atau tidak valid, sistem menolak impor dengan pesan galat yang jelas tanpa merusak data aktif.

### Peta Eksekusi 6 Mega-Wave (MW5–MW10) & Gerbang Verifikasi (DoD)

| Mega-Wave | Judul & Fokus Utama | Ruang Lingkup Fitur & Handler Interaktif Wajib Hidup | Gerbang Verifikasi (Definition of Done) |
| :--- | :--- | :--- | :--- |
| **MW5** | **Cross-Empire Core & Local Engine v2** | Skema `v2` + migrasi otomatis dari `v1`; **Global `Cmd+K` Command Palette** yang mengindeks 9 Dunia + 36+ Entri + Post + User + DOCS; **Deep-Link Permalink** (`#world/<id>/item/<itemId>`, `#community/post/<postId>`) dengan tampilan detail & tombol salin tautan; **Pusat Notifikasi** real-time (balasan, moderasi, aktivitas dunia); serta **Backup & Restore JSON** tervalidasi di Admin. | Unit test migrasi `v1->v2`, pencari lintas entitas, deep-link parser, dan validasi import JSON 100% hijau; uji browser memverifikasi alur `Cmd+K` -> detail -> notifikasi terbaca. |
| **MW6** | **9 Worlds Signature Engines — Batch I (01–05)** | Membangun 5 modul domain interaktif nyata: **01 MoonWitness** (*Evidence Timeline* & filter verifikasi), **02 Arsy** (*Broadcast Schedule & Signal Deck*), **03 Human-Pen** (*Split-Pane Markdown Manuscript Studio* + metrik kata/waktu baca), **04 Sidra** (*Interactive Knowledge Tree Explorer* dengan simpul induk-anak), dan **05 RockSoul DX** (*Quest Board* dengan progres langkah & sistem XP/Level tersimpan di profil). | Kelima studio Dunia `01`–`05` memiliki interaksi domain penuh yang tersimpan persisten ke Local Engine v2, lulus unit test logika murni, dan lolos inspeksi visual desktop tanpa tumpang tindih. |
| **MW7** | **9 Worlds Signature Engines — Batch II (06–09)** | Membangun 4 modul domain interaktif lanjutan: **06 Crayon** (*Sticker & Poster Canvas Composer* memakai aset stiker resmi + ekspor PNG + penyimpanan IndexedDB), **07 Sin Can** (*Canon & Reference Study Workbench* dua kolom + catatan anotasi pribadi), **08 Mythos** (*Lore & Symbol Codex* dengan peta relasi antar simbol), dan **09 Angel With Shotgun** (*Civic Case Board* 3-tahap yang tersinkron 2-arah dengan Antrean Moderasi Admin). | Seluruh 9 Dunia (`01`–`09`) kini memiliki identitas fungsional khas; ekspor PNG *Crayon* & sinkronisasi 2-arah Dunia 09 ↔ Admin terverifikasi di browser nyata. |
| **MW8** | **Bilingual EN/ID & Mobile-First PWA** | Konteks **I18n terpusat (`EN` / `ID`)** mencakup Portal, 9 Dunia, Community, Admin, Auth, Command Palette, dan Notifikasi (persisten); tata letak responsif mobile (`375px–430px`) dengan **Bottom Tab Bar**, target sentuh $\ge 44\text{px}$, dan batas *sticky* $\le 15\%$; integrasi **`vite-plugin-pwa`** lengkap (*manifest*, ikon `192`/`512` + *maskable* + `apple-touch-icon.png`, *service worker* cache *offline*, banner status *offline*, serta tombol **Install App** + panduan iOS). | Verifikasi viewport mobile `390x844` dan desktop `1440x900` dengan 0 overflow; pergantian EN↔ID mengubah 100% antarmuka; manifest & service worker aktif tanpa error konsol. |
| **MW9** | **Empire AI Co-Pilot & Smart Moderation** | Menambahkan rute proxy server `/api/ai/*` berbasis `@google/genai` (`gemini-4-hydrogen`, header telemetri resmi, metadata kapabilitas server) untuk 3 alur kerja nyata: **Research Synthesizer** (Dunia `01`/`04`/`07`/`08`), **Manuscript Co-Writer & Translator** (Dunia `03` & Composer Community), dan **Admin Moderation AI Triage** (ringkasan risiko & rekomendasi JSON terstruktur tetap dengan persetujuan akhir manusia). Dilengkapi state loading, pembatalan, dan penanganan galat transparan. | Tidak ada impor `@google/genai` atau kunci API di bundel klien; ketiga endpoint `/api/ai/*` teruji respons sukses & galat; hasil AI dapat langsung disisipkan ke editor atau dipakai moderator. |
| **MW10** | **Admin Analytics, Security Hardening & SDK Release** | Tab **Analytics & Insights** di Admin (grafik distribusi konten 9 Dunia, tren posting & penyelesaian moderasi, komposisi peran dari data nyata) + **Export CSV/JSON** laporan audit; pengerasan sanitasi input/URL/impor; halaman **SDK Quickstart & Consumer Guide** di DOCS; serta perluasan **Constitution Guard** menjadi **10 Hukum Otomatis** (termasuk paritas kamus EN/ID, audit keamanan batas kredensial, dan lulus `verify:pack`). | `compile_applet`, `lint_applet` (10/10 hukum hijau), seluruh suite unit test + Vitest + Asset QA + consumer pack verification lulus 100%, serta verifikasi browser lintas desktop & mobile bebas error. |
