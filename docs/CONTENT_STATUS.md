# Status Konten

**Keputusan pemilik proyek (29 November 2026):** seluruh materi dipakai sekali jadi sebagai versi final. Semua item berstatus `approved`, dan lencana “Materi draf” dihapus dari tampilan. Jika materi diubah, edit file di `src/data/` — komponen tidak perlu disentuh.

| Area | Isi | Sumber | File |
|---|---|---|---|
| Cover | Judul, subjudul, tombol “Mulai” | Storyboard | `src/data/journey.ts` |
| Kelompok | Ajakan “Ayo duduk bersama kelompokmu!…”, aturan kerja sama, saran peran | Storyboard + disusun pengembang | `src/data/journey.ts` |
| Peta | Instruksi pilih pos, CP & TP | Storyboard, bagian B | `src/data/journey.ts` |
| Pos 1 | Vokal a, i, u, e, o; huruf mirip b, d, p, q; bunyi ng, ny; deskripsi bentuk; 7 soal Latihan Bunyi | Indikator & storyboard + disusun pengembang | `src/data/station1.ts` |
| Pos 2 | ba-ju, cu-ci, nga-ji, nya-pu, se-hat (ejaan bahan ajar); petunjuk makna; Misi Kata (rangkai 5 kata) | Bahan ajar + disusun pengembang | `src/data/station2.ts` |
| Pos 3 | Cerita “Rumah Sehat Dina” (4 kalimat), kosakata sulit, 3 soal cerita, 3 langkah diskusi CIRC (storyboard) | Disusun pengembang (bahan ajar tidak memuat naskah cerita) | `src/data/station3.ts` |
| Pos 4 | 4 kejadian cerita (bantuan cerita ulang), **rubrik cerita ulang (`draft`)**, 5 soal Kuis Evaluasi Akhir, label perasaan | Storyboard + disusun pengembang | `src/data/station4.ts` |
| Sertifikat & Remedial | Teks sertifikat “Petualang Membaca Hebat”, pesan remedial | Storyboard L-08/L-09 | `src/data/journey.ts` |
| Naskah pemandu | Seluruh dialog maskot | Storyboard revisi | `src/data/narration.json` |
| Profil pemilik | Nama tampilan & NIM (dari pemilik, tampil di halaman depan & tab Profil); peran, bio, foto, institusi = `null` (belum diberikan → disembunyikan) | Nama dari pemilik | `src/config/siteConfig.ts` |
| Petunjuk & Informasi | Petunjuk siswa: cara bermain, kerja kelompok, suara, menjawab; keterangan faktual bahan ajar | Disusun pengembang (CR-02) | `src/data/journey.ts` |
| Audio | 57 klip TTS Bahasa Indonesia (sementara, menunggu rekaman anak) | `scripts/generate-audio.py`, `docs/RECORDING_LIST.md` | `public/audio/` |
| Gambar | 9 ilustrasi SVG | `scripts/make-illustrations.mjs` | `public/assets/learning/` |

## Keputusan yang memengaruhi pembelajaran (storyboard revisi)

1. **Naskah pemandu** (sapaan, pembahasan tiap pos, umpan balik benar/salah, arahan skor, sertifikat, remedial) disalin dari storyboard revisi ke `src/data/narration.json` — satu sumber untuk teks layar dan audio.
2. **Misi wajib per pos:** Pos 1 Misi Bunyi, Pos 2 Misi Kata (merangkai 5 kata), Pos 3 Misi Cerita, Pos 4 cerita ulang + kuis evaluasi (skor ≥ 70) + pilih perasaan. Kuis Pos 1–3 boleh dicoba ulang tanpa batas.
3. **Misi Menceritakan Kembali (CR-10):** kelompok bercerita dengan suara (**Mulai Bercerita**, pengenalan suara peramban `id-ID`) atau menulis. Teks bisa diperbaiki, lalu **Kirim Cerita** memeriksanya dengan pencocokan kata kunci lokal (bukan AI). Rubrik `RETELL_RUBRIC` berstatus **draft**: lolos bila menyebut ≥ 3 dari 4 ide cerita (bangun pagi; cuci tangan/sabun; ibu menyapu halaman; membantu ibu/rumah sehat) dan ≥ 4 kata. Umpan balik menyebut satu ide yang sudah ada dan satu yang terlewat. **Perlu dikonfirmasi guru:** jumlah ide minimum dan kata kuncinya. Pemeriksaan sederhana ini bisa keliru (mis. kata kunci tanpa konteks); guru tetap menyimak.
4. **Kuis Evaluasi Akhir:** 5 soal (huruf mirip, ng/ny, suku kata, isi cerita), tiap soal 20 poin. Skor ≥ 70 → sertifikat "Petualang Membaca Hebat"; < 70 → Ulang Kuis (jawaban direset) atau Ulang Materi (kembali ke peta).
5. **Identitas:** cukup Nama Siswa/Nama Kelompok (wajib). Nama anggota opsional (maks. 5) untuk fitur giliran membaca.
6. **Profil (CR-02):** halaman "Tentang Pengembang" lama digabung ke tab **Profil** di Petunjuk & Informasi. Biodata/peran/tujuan yang sebelumnya disusun pengembang dihapus karena tidak diberikan klien. Isi `role`, `bio`, `avatar`, `institution` di `src/config/siteConfig.ts` bila sudah tersedia (foto di `public/assets/ui/`). Tanpa foto tampil inisial.
7. Huruf mirip memakai b, p, d, q (indikator & storyboard).

## Revisi klien 11 Desember 2026

- **Suara pemandu:** 20 kalimat kini memakai rekaman dari klien (video WhatsApp 10 Des 2026, suara
  diambil dan dinormalkan ke MP3). Teks di layar disamakan dengan isi rekaman. Daftar lengkap dan
  sumber tiap file ada di `docs/RECORDING_LIST.md` (kolom **Sumber**); `scripts/generate-audio.py`
  tidak akan menimpa rekaman klien.
- **Kalimat baru "saat pertanyaan muncul":** `pos1Soal`, `pos2Soal`, `pos3Soal`, diputar saat misi dibuka.
- **Masih suara sintetis** (belum ada rekaman): pembahasan Pos 1–3, `pos1Salah` (teks baru dari naskah
  klien), `pos3Selesai`, tiga pesan perasaan, dan `izinMikrofon`. Dua voice note WhatsApp (±32 dan ±37
  detik) tidak dipakai sesuai arahan pemilik proyek.
- **Pujian per soal Pos 1 & Pos 2** (`pos1Benar`, `pos2Benar`) kini hanya teks + bunyi "benar", karena
  rekaman klien untuk Pos 1/2 berisi ajakan "Lanjut ke Pos berikutnya" dan dipakai di akhir misi.
- **Bunyi benar/salah:** "ting-ting!" ceria untuk jawaban benar dan "uh-oh" kartun untuk jawaban salah,
  disintesis di browser (tetap bisa diganti file klien lewat slot di `assetManifest`).
- **Daftar Isi (L-03):** halaman baru `#/daftar-isi`, tombolnya ada di header dan di halaman depan.
- **Peta Petualangan:** gambar "Visualisasi Peta Konsep" dari klien kini menjadi peta utama
  (`public/assets/world/peta-konsep.jpg`). Pulau tiap pos di gambar bisa diklik; status pos tampil
  sebagai label kecil di atas papan nama agar tulisan gambar tidak tertutup. Posisi area klik ada di
  `src/data/mapPositions.ts` (`MAP_IMAGE_HOTSPOTS`). Peta SVG lama tetap menjadi cadangan.
  Halaman depan kembali memakai ilustrasi semula.
- **Struktur Navigasi Media:** halaman baru `#/struktur-navigasi` memakai gambar klien
  (`public/assets/world/struktur-navigasi.jpg`). Setiap kotak L-01–L-12 dan baris "Keterangan Alur"
  bisa diklik untuk melihat penjelasan singkat dan tombol buka. Tautannya ada di halaman depan dan
  Daftar Isi. Catatan: di gambar klien, kotak Pos 1 tertulis "L-04"; di aplikasi ditampilkan sebagai L-06
  sesuai keterangan alur.
- **Peta diperbesar** (kolom samping dipersempit) dan jalan setapak di ilustrasi halaman depan kini
  menapak di tanah menuju rumah.

## Revisi klien 11 Desember 2026 (lanjutan)

- **Suara pemandu hanya saat soal dan hasil.** Yang masih bersuara (15 kalimat): saat soal muncul,
  jawaban benar, dan jawaban salah di Pos 1–3; misi cerita, cerita benar/salah, dan kuis evaluasi di
  Pos 4; apresiasi sertifikat; dan pop-up remedial. Sapaan halaman depan, isian nama, peta, panduan,
  pembahasan Pos 1–3, akhir Pos 3, pesan perasaan, dan izin mikrofon kini **tulisan saja** (`textOnly`
  di `src/data/narration.json`, file MP3-nya dihapus). Audio materi (bunyi huruf, ejaan suku kata,
  narasi cerita) tetap ada karena bagian dari latihan.
- **Musik benar/salah:** bunyi pendek diganti musik singkat yang dibuat di browser: fanfar ceria
  ±1,4 detik untuk jawaban benar, dan "wah-wah-wah-waaah" yang lucu ±1,2 detik untuk jawaban salah.
  Suara pemandu menunggu musik selesai.
- **Tampilan HP** (lebar < 820px, varian `phone:` di `src/styles/index.css`): header ringkas, judul pos
  tidak terjepit, peta gambar tampil di atas daftar pos, kartu cerita & Pos 4 tidak terpotong,
  Daftar Isi dan Petunjuk tidak meregang, dan tidak ada gulir ke samping (dicek di 360 dan 375px).

### Latar semua halaman (11 Desember 2026)

- Semua halaman (halaman depan, peta, pos 1–4, sertifikat, petunjuk, daftar isi, struktur navigasi) memakai satu gambar latar dari klien: `public/assets/world/latar-danau.jpg` (danau, jalan setapak, rumah). File asli PNG dikompres menjadi JPG 1780 px (±240 KB).
- Latar SVG per halaman (`SceneBackdrop`) tetap ada sebagai cadangan bila gambar tidak tersedia. Ilustrasi `CoverScene` dihapus karena digantikan gambar ini.
- Judul yang berdiri langsung di atas gambar diberi papan putih (`.on-scene`) agar tetap mudah dibaca.

### Suara pemandu = 20 rekaman klien (11 Desember 2026)

- Semua 20 rekaman di folder `suara/` klien dipakai di tempatnya: pembuka (sapaan, setelah klik Mulai, nama kosong, nama terisi), Peta, Petunjuk, soal & hasil Pos 1–3, misi/cerita benar/cerita salah/kuis Pos 4, sertifikat, dan remedial.
- Kalimat yang tidak ada rekamannya (pembahasan Pos 1–3, akhir Pos 3, Pos 1 benar/salah, Pos 2 benar, pesan perasaan, izin mikrofon) tampil sebagai tulisan saja, tanpa suara sintetis.
- Jawaban benar/salah tetap diiringi musik pendek.
- Suara jawaban benar/salah tiap soal (Pos 1 & 2) dipotong dari rekaman klien pada jeda kalimat: `pos1Benar` = awal rekaman Pos 1 benar ("Wah hebat!"), `pos2Benar` = awal rekaman Pos 2 benar ("Wihh, keren banget!"), `pos1Salah` = awal rekaman Pos 2 salah ("Oow, masih salah."). Rekaman utuh "…Yuk klik Lanjut ke Pos 2/3!" tetap diputar setelah soal terakhir.

### Keselarasan suara pemandu dengan soal (11 Desember 2026)

- Pos 1 ("Yuk dengarkan dan pilih huruf yang tepat ya!"): setiap soal kini punya tombol **Dengarkan bunyinya** dan bunyinya diputar otomatis saat soal muncul (huruf b/d/p/q; soal vokal memperdengarkan bunyi huruf a; soal nga-ji/nya-pu memperdengarkan katanya). Memakai file bunyi huruf/kata yang sudah ada.
- Pos 3 ("Coba baca lagi ceritanya"): jendela soal memuat kotak **Baca lagi ceritanya** yang otomatis terbuka saat jawaban salah, karena cerita tertutup oleh jendela soal.
- Pos 2 ("Lihat gambarnya lagi") dan Pos 4 (Kirim Cerita, Lihat Skor, Ulang Kuis/Ulang Materi) sudah sesuai dengan tampilan, tidak diubah.

### Perbaikan suara huruf & suku kata (11 Desember 2026)

- Bunyi vokal (a, i, u, e, o) dan suku kata sebelumnya satu huruf/suku kata saja sehingga mesin suara terdengar serak dan lirih (±−30 dB). Sekarang dibingkai kalimat pendek: "Huruf a. Bunyinya, a." dan "Suku kata, ba.", kecepatan −10%.
- Semua bunyi huruf, suku kata, kata, dan cerita diseragamkan kerasnya (loudnorm −16 LUFS) agar setara dengan rekaman pemandu.

### Foto profil pengembang (11 Desember 2026)

- Foto dari klien dipasang di `public/assets/ui/pengembang.jpg` (400×400, dipotong persegi dari foto asli, latar atas diperpanjang sedikit agar kepala tidak terpotong di bingkai bulat). Dipakai di tab Profil (Petunjuk & Informasi) dan di bagian "Dikembangkan oleh" halaman depan. Diatur lewat `siteConfig.owner.avatar`.

### Revisi klien 18 Desember 2026: peta jalur & latar baru

- **Latar semua halaman**: `public/assets/world/latar-danau.jpg` diganti gambar baru dari klien (danau dan rumah, tanpa jalan setapak). Halaman depan tidak diubah selain gambar latarnya.
- **Peta Petualangan**: gambar peta konsep diganti jalur empat pos dari klien (`public/assets/world/peta-pos.webp`, latar hitam dibuat transparan) yang diletakkan langsung di atas gambar latar.
  - Lingkaran nomor adalah tombol; pos berikutnya diberi cincin kuning, pos selesai diberi centang hijau, dan status ditulis di papan nama.
  - Gambar klien menulis Pos 2 "Hutan Huruf"; papan nama memakai "Hutan Suku Kata" agar sama dengan materi.
