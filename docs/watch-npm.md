# Watcher versi npm `@moonwitness/*`

`scripts/watch-npm.mjs` membaca semua `package.json` di `mw-mylove` dan `mw-web`, membandingkan spec `@moonwitness/*` dengan dist-tag `latest` di registry npm, lalu mencatat perbedaan.

## Prinsip

- Mode default **notify-only**: tidak mengubah file. Exit `2` bila ada versi baru, `0` bila tidak ada, `1` bila ada error.
- Mode `--apply` menulis spec sederhana (`15.1.1`, `^15.1.1`, `~15.1.1`, `>=15.1.1`) ke versi `latest`.
- Spec kompleks (`^1 || ^2`, `workspace:*`, `file:...`) tidak ditulis ulang; dilaporkan `MANUAL`.
- Package di bawah `.next`, `node_modules`, `dist`, `build`, `coverage`, `.turbo` dilewati.
- State disimpan di `node_modules/.cache/watch-npm-state.json` untuk menekan notifikasi webhook berulang.
- Script hanya butuh Node 18+ (`fetch`, `AbortSignal.timeout` bila tersedia). Tidak ada dependency baru.

## Menjalankan

Dari root `mw-design`:

```powershell
node scripts/watch-npm.mjs
node scripts/watch-npm.mjs --json
node scripts/watch-npm.mjs --self-test
```

Board repo lain bila lokasinya bukan sibling `mw-design`:

```powershell
node scripts/watch-npm.mjs --root 'Z:\RZ\repository\ecosystem\A-L-L-A-H'
node scripts/watch-npm.mjs --repos 'mw-mylove,mw-web'
```

Auto-update manifest:

```powershell
node scripts/watch-npm.mjs --apply
```

Setelah `--apply`, jalankan install/test di tiap repo konsumen. Script ini sengaja tidak menyentuh lockfile dan tidak commit.

## Notifikasi webhook

```powershell
$env:WATCH_NPM_WEBHOOK_URL = 'https://example.com/hooks/moonwitness-version'
node scripts/watch-npm.mjs --json
```

Atau:

```powershell
node scripts/watch-npm.mjs --webhook 'https://example.com/hooks/moonwitness-version'
```

Payload JSON dikirim hanya untuk versi yang belum pernah dinotifikasi menurut state. Karena state ditulis setelah pengiriman sukses, webhook gagal akan dicoba lagi pada run berikutnya.

## Penjadwalan berkala

### Windows Task Scheduler

Jalankan cek tiap 30 menit:

```powershell
$action = New-ScheduledTaskAction -Execute 'node.exe' `
  -Argument 'Z:\RZ\repository\ecosystem\A-L-L-A-H\mw-design\scripts\watch-npm.mjs --json' `
  -WorkingDirectory 'Z:\RZ\repository\ecosystem\A-L-L-A-H\mw-design'
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 30) -RepetitionDuration (New-TimeSpan -Days 3650)
Register-ScheduledTask -TaskName 'mw-watch-npm' -Action $action -Trigger $trigger -Force
```

Hapus:

```powershell
Unregister-ScheduledTask -TaskName 'mw-watch-npm' -Confirm:$false
```

### Cron Linux/macOS

```cron
*/30 * * * * cd /path/to/mw-design && /usr/bin/node scripts/watch-npm.mjs --json >> /var/log/watch-npm.log 2>&1
```

### GitHub Actions

Buat workflow terjadwal di repo konsumen atau orkestrasi; contoh minimal:

```yaml
name: watch-npm
on:
  schedule:
    - cron: '*/30 * * * *'
  workflow_dispatch:
jobs:
  watch:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: node scripts/watch-npm.mjs --json
```

Catatan: GitHub Actions tidak akan melihat sibling repo `mw-mylove` dan `mw-web` kecuali keduanya di-checkout dengan `actions/checkout` tambahan. Untuk deployment lintas-repo, pakai Task Scheduler/cron atau checkout ke path sibling yang eksplisit.

## Exit code

| Code | Arti |
|---|---|
| `0` | Tidak ada versi baru |
| `1` | Ada error (repo hilang, JSON invalid, registry/webhook gagal) |
| `2` | Ada versi baru belum diterapkan |

Mode `--apply` mengembalikan `0` setelah semua spec sederhana berhasil ditulis, atau `2` bila masih ada spec `MANUAL`.
