/** Posisi pos di peta SVG cadangan (persen dari lebar/tinggi ilustrasi WorldMap 1200×520). */
export const MAP_POSITIONS = {
  "gerbang-huruf": { x: 15, y: 70 },
  "hutan-suku-kata": { x: 39, y: 42 },
  "kampung-cerita": { x: 63, y: 70 },
  "puncak-tantangan": { x: 86, y: 30 },
} as const;

/**
 * Area tiap pos pada gambar peta klien (1344×756), dalam persen. `area` adalah pulau pos yang
 * bisa diklik; `badge` adalah titik tengah label status, diletakkan di atas papan nama agar
 * tulisan di gambar tidak tertutup.
 */
export const MAP_IMAGE_HOTSPOTS = {
  "gerbang-huruf": { area: { left: 30.1, top: 24.5, width: 24.2, height: 33.1 }, badge: { x: 31.5, y: 23 } },
  "hutan-suku-kata": { area: { left: 60.6, top: 23.8, width: 28.3, height: 33.1 }, badge: { x: 75.3, y: 20.8 } },
  "kampung-cerita": { area: { left: 69.9, top: 60.2, width: 25.7, height: 33.7 }, badge: { x: 83, y: 57.4 } },
  "puncak-tantangan": { area: { left: 36.5, top: 60.8, width: 23.1, height: 34.4 }, badge: { x: 59.5, y: 59.5 } },
} as const;
