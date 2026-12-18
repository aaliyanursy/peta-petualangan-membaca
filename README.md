# Peta Petualangan Membaca

Bahan ajar digital interaktif Bahasa Indonesia untuk SD kelas II (model CIRC, pendekatan *deep learning*: Mindful, Meaningful, Joyful). Satu laptop dipakai bersama oleh satu kelompok berisi 4–5 siswa, didampingi guru.

Sumber rancangan: [docs/source/bahan-ajar.pdf](docs/source/bahan-ajar.pdf).

## Menjalankan

```bash
npm install        # sekali saja (butuh internet)
npm run dev        # mode pengembangan: http://localhost:5173
npm run build      # build produksi ke folder dist/
npm run preview    # mencoba hasil build: http://localhost:4173
```

Pemeriksaan:

```bash
npm run lint
npm run test
npm run build
```

## Memakai di kelas tanpa internet

Setelah `npm run build`, folder `dist/` berisi seluruh aplikasi (kode, font Nunito, ikon, ilustrasi). Tidak ada permintaan ke CDN, API, atau layanan luar. Salin proyek (atau folder `dist/`) ke laptop sekolah lalu jalankan `npm run preview` atau server statis lokal apa pun. Aplikasi memakai *hash routing* (`#/peta`) sehingga tidak butuh konfigurasi rewrite. Catatan: membuka `dist/index.html` langsung lewat `file://` tidak didukung browser untuk modul JavaScript.

## Deploy ke GitHub Pages

Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) menjalankan lint, test, dan build, lalu menerbitkan `dist/` ke GitHub Pages setiap push ke `main`.

1. Buat repository di GitHub dan push proyek ini ke branch `main`.
2. Di repository: **Settings → Pages → Source: GitHub Actions**.
3. Aplikasi tersedia di `https://<username>.github.io/<nama-repo>/`.

Tidak perlu mengubah konfigurasi: `base: "./"` dan hash routing membuat aplikasi berjalan di subfolder GitHub Pages.

## Alur (storyboard revisi "STORYBOARD RAHIMA ALIYA")

L-01 Pembuka (maskot pemandu → Mulai → Nama Siswa/Kelompok → Lanjut, identitas pengembang) → L-02 Peta Petualangan ("Halo, [Nama]!") ↔ Petunjuk & Informasi (cara bermain, kerja kelompok, suara, menjawab, CP/TP/ITP, profil) → L-04 Pos 1 → L-05 Pos 2 → L-06 Pos 3 (tiap pos: pembahasan pemandu dulu, lalu Mulai Misi) → L-07 Pos 4 (bercerita dengan suara atau tulisan → Kirim Cerita, Kuis Evaluasi Akhir, perasaan, Lihat Skor & Selesai) → L-08 Sertifikat (skor ≥ 70) atau L-09 Pop-up Remedial (skor < 70: Ulang Kuis / Ulang Materi). Identitas situs dan profil pemilik diatur di `src/config/siteConfig.ts`. Revisi klien: lihat `CLIENT_REVISION.md`.

## Data

Progres disimpan hanya di `localStorage` perangkat (key `peta-petualangan:session`, `schemaVersion: 1`). Hanya nama panggilan yang diminta. Tidak ada backend, akun, atau pengiriman data.

## Dokumentasi

- [docs/CONTENT_STATUS.md](docs/CONTENT_STATUS.md) — daftar materi dan keputusan pembelajaran.
- [docs/ASSET_MANIFEST.md](docs/ASSET_MANIFEST.md) — daftar audio (suara Indonesia) & ilustrasi, dan cara membuatnya ulang.
- [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) — struktur kode, state, audio, keputusan teknis.
- [docs/TEST_PLAN.md](docs/TEST_PLAN.md) — pemetaan TC-001…TC-018 ke pengujian otomatis/manual.
