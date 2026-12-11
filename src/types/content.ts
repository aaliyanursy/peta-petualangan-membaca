import type { Feeling, StationId } from "./session";

/**
 * approved    = sudah divalidasi penyusun bahan ajar.
 * draft       = disusun dari bahan ajar/umum, menunggu validasi guru.
 * placeholder = isian sementara yang wajib diganti.
 */
export type ContentStatus = "approved" | "draft" | "placeholder";

export interface FeedbackContent {
  correct: string;
  incorrect: string;
  hint?: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
}

export interface ChoiceQuestion {
  id: string;
  prompt: string;
  /** Teks/huruf besar yang ditampilkan sebagai fokus soal (opsional). */
  display?: string;
  options: ChoiceOption[];
  correctOptionId: string;
  /** Bunyi yang didengarkan untuk menjawab soal; beberapa file diputar berurutan. */
  audioSrc?: string | string[];
  /** Label tombol dengar soal, mis. "Dengarkan bunyinya". */
  audioLabel?: string;
  feedback: FeedbackContent;
  contentStatus: ContentStatus;
}

export interface ActivityDefinition {
  id: string;
  title: string;
  /** Instruksi singkat yang ditampilkan saat aktivitas belum selesai. */
  todoHint: string;
}

export interface StationDefinition {
  id: StationId;
  number: 1 | 2 | 3 | 4;
  title: string;
  shortTitle: string;
  path: string;
  goal: string;
  intro: string;
  theme: "coral" | "forest" | "sky" | "lavender";
  /** Kunci naskah pemandu (narration.json) untuk pembahasan pos. */
  explanationKey: NarrationKey;
  /** Label tombol misi, mis. "Mulai Misi Bunyi". */
  missionLabel: string;
  requiredActivities: ActivityDefinition[];
}

export type NarrationKey = keyof typeof import("../data/narration.json");

export interface RetellEvent {
  id: string;
  text: string;
}

export interface RetellIdea {
  id: string;
  /** Kalimat ringkas yang ditampilkan di umpan balik ("Coba tambahkan: ..."). */
  label: string;
  keywords: string[];
}

export interface RetellRubric {
  contentStatus: ContentStatus;
  /** Jumlah ide minimum agar cerita dianggap sesuai. */
  minIdeas: number;
  /** Jumlah kata minimum agar cerita tidak terlalu pendek. */
  minWords: number;
  ideas: RetellIdea[];
}

export type LetterGroup = "vowel" | "similar" | "digraph";

export interface LetterItem {
  id: string;
  character: string;
  group: LetterGroup;
  audioSrc?: string;
  description?: string;
  contentStatus: ContentStatus;
}

export interface SyllableQuestion {
  id: string;
  word: string;
  imageSrc?: string;
  imageLabel: string;
  meaningHint: string;
  availableSyllables: string[];
  correctSyllables: string[];
  audioSrc?: string;
  syllableAudio: Record<string, string | undefined>;
  feedback: FeedbackContent;
  contentStatus: ContentStatus;
}

export interface VocabularyItem {
  word: string;
  meaning: string;
  imageSrc?: string;
  contentStatus: ContentStatus;
}

export interface StoryContent {
  id: string;
  title: string;
  theme: "family" | "health" | "environment";
  sentences: string[];
  imageSrc?: string;
  imageLabel: string;
  audioSrc?: string;
  vocabulary: VocabularyItem[];
  discussionPrompts: string[];
  questions: ChoiceQuestion[];
  contentStatus: ContentStatus;
}

export interface FeelingOption {
  id: Exclude<Feeling, null>;
  label: string;
  emoji: string;
  message: string;
  audioSrc?: string;
}
