import type { ChoiceQuestion, LetterItem } from "../types/content";
import { audioAsset, PLANNED_AUDIO } from "./assetManifest";

/**
 * Materi Pos 1 — Gerbang Huruf & Bunyi.
 * Daftar huruf fokus (b, p, d, q, ng, ny) mengikuti indikator dan storyboard bahan ajar.
 * Seluruh materi berstatus final (approved).
 */
const letter = (
  id: string,
  group: LetterItem["group"],
  description?: string,
): LetterItem => ({
  id,
  character: id,
  group,
  description,
  audioSrc: audioAsset(PLANNED_AUDIO.letter(id)),
  contentStatus: "approved",
});

export const VOWELS: LetterItem[] = ["a", "i", "u", "e", "o"].map((id) =>
  letter(id, "vowel", "Huruf vokal."),
);

export const SIMILAR_LETTERS: LetterItem[] = [
  letter("b", "similar", "Perutnya di kanan bawah, seperti bola."),
  letter("d", "similar", "Perutnya di kiri bawah."),
  letter("p", "similar", "Tangkainya turun ke bawah, perutnya di kanan."),
  letter("q", "similar", "Tangkainya turun dengan lengkungan berlawanan, perutnya di kiri."),
];

export const DIGRAPHS: LetterItem[] = [
  letter("ng", "digraph", "Huruf gandengan: n dan g bunyinya menyatu, seperti pada nga-ji."),
  letter("ny", "digraph", "Huruf gandengan: n dan y bunyinya menyatu, seperti pada nya-pu."),
];

/** Kartu yang wajib dibuka untuk aktivitas `s1-kenali-huruf`. */
export const FOCUS_LETTER_IDS = [...SIMILAR_LETTERS, ...DIGRAPHS].map((item) => item.id);

const letterOptions = ["b", "d", "p", "q"].map((id) => ({ id, label: id }));
const letterSound = (id: string) => audioAsset(PLANNED_AUDIO.letter(id));
const wordSound = (word: string) => audioAsset(PLANNED_AUDIO.word(word));
/** Bunyi yang diperdengarkan di setiap soal ("Yuk dengarkan dan pilih huruf yang tepat ya!"). */
const LISTEN_LETTER = "Dengarkan bunyinya";

export const STATION1_QUIZ: ChoiceQuestion[] = [
  {
    id: "s1-q1",
    audioSrc: letterSound("b"),
    audioLabel: LISTEN_LETTER,
    prompt: "Mana huruf b? Perutnya di kanan bawah.",
    options: letterOptions,
    correctOptionId: "b",
    feedback: {
      correct: "Hebat! Itu huruf b.",
      incorrect: "Hampir! Coba lagi, ya.",
      hint: "Cari tongkat yang tegak ke atas dengan perut di kanan bawah.",
    },
    contentStatus: "approved",
  },
  {
    id: "s1-q2",
    audioSrc: letterSound("d"),
    audioLabel: LISTEN_LETTER,
    prompt: "Mana huruf d? Perutnya di kiri bawah.",
    options: letterOptions,
    correctOptionId: "d",
    feedback: {
      correct: "Tepat sekali! Itu huruf d.",
      incorrect: "Belum tepat. Ayo lihat lagi!",
      hint: "Huruf d punya perut di sebelah kiri, tongkatnya ke atas.",
    },
    contentStatus: "approved",
  },
  {
    id: "s1-q3",
    audioSrc: letterSound("p"),
    audioLabel: LISTEN_LETTER,
    prompt: "Mana huruf p? Tongkatnya turun ke bawah.",
    options: letterOptions,
    correctOptionId: "p",
    feedback: {
      correct: "Keren! Itu huruf p.",
      incorrect: "Coba lagi, kalian pasti bisa!",
      hint: "Huruf p: tongkat turun ke bawah, perut di kanan atas.",
    },
    contentStatus: "approved",
  },
  {
    id: "s1-q4",
    audioSrc: letterSound("q"),
    audioLabel: LISTEN_LETTER,
    prompt: "Mana huruf q? Perutnya di kiri, tongkatnya ke bawah.",
    options: letterOptions,
    correctOptionId: "q",
    feedback: {
      correct: "Luar biasa! Itu huruf q.",
      incorrect: "Hampir benar! Coba sekali lagi.",
      hint: "Huruf q mirip p, tetapi perutnya di sebelah kiri.",
    },
    contentStatus: "approved",
  },
  {
    id: "s1-q5",
    audioSrc: letterSound("a"),
    audioLabel: LISTEN_LETTER,
    prompt: "Mana yang huruf vokal?",
    options: [
      { id: "a", label: "a" },
      { id: "b", label: "b" },
      { id: "d", label: "d" },
      { id: "p", label: "p" },
    ],
    correctOptionId: "a",
    feedback: {
      correct: "Benar! a adalah huruf vokal.",
      incorrect: "Belum tepat. Ingat huruf vokal: a, i, u, e, o.",
      hint: "Huruf vokal ada lima: a, i, u, e, o.",
    },
    contentStatus: "approved",
  },
  {
    id: "s1-q6",
    audioSrc: wordSound("ngaji"),
    audioLabel: "Dengarkan katanya",
    prompt: "Kata nga-ji diawali bunyi apa?",
    display: "nga-ji",
    options: [
      { id: "ng", label: "ng" },
      { id: "ny", label: "ny" },
    ],
    correctOptionId: "ng",
    feedback: {
      correct: "Hebat! nga-ji diawali bunyi ng.",
      incorrect: "Dengarkan lagi bunyi awalnya, ya.",
      hint: "Ucapkan pelan-pelan: nga… ji.",
    },
    contentStatus: "approved",
  },
  {
    id: "s1-q7",
    audioSrc: wordSound("nyapu"),
    audioLabel: "Dengarkan katanya",
    prompt: "Kata nya-pu diawali bunyi apa?",
    display: "nya-pu",
    options: [
      { id: "ng", label: "ng" },
      { id: "ny", label: "ny" },
    ],
    correctOptionId: "ny",
    feedback: {
      correct: "Tepat! nya-pu diawali bunyi ny.",
      incorrect: "Coba ucapkan lagi bersama-sama.",
      hint: "Ucapkan pelan-pelan: nya… pu.",
    },
    contentStatus: "approved",
  },
];
