import { ROUTES } from "../app/routes";
import { STATIONS } from "./stations";

export interface NavigationNode {
  id: string;
  code: string;
  title: string;
  description: string;
  /** Halaman tujuan saat tombol "Buka" diklik. */
  to: string;
  /** Perlu nama kelompok (sesi) dulu. */
  needsSession: boolean;
  /** Kotak pada gambar "Struktur Navigasi Media" (1344×756), dalam persen. */
  area: { left: number; top: number; width: number; height: number };
  /** Baris yang sama pada kotak "Keterangan Alur" di gambar. */
  legendArea: { left: number; top: number; width: number; height: number };
}

const px = (left: number, top: number, right: number, bottom: number) => ({
  left: (left / 1344) * 100,
  top: (top / 756) * 100,
  width: ((right - left) / 1344) * 100,
  height: ((bottom - top) / 756) * 100,
});

/** L-01–L-12 sesuai gambar "Struktur Navigasi Media" dari klien. */
export const NAVIGATION_NODES: NavigationNode[] = [
  {
    id: "l01",
    code: "L-01",
    title: "Halaman Pembuka & Identitas Kelompok",
    description: "Pemandu menyapa, lalu kalian menulis nama siswa atau nama kelompok sebelum mulai.",
    to: ROUTES.cover,
    needsSession: false,
    area: px(352, 196, 781, 252),
    legendArea: px(1010, 262, 1292, 300),
  },
  {
    id: "l02",
    code: "L-02",
    title: "Profil",
    description: "Profil pengembang media dan guru.",
    to: ROUTES.profile,
    needsSession: false,
    area: px(118, 280, 338, 338),
    legendArea: px(1010, 302, 1292, 324),
  },
  {
    id: "l03",
    code: "L-03",
    title: "Daftar Isi",
    description: "Semua bagian media dalam satu daftar, bisa langsung dibuka.",
    to: ROUTES.contents,
    needsSession: false,
    area: px(638, 280, 886, 338),
    legendArea: px(1010, 328, 1292, 352),
  },
  {
    id: "l04",
    code: "L-04",
    title: "Panduan, CP, TP & ITP",
    description: "Cara bermain dan tujuan pembelajaran.",
    to: ROUTES.guide,
    needsSession: false,
    area: px(352, 280, 622, 338),
    legendArea: px(1010, 358, 1292, 398),
  },
  {
    id: "l05",
    code: "L-05",
    title: "Beranda Peta Petualangan",
    description: "Menu utama: peta jalur misi menuju empat pos.",
    to: ROUTES.map,
    needsSession: true,
    area: px(352, 362, 682, 418),
    legendArea: px(1010, 400, 1292, 437),
  },
  {
    id: "l06",
    code: "L-06",
    title: "Pos 1 — Gerbang Huruf & Bunyi",
    description: "Mengenal huruf b, p, d, q serta bunyi ng dan ny, lalu Misi Bunyi.",
    to: STATIONS["gerbang-huruf"].path,
    needsSession: true,
    area: px(75, 445, 265, 565),
    legendArea: px(1010, 439, 1292, 476),
  },
  {
    id: "l07",
    code: "L-07",
    title: "Pos 2 — Hutan Suku Kata",
    description: "Merangkai suku kata menjadi kata bermakna, lalu Misi Kata.",
    to: STATIONS["hutan-suku-kata"].path,
    needsSession: true,
    area: px(303, 445, 493, 565),
    legendArea: px(1010, 480, 1292, 504),
  },
  {
    id: "l08",
    code: "L-08",
    title: "Pos 3 — Kampung Cerita & CIRC",
    description: "Membaca cerita bergantian, berdiskusi, lalu menjawab soal cerita.",
    to: STATIONS["kampung-cerita"].path,
    needsSession: true,
    area: px(532, 445, 723, 565),
    legendArea: px(1010, 506, 1292, 544),
  },
  {
    id: "l09",
    code: "L-09",
    title: "Pos 4 — Puncak Tantangan & Evaluasi",
    description: "Kirim cerita, kerjakan kuis evaluasi akhir, dan pilih perasaanmu.",
    to: STATIONS["puncak-tantangan"].path,
    needsSession: true,
    area: px(762, 445, 955, 565),
    legendArea: px(1010, 546, 1292, 584),
  },
  {
    id: "l10",
    code: "L-10",
    title: "Layar Apresiasi & Sertifikat",
    description: "Muncul kalau skor kuis evaluasi 70 atau lebih.",
    to: ROUTES.certificate,
    needsSession: true,
    area: px(158, 605, 523, 662),
    legendArea: px(1010, 588, 1292, 626),
  },
  {
    id: "l11",
    code: "L-11",
    title: "Pop-up Remedial",
    description: "Muncul di Pos 4 kalau skor di bawah 70: pilih Ulang Kuis atau Ulang Materi.",
    to: STATIONS["puncak-tantangan"].path,
    needsSession: true,
    area: px(551, 605, 800, 662),
    legendArea: px(1010, 630, 1292, 670),
  },
  {
    id: "l12",
    code: "L-12",
    title: "Halaman Penutup (Selesai)",
    description: "Tombol Selesai di layar sertifikat menutup petualangan.",
    to: ROUTES.certificate,
    needsSession: true,
    area: px(365, 688, 681, 740),
    legendArea: px(1010, 673, 1292, 697),
  },
];
