/** Posisi pos di peta SVG cadangan (persen dari lebar/tinggi ilustrasi WorldMap 1200×520). */
export const MAP_POSITIONS = {
  "gerbang-huruf": { x: 15, y: 70 },
  "hutan-suku-kata": { x: 39, y: 42 },
  "kampung-cerita": { x: 63, y: 70 },
  "puncak-tantangan": { x: 86, y: 30 },
} as const;

/** Ukuran gambar peta jalur klien (`peta-pos.webp`) setelah dipotong. */
export const MAP_IMAGE_SIZE = { width: 1232, height: 570 } as const;

/**
 * Titik tiap pos pada gambar peta jalur (persen dari lebar/tinggi gambar).
 * - `circle`: pusat & jari-jari lingkaran nomor pos (area klik utama).
 * - `label`: pusat & ukuran papan nama di gambar. Papan ini ditimpa label HTML berisi nama pos
 *   dari aplikasi + status, karena gambar klien menulis Pos 2 "Hutan Huruf" sedangkan materi
 *   memakai "Hutan Suku Kata".
 * - `color`: warna bingkai papan nama di gambar.
 */
export const MAP_IMAGE_SPOTS = {
  "gerbang-huruf": { circle: { x: 13.96, y: 69.1, r: 5.6 }, label: { x: 13.96, y: 89.8, w: 20.8, h: 16.6 }, color: "#e85e2d" },
  "hutan-suku-kata": { circle: { x: 38.56, y: 37.9, r: 5.6 }, label: { x: 38.68, y: 58.4, w: 18, h: 16.2 }, color: "#319555" },
  "kampung-cerita": { circle: { x: 63.23, y: 65.1, r: 5.6 }, label: { x: 63.33, y: 85.3, w: 22.1, h: 16.6 }, color: "#216ab7" },
  "puncak-tantangan": { circle: { x: 87.0, y: 23.5, r: 5.6 }, label: { x: 87.0, y: 43.4, w: 24.6, h: 16.4 }, color: "#8248c1" },
} as const;
