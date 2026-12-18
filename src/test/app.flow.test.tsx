import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EVALUATION_QUIZ } from "../data/station4";
import { STORAGE_KEY } from "../services/storage";
import { readStored, renderApp, seedSession } from "./renderApp";

describe("L-01 Pembuka & identitas", () => {
  it("FR-01: judul, identitas pengembang, kontrol suara, dan tombol Mulai", () => {
    renderApp("/");
    expect(screen.getByRole("heading", { name: "Peta Petualangan Membaca" })).toBeInTheDocument();
    expect(screen.getByText("Rahima Aliya Noor Sya'ban")).toBeInTheDocument();
    expect(screen.getByText(/NIM 24060072/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Petunjuk & Informasi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Pengaturan Suara/ })).toBeInTheDocument();
    expect(screen.getByText(/Halo teman-teman! Sudah siap untuk belajar/)).toBeInTheDocument();
  });

  it("TC-001: klik Mulai lalu Lanjut dengan nama kosong menampilkan pengingat", async () => {
    const { user } = renderApp("/");
    await user.click(screen.getByRole("button", { name: "Mulai" }));
    expect(screen.getByText(/Yey, hebat! Sekarang tulis nama/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Lanjut" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/belum tertulis/);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("TC-004: nama terisi → sesi tersimpan dan peta terbuka dengan sapaan personal", async () => {
    const { user } = renderApp("/");
    await user.click(screen.getByRole("button", { name: "Mulai" }));
    await user.type(screen.getByLabelText("Nama Siswa / Nama Kelompok"), "Regu Pelangi");
    await user.type(screen.getByRole("textbox", { name: "Anggota 1" }), "Ani");
    await user.type(screen.getByRole("textbox", { name: "Anggota 2" }), "Budi");
    await user.click(screen.getByRole("button", { name: "Lanjut" }));
    // CR-07: layar perayaan berbahasa Indonesia, teks sama dengan suara pemandu.
    expect(screen.getByRole("status")).toHaveTextContent("Hebat! Ayo kita mulai petualangannya!");
    await user.click(screen.getByRole("button", { name: "Buka Peta Petualangan" }));
    expect(screen.getByRole("heading", { name: /Halo, Regu Pelangi/ })).toBeInTheDocument();
    const stored = readStored();
    expect(stored.activeSession?.groupName).toBe("Regu Pelangi");
    expect(stored.activeSession?.readingOrder).toEqual(["Ani", "Budi"]);
  });

  it("CR-02: rute lama /pengembang membuka tab Profil tanpa biodata karangan", () => {
    renderApp("/pengembang");
    expect(screen.getByRole("heading", { name: "Petunjuk & Informasi" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Profil" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("heading", { name: "Rahima Aliya Noor Sya'ban" })).toBeInTheDocument();
    expect(screen.getByText("NIM 24060072")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tentang Pengembang" })).toBeNull();
    expect(screen.getByRole("link", { name: "Kembali ke Beranda" })).toBeInTheDocument();
  });

  it("halaman pos tanpa sesi diarahkan ke halaman pembuka", () => {
    renderApp("/pos/gerbang-huruf");
    expect(screen.getByRole("button", { name: "Mulai" })).toBeInTheDocument();
  });
});

describe("L-02 Peta & L-03 Panduan", () => {
  it("TC-005: keempat pos tampil dan dapat dibuka", async () => {
    seedSession();
    const { user } = renderApp("/peta");
    const map = screen.getByRole("navigation", { name: "Peta empat pos" });
    const links = within(map).getAllByRole("link");
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveAccessibleName(/Pos 1.*Belum dimulai.*Ayo ke sini/);
    expect(screen.getByRole("link", { name: "Mulai Pos 1" })).toBeInTheDocument();
    expect(screen.getByText("Pos yang sudah selesai")).toBeInTheDocument();
    await user.click(within(map).getByRole("link", { name: /Pos 3/ }));
    expect(screen.getByRole("heading", { name: /Kampung Cerita/ })).toBeInTheDocument();
  });

  it("CR-02: Petunjuk & Informasi punya tab petunjuk dan tombol Kembali ke Peta", async () => {
    seedSession();
    const { user } = renderApp("/peta");
    await user.click(screen.getByRole("link", { name: /Petunjuk & Informasi/ }));
    expect(screen.getByRole("tab", { name: "Cara Bermain" })).toHaveAttribute("aria-selected", "true");
    for (const name of ["Kerja Kelompok", "Suara", "Menjawab", "Profil"]) {
      expect(screen.getByRole("tab", { name })).toBeInTheDocument();
    }
    await user.click(screen.getByRole("tab", { name: "Menjawab" }));
    expect(screen.getByText("Bercerita dengan suara")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /Tujuan Belajar/ }));
    expect(screen.getByText("Indikator Tujuan Pembelajaran")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Kembali ke Peta" }));
    expect(screen.getByRole("heading", { name: /Halo, Regu Pelangi/ })).toBeInTheDocument();
  });

  it("TC-015: sesi dipulihkan dan tombol Lanjutkan tersedia", () => {
    seedSession();
    renderApp("/");
    expect(screen.getByRole("button", { name: "Lanjutkan Petualangan" })).toBeInTheDocument();
  });

  it("TC-016: mulai dengan nama baru meminta konfirmasi lalu menghapus sesi lama", async () => {
    seedSession({ completeAll: true });
    const { user } = renderApp("/");
    await user.click(screen.getByRole("button", { name: "Mulai dengan Nama Baru" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Batal" }));
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Mulai dengan Nama Baru" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Ya, Mulai Baru" }));
    expect(screen.getByLabelText("Nama Siswa / Nama Kelompok")).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("TC-017: JSON rusak tidak membuat crash dan pesan ramah tampil", () => {
    window.localStorage.setItem(STORAGE_KEY, "{rusak");
    renderApp("/");
    expect(screen.getByRole("button", { name: "Mulai" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/rusak/);
  });
});

describe("Pos 1–3: pembahasan lalu misi", () => {
  it("TC-006/TC-018: kartu huruf merespons; gagal putar ditangani ramah", async () => {
    seedSession();
    const { user, manager } = renderApp("/pos/gerbang-huruf");
    expect(screen.getByText(/Di Pos 1 ini kita bahas huruf dulu ya!/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Kartu huruf q" }));
    expect(screen.getByRole("button", { name: "Kartu huruf q" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Huruf yang dipilih")).toHaveTextContent(/lengkungan berlawanan/);
    expect(manager.getState().currentSrc).toMatch(/audio\/letters\/q\.mp3$/);
    await user.click(screen.getByRole("button", { name: "Dengar bunyi huruf q" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Suara belum bisa diputar");
  });

  it("TC-007/TC-008/TC-011: Misi Bunyi memberi umpan balik pemandu, bisa coba lagi, pos selesai", async () => {
    seedSession();
    const { user } = renderApp("/pos/gerbang-huruf");
    await user.click(screen.getByRole("button", { name: "Mulai Misi Bunyi" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "d" }));
    expect(within(dialog).getByText(/Oow, masih salah. Coba dengar lagi bunyinya/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Coba Lagi" }));

    const answers = ["b", "d", "p", "q", "a", "ng", "ny"];
    for (const [index, answer] of answers.entries()) {
      await user.click(within(dialog).getByRole("button", { name: answer }));
      expect(within(dialog).getByText(/Wah hebat!/)).toBeInTheDocument();
      await user.click(within(dialog).getByRole("button", { name: index === answers.length - 1 ? "Selesai" : "Soal Berikutnya" }));
    }
    expect(within(dialog).getByRole("link", { name: /Lanjut ke Pos 2/ })).toBeInTheDocument();
    const station = readStored().progress?.stations["gerbang-huruf"];
    expect(station?.completed).toBe(true);
    expect(station?.attempts).toBe(1);
  });

  it("TC-009: Misi Kata merangkai suku kata dengan klik, hapus, dan periksa", async () => {
    seedSession();
    const { user } = renderApp("/pos/hutan-suku-kata");
    expect(screen.getByRole("img", { name: "Gambar baju" })).toHaveAttribute("src", expect.stringMatching(/kata-baju\.svg$/));
    await user.click(screen.getByRole("button", { name: "Mulai Misi Kata" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Suku kata ju" }));
    await user.click(within(dialog).getByRole("button", { name: "Suku kata ba" }));
    await user.click(within(dialog).getByRole("button", { name: "Periksa" }));
    expect(within(dialog).getByText(/Oow, masih salah. Lihat gambarnya lagi/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Coba Lagi" }));
    await user.click(within(dialog).getByRole("button", { name: "Suku kata ci" }));
    await user.click(within(dialog).getByRole("button", { name: "Hapus Satu" }));
    await user.click(within(dialog).getByRole("button", { name: "Suku kata ba" }));
    await user.click(within(dialog).getByRole("button", { name: "Suku kata ju" }));
    await user.click(within(dialog).getByRole("button", { name: "Periksa" }));
    expect(within(dialog).getByText(/Wihh, keren banget!/)).toBeInTheDocument();
  });

  it("FR-06: kata sulit membuka arti; tombol Dengarkan Cerita & Mulai Misi Cerita tersedia", async () => {
    seedSession();
    const { user } = renderApp("/pos/kampung-cerita");
    await user.click(screen.getByRole("button", { name: /^sabun/ }));
    expect(screen.getByRole("dialog", { name: "Arti kata sabun" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Arti kata sabun" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Dengarkan Cerita" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Suara cerita belum bisa diputar");
    expect(screen.getAllByText(/Giliran membaca/).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Mulai Misi Cerita" })).toBeInTheDocument();
  });
});

describe("L-07 Pos 4, L-08 Sertifikat, L-09 Remedial", () => {
  const answerQuiz = async (user: ReturnType<typeof renderApp>["user"], wrong: string[] = []) => {
    for (const [index, question] of EVALUATION_QUIZ.entries()) {
      const group = screen.getByRole("group", { name: new RegExp(question.prompt.replace(/[?.]/g, "\\$&")) });
      const option = wrong.includes(question.id)
        ? question.options.find((o) => o.id !== question.correctOptionId)!
        : question.options.find((o) => o.id === question.correctOptionId)!;
      await user.click(within(group).getByRole("button", { name: option.label }));
      const isLast = index === EVALUATION_QUIZ.length - 1;
      await user.click(screen.getByRole("button", { name: isLast ? "Lanjut ke Perasaan" : "Soal Berikutnya" }));
    }
  };

  it("CR-10: cerita tertulis diperiksa — kurang ide → saran; lengkap → kuis terbuka & tersimpan", async () => {
    seedSession();
    const { user } = renderApp("/pos/puncak-tantangan");
    expect(screen.getByRole("tab", { name: /Misi 2/ })).toBeDisabled();
    // jsdom tidak punya SpeechRecognition → fallback tulisan.
    expect(await screen.findByText(/Perekam suara belum bisa dipakai/)).toBeInTheDocument();
    const box = screen.getByLabelText(/Cerita kelompok/);
    expect(screen.getByRole("button", { name: "Kirim Cerita" })).toBeDisabled();
    await user.type(box, "Dina bangun pagi lalu main.");
    await user.click(screen.getByRole("button", { name: "Kirim Cerita" }));
    expect(screen.getByText(/Oow, ceritanya masih kurang pas/)).toBeInTheDocument();
    expect(screen.getByText(/Dina bangun pagi.*Coba tambahkan bagian "Dina mencuci tangan dengan sabun"/)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Misi 2/ })).toBeDisabled();
    await user.type(box, " Dina mencuci tangan pakai sabun. Ibu menyapu halaman.");
    await user.click(screen.getByRole("button", { name: "Kirim Cerita" }));
    expect(screen.getByText(/Yey, hebat sekali! Cerita kalian sudah pas/)).toBeInTheDocument();
    expect(readStored().progress?.retellText).toMatch(/Ibu menyapu halaman/);
    // Papan diringkas: cerita tampil, kotak tulisan disembunyikan, langkah berikutnya terlihat.
    expect(screen.queryByLabelText(/Cerita kelompok/)).toBeNull();
    expect(screen.getByText(/Ibu menyapu halaman/, { selector: "blockquote" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ubah Cerita" }));
    expect((screen.getByLabelText(/Cerita kelompok/) as HTMLTextAreaElement).value).toMatch(/Ibu menyapu halaman/);
    await user.click(screen.getByRole("button", { name: "Kirim Cerita" }));
    await user.click(screen.getByRole("button", { name: "Lanjut ke Kuis Evaluasi" }));
    expect(screen.getByRole("group", { name: /Mana huruf d/ })).toBeInTheDocument();
  }, 20_000);

  describe("CR-10: bercerita dengan suara", () => {
    afterEach(() => {
      delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    });

    it("izin diminta dulu dengan catatan guru; hanya teks yang dikenali peramban yang masuk & bisa diedit", async () => {
      const instances: Array<{ onresult: ((e: unknown) => void) | null; onend: (() => void) | null; lang: string }> = [];
      class FakeRecognition {
        lang = "";
        continuous = false;
        interimResults = false;
        onresult: ((e: unknown) => void) | null = null;
        onerror = null;
        onend: (() => void) | null = null;
        start = vi.fn();
        stop = () => this.onend?.();
        abort = vi.fn();
        constructor() {
          instances.push(this);
        }
      }
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition = FakeRecognition;
      seedSession();
      const { user } = renderApp("/pos/puncak-tantangan");
      await user.click(await screen.findByRole("button", { name: "Mulai Bercerita" }));
      const dialog = screen.getByRole("dialog", { name: "Bercerita dengan Suara" });
      expect(dialog).toHaveTextContent(/Minta izin guru dulu/);
      expect(dialog).toHaveTextContent(/Catatan untuk guru/);
      expect(instances).toHaveLength(0);
      await user.click(within(dialog).getByRole("button", { name: "Guru Mengizinkan, Mulai" }));
      expect(instances).toHaveLength(1);
      expect(instances[0].lang).toBe("id-ID");
      expect(screen.getByText("Sedang mendengarkan…")).toBeInTheDocument();
      const box = screen.getByLabelText(/Cerita kelompok/);
      expect(box).toHaveValue("");
      act(() => {
        instances[0].onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: "Dina bangun pagi" }], { isFinal: true })] });
      });
      expect(box).toHaveValue("Dina bangun pagi");
      await user.click(screen.getByRole("button", { name: "Berhenti Merekam" }));
      await user.type(box, " lalu mencuci tangan dengan sabun dan ibu menyapu");
      expect(box).toHaveValue("Dina bangun pagi lalu mencuci tangan dengan sabun dan ibu menyapu");
      await user.click(screen.getByRole("button", { name: "Kirim Cerita" }));
      expect(screen.getByText(/Yey, hebat sekali!/)).toBeInTheDocument();
    });
  });

  it("TC-012/L-09: skor < 70 membuka pop-up remedial dengan Ulang Kuis", async () => {
    seedSession({ retellDone: true });
    const { user } = renderApp("/pos/puncak-tantangan");
    await answerQuiz(user, ["e1", "e2"]);
    expect(screen.getByRole("button", { name: /Lihat Skor/ })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: /Mulai Bisa/ }));
    expect(screen.getByText(/Sedikit latihan lagi/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Lihat Skor/ }));
    const dialog = screen.getByRole("dialog", { name: "Tetap semangat!" });
    expect(dialog).toHaveTextContent("SKOR KAMU: 60");
    await user.click(within(dialog).getByRole("button", { name: "Ulang Kuis" }));
    expect(readStored().progress?.evaluation).toEqual({ answers: {}, score: null });
  });

  it("TC-013/L-08: skor ≥ 70 membuka sertifikat dengan nama kelompok", async () => {
    seedSession({ retellDone: true });
    const { user } = renderApp("/pos/puncak-tantangan");
    await answerQuiz(user, ["e1"]);
    await user.click(screen.getByRole("radio", { name: /Senang & Lancar/ }));
    await user.click(screen.getByRole("button", { name: /Lihat Skor/ }));
    expect(screen.getByRole("region", { name: "Sertifikat Penghargaan" })).toHaveTextContent("Petualang Membaca Hebat");
    expect(screen.getByRole("region", { name: "Sertifikat Penghargaan" })).toHaveTextContent("Regu Pelangi");
    expect(screen.getByText(/SKOR KAMU:/)).toHaveTextContent("80");
    expect(screen.getByRole("button", { name: /Cetak Sertifikat/ })).toBeInTheDocument();
    const stored = readStored();
    expect(stored.progress?.evaluation.score).toBe(80);
    expect(stored.reflection?.feeling).toBe("happy");
    expect(stored.progress?.stations["puncak-tantangan"].completed).toBe(true);
  });

  it("sertifikat terkunci jika skor belum mencapai 70 dan menunjukkan langkah yang tersisa", () => {
    seedSession({ score: 40 });
    renderApp("/sertifikat");
    expect(screen.getByRole("heading", { name: "Sertifikat belum terbuka" })).toBeInTheDocument();
    const steps = screen.getByRole("list", { name: "Langkah menuju sertifikat" });
    expect(within(steps).getAllByText("belum selesai")).toHaveLength(4);
    expect(screen.getByText(/Skor terakhir: 40/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ke Puncak Tantangan" })).toBeInTheDocument();
  });

  it("halaman tidak ditemukan tanpa sesi mengarah ke halaman depan", () => {
    renderApp("/tidak-ada");
    expect(screen.getByRole("heading", { name: /jalannya tidak ditemukan/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ke Halaman Depan" })).toBeInTheDocument();
  });
});

describe("L-03 Daftar Isi", () => {
  it("tanpa sesi: halaman informasi terbuka, peta & pos terkunci sampai nama ditulis", () => {
    renderApp("/daftar-isi");
    expect(screen.getByRole("heading", { name: "Daftar Isi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Halaman Pembuka/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /CP, TP & ITP/ })).toHaveAttribute("href", expect.stringContaining("/panduan?tab=tujuan"));
    expect(screen.queryByRole("link", { name: /Menu utama dan jalur/ })).not.toBeInTheDocument();
    expect(screen.getAllByText("Tulis nama dulu")).toHaveLength(6);
  });

  it("dengan sesi: semua pos bisa dibuka dan statusnya terlihat", () => {
    seedSession({ completeAll: true });
    renderApp("/daftar-isi");
    expect(screen.getByRole("link", { name: /Pos 1: Gerbang Huruf/ })).toHaveAttribute("href", expect.stringContaining("/pos/gerbang-huruf"));
    expect(screen.getAllByText("Selesai")).toHaveLength(4);
    expect(screen.getByRole("link", { name: /Daftar Isi/ })).toBeInTheDocument();
  });
});

describe("Struktur Navigasi Media", () => {
  it("klik kotak di gambar menampilkan penjelasan singkat dan tombol buka", () => {
    seedSession();
    renderApp("/struktur-navigasi");
    expect(screen.getByText(/Klik salah satu kotak di gambar/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /L-07: Pos 2/ }));
    expect(screen.getByRole("heading", { name: /Pos 2 — Hutan Suku Kata/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Buka L-07/ })).toHaveAttribute("href", expect.stringContaining("/pos/hutan-suku-kata"));
  });

  it("tanpa sesi, bagian peta dan pos terkunci", () => {
    renderApp("/struktur-navigasi");
    fireEvent.click(screen.getByRole("button", { name: /L-05: Beranda Peta/ }));
    expect(screen.getByText(/Tulis nama kelompok di Halaman Pembuka dulu/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Buka L-05/ })).not.toBeInTheDocument();
  });
});
