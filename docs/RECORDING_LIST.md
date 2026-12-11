# Daftar Rekaman Suara Anak

Dibuat otomatis oleh `scripts/generate-audio.py`. Kolom **Sumber** menunjukkan apakah file sudah
memakai **rekaman klien** (dikirim 10 Desember 2026, tidak akan ditimpa script) atau masih
**suara sintetis sementara** (penutur asli Indonesia, nada dinaikkan). Untuk mengganti suara sintetis:
rekam kalimatnya, simpan sebagai MP3 dengan **nama file yang sama** di `public/audio/`, lalu build ulang.

Bunyi pendek (benar, coba lagi, tombol) dan musik latar dibuat di browser; slot file penggantinya
dijelaskan di `docs/ASSET_MANIFEST.md`.

## Pembuka

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/guide/sapaan.mp3` | Halo teman-teman! Sudah siap untuk belajar? Yuk klik Mulai! | Rekaman klien |
| `public/audio/guide/setelahMulai.mp3` | Yey, hebat! Sekarang tulis nama kamu atau nama kelompokmu ya, lalu klik Lanjut! | Rekaman klien |
| `public/audio/guide/namaKosong.mp3` | Ups, namanya belum ditulis nih! Tulis dulu ya, baru klik Lanjut! | Rekaman klien |

## Pembuka (layar 2)

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/guide/namaTerisi.mp3` | Hebat! Ayo kita mulai petualangannya! | Rekaman klien |

## Instruksi

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/guide/peta.mp3` | Ini Peta Petualangan kita! Kita bahas dulu, baru kerjakan misinya. Klik Pos 1 ya! | Rekaman klien |
| `public/audio/guide/panduan.mp3` | Ketuk gambar speaker kalau mau dengar penjelasannya ya. Sudah paham? Klik Kembali ke Peta! | Rekaman klien |
| `public/audio/guide/pos1Soal.mp3` | Yuk dengarkan dan pilih huruf yang tepat ya! | Rekaman klien |
| `public/audio/guide/pos2Soal.mp3` | Sekarang susun suku katanya ya! Pilih yang paling pas! | Rekaman klien |
| `public/audio/guide/pos3Soal.mp3` | Yuk jawab pertanyaan ceritanya bareng teman kelompokmu! | Rekaman klien |
| `public/audio/guide/pos4Misi.mp3` | Sekarang ceritakan lagi isi cerita tadi pakai bahasamu sendiri ya! Kalau sudah, klik Kirim Cerita! | Rekaman klien |
| `public/audio/guide/evaluasi.mp3` | Sekarang kerjakan soal evaluasinya, pilih gambar perasaanmu hari ini, lalu klik Lihat Skor! | Rekaman klien |

## Huruf

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/letters/a.mp3` | Huruf a. Bunyinya, a. | Suara sintetis |
| `public/audio/letters/i.mp3` | Huruf i. Bunyinya, i. | Suara sintetis |
| `public/audio/letters/u.mp3` | Huruf u. Bunyinya, u. | Suara sintetis |
| `public/audio/letters/e.mp3` | Huruf e. Bunyinya, e. | Suara sintetis |
| `public/audio/letters/o.mp3` | Huruf o. Bunyinya, o. | Suara sintetis |
| `public/audio/letters/b.mp3` | Huruf be. Bunyinya, ba. Seperti ba, pada kata baju. | Suara sintetis |
| `public/audio/letters/d.mp3` | Huruf de. Perutnya di kiri bawah. Bunyinya, da. | Suara sintetis |
| `public/audio/letters/p.mp3` | Huruf pe. Tangkainya turun ke bawah. Bunyinya, pa. | Suara sintetis |
| `public/audio/letters/q.mp3` | Huruf ki. Tangkainya turun dengan lengkungan berlawanan. | Suara sintetis |
| `public/audio/letters/ng.mp3` | Bunyi nga. Seperti pada kata, ngaji. | Suara sintetis |
| `public/audio/letters/ny.mp3` | Bunyi nya. Seperti pada kata, nyapu. | Suara sintetis |

## Suku kata & kata

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/syllables/ba.mp3` | ba. | Suara sintetis |
| `public/audio/syllables/ju.mp3` | ju. | Suara sintetis |
| `public/audio/syllables/cu.mp3` | cu. | Suara sintetis |
| `public/audio/syllables/ci.mp3` | ci. | Suara sintetis |
| `public/audio/syllables/nga.mp3` | nga. | Suara sintetis |
| `public/audio/syllables/ji.mp3` | ji. | Suara sintetis |
| `public/audio/syllables/nya.mp3` | nya. | Suara sintetis |
| `public/audio/syllables/pu.mp3` | pu. | Suara sintetis |
| `public/audio/syllables/se.mp3` | se. | Suara sintetis |
| `public/audio/syllables/hat.mp3` | hat. | Suara sintetis |
| `public/audio/syllables/kata-baju.mp3` | ba... ju... baju! | Suara sintetis |
| `public/audio/syllables/kata-cuci.mp3` | cu... ci... cuci! | Suara sintetis |
| `public/audio/syllables/kata-ngaji.mp3` | nga... ji... ngaji! | Suara sintetis |
| `public/audio/syllables/kata-nyapu.mp3` | nya... pu... nyapu! | Suara sintetis |
| `public/audio/syllables/kata-sehat.mp3` | se... hat... sehat! | Suara sintetis |

## Cerita

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/stories/cerita-rumah-sehat.mp3` | Rumah Sehat Dina. Pagi ini Dina bangun lebih awal. Dina mencuci tangan dengan sabun. Ibu menyapu halaman rumah. Dina membantu ibu agar rumah tetap sehat. | Suara sintetis |

## Umpan balik benar

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/feedback/benar.mp3` | Hore, benar! | Suara sintetis |
| `public/audio/guide/pos1Benar.mp3` | Wah hebat! | Rekaman klien |
| `public/audio/guide/pos1Selesai.mp3` | Wah hebat! Yuk klik Lanjut ke Pos 2! | Rekaman klien |
| `public/audio/guide/pos2Benar.mp3` | Wihh, keren banget! | Rekaman klien |
| `public/audio/guide/pos2Selesai.mp3` | Wihh, keren banget! Yuk klik Lanjut ke Pos 3! | Rekaman klien |
| `public/audio/guide/pos3Benar.mp3` | Hebat! Kalian kompak banget! | Rekaman klien |
| `public/audio/guide/ceritaBenar.mp3` | Yey, hebat sekali! Cerita kalian sudah pas! | Rekaman klien |

## Umpan balik coba lagi

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/feedback/coba-lagi.mp3` | Belum tepat. Yuk, coba lagi! | Suara sintetis |
| `public/audio/guide/pos1Salah.mp3` | Oow, masih salah. Coba dengar lagi bunyinya, lalu pilih lagi ya! | Rekaman klien |
| `public/audio/guide/pos2Salah.mp3` | Oow, masih salah. Lihat gambarnya lagi, lalu coba pilih bareng temanmu ya! | Rekaman klien |
| `public/audio/guide/pos3Salah.mp3` | Belum tepat nih, teman-teman. Coba baca lagi ceritanya, lalu jawab lagi ya! | Rekaman klien |
| `public/audio/guide/ceritaSalah.mp3` | Oow, ceritanya masih kurang pas. Coba ulang lagi bareng temanmu ya! | Rekaman klien |
| `public/audio/guide/remedial.mp3` | Oow, nilaimu belum sampai 70 nih. Tetap semangat ya! Klik Ulang Kuis buat coba lagi, atau Ulang Materi buat belajar lagi! | Rekaman klien |

## Penutup

| File | Kalimat yang direkam | Sumber |
|---|---|---|
| `public/audio/guide/berhasil.mp3` | Good job teman-teman! Nilai kalian bagus! Ini sertifikat hebat buat kalian! | Rekaman klien |

