/**
 * Konfigurasi identitas situs & profil pemilik — SATU-SATUNYA tempat untuk mengubah
 * judul situs, nama pemilik, profil, dan slug URL (CLIENT_REVISION CR-04, CR-02, CR-05).
 *
 * Aturan:
 * - Isi `null` berarti data belum diberikan klien → bagian itu disembunyikan di layar.
 * - Jangan mengarang identitas, biografi, foto, atau domain klien.
 * - `siteTitle` (judul produk), `ownerDisplayName` (nama pemilik), dan `siteSlug` (bagian URL)
 *   adalah pengaturan yang berbeda.
 *
 * Integrasi akun pemilik di masa depan: lihat `ownerAccount` di bawah dan
 * docs/TECHNICAL_ARCHITECTURE.md ("Titik integrasi akun pemilik").
 */
export interface OwnerProfile {
  /** Nama tampilan pemilik/pengembang materi. Diberikan klien lewat pesan WhatsApp. */
  displayName: string | null;
  /** Nomor Induk Mahasiswa pengembang. Diberikan klien lewat pesan WhatsApp (8 Des 2026). */
  nim: string | null;
  /** Peran, mis. "Mahasiswa PGSD". BELUM diberikan klien → disembunyikan. */
  role: string | null;
  /** Biografi singkat yang disetujui klien. BELUM diberikan → disembunyikan. */
  bio: string | null;
  /** Path foto di folder public/, mis. "assets/ui/pengembang.jpg". BELUM ada → tampil inisial. */
  avatar: string | null;
  /** Nama sekolah/instansi bila klien ingin ditampilkan. BELUM diberikan. */
  institution: string | null;
}

export interface SiteConfig {
  siteTitle: string;
  siteSubtitle: string;
  /**
   * Slug URL. Untuk GitHub Pages, slug = nama repository
   * (https://<akun>.github.io/<siteSlug>/). Mengganti slug berarti mengganti nama repository;
   * kode aplikasi tidak perlu diubah karena build memakai path relatif.
   */
  siteSlug: string;
  /** Domain sendiri bila klien sudah memilikinya. BELUM diberikan — jangan diisi sembarangan. */
  customDomain: string | null;
  owner: OwnerProfile;
  /** Pengaturan pengenalan suara untuk misi bercerita di Pos 4 (CR-10). */
  speech: {
    /**
     * "local-only": hanya pengenalan suara di perangkat (tidak ada data keluar).
     * "ask": pengenalan di perangkat bila ada; bila browser hanya punya layanan online,
     *        guru diminta persetujuan eksplisit dulu setiap sesi.
     * "off": fitur rekam dimatikan; siswa memakai kolom tulisan.
     */
    mode: "local-only" | "ask" | "off";
    lang: string;
  };
  /** Titik integrasi akun pemilik di masa depan. Saat ini tidak ada login (CR-05). */
  ownerAccount: {
    enabled: false;
    provider: null;
  };
}

export const siteConfig: SiteConfig = {
  siteTitle: "Peta Petualangan Membaca",
  siteSubtitle: "Bahasa Indonesia Kelas II SD",
  siteSlug: "peta-petualangan-membaca",
  customDomain: null,
  owner: {
    displayName: "Rahima Aliya Noor Sya'ban",
    nim: "24060072",
    role: null,
    bio: null,
    // Foto dari klien (11 Des 2026), dipotong persegi untuk bingkai bulat.
    avatar: "assets/ui/pengembang.jpg",
    institution: null,
  },
  speech: {
    mode: "ask",
    lang: "id-ID",
  },
  ownerAccount: {
    enabled: false,
    provider: null,
  },
};

export function ownerInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
