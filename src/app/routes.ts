export const ROUTES = {
  cover: "/",
  map: "/peta",
  guide: "/panduan",
  /** L-03: Daftar Isi. */
  contents: "/daftar-isi",
  /** Struktur Navigasi Media (L-01–L-12), bisa diklik. */
  navigation: "/struktur-navigasi",
  station: (slug: string) => `/pos/${slug}`,
  certificate: "/sertifikat",
  /** Rute lama "Tentang Pengembang", kini dialihkan ke tab Profil. */
  developer: "/pengembang",
  profile: "/panduan?tab=profil",
} as const;
