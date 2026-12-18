import type { NarrationKey } from "../types/content";
import narration from "./narration.json";

/**
 * Daftar terpusat aset gambar dan audio (file ada di folder `public/`).
 *
 * Audio dibuat dengan `scripts/generate-audio.py` (suara anak Bahasa Indonesia),
 * ilustrasi dengan `scripts/make-illustrations.mjs`. Sebuah aset hanya dipakai jika path-nya
 * tercantum di `AVAILABLE_ASSETS`, sehingga aplikasi tidak pernah menampilkan tombol audio
 * palsu. Uji `assetManifest.test.ts` memastikan setiap path di sini benar-benar ada.
 */
const LETTER_IDS = ["a", "i", "u", "e", "o", "b", "d", "p", "q", "ng", "ny"];
const SYLLABLES = ["ba", "ju", "cu", "ci", "nga", "ji", "nya", "pu", "se", "hat"];
const WORDS = ["baju", "cuci", "ngaji", "nyapu", "sehat"];
const VOCABULARY = ["sabun", "halaman", "membantu"];
const STORY_IDS = ["cerita-rumah-sehat"];
/** Kalimat pemandu yang punya file audio (kalimat bertanda "textOnly" hanya tampil sebagai teks). */
const NARRATION_KEYS = (Object.keys(narration) as NarrationKey[]).filter((key) => !("textOnly" in narration[key]));

function resolve(path: string): string | undefined {
  if (!AVAILABLE_ASSETS.has(path)) return undefined;
  return `${import.meta.env.BASE_URL}${path}`;
}

export const audioAsset = resolve;
export const imageAsset = resolve;

/** Path aset relatif terhadap folder public/. */
export const PLANNED_AUDIO = {
  guide: (key: NarrationKey) => `audio/guide/${key}.mp3`,
  feedback: { correct: "audio/feedback/benar.mp3", incorrect: "audio/feedback/coba-lagi.mp3" },
  letter: (id: string) => `audio/letters/${id}.mp3`,
  syllable: (syllable: string) => `audio/syllables/${syllable}.mp3`,
  word: (word: string) => `audio/syllables/kata-${word}.mp3`,
  story: (id: string) => `audio/stories/${id}.mp3`,
} as const;

/**
 * Peta Petualangan: jalur empat pos dari klien (18 Desember 2026). Latar hitam gambar asli
 * dihapus menjadi transparan; papan nama dan status ditimpa label HTML (lihat MAP_IMAGE_SPOTS).
 */
const MAP_IMAGE_PATH = "assets/world/peta-pos.webp";
/** Latar bersama semua halaman: danau & rumah tanpa jalan setapak, dari klien (18 Desember 2026). */
const BACKGROUND_IMAGE_PATH = "assets/world/latar-danau.jpg";
/** Gambar "Struktur Navigasi Media" dari klien (Desember 2026). */
const NAVIGATION_IMAGE_PATH = "assets/world/struktur-navigasi.jpg";

export const PLANNED_IMAGES = {
  word: (word: string) => `assets/learning/kata-${word}.svg`,
  story: (id: string) => `assets/learning/${id}.svg`,
  vocabulary: (word: string) => `assets/learning/kosakata-${word}.svg`,
} as const;

export const AVAILABLE_ASSETS: ReadonlySet<string> = new Set<string>([
  ...NARRATION_KEYS.map(PLANNED_AUDIO.guide),
  ...Object.values(PLANNED_AUDIO.feedback),
  ...LETTER_IDS.map(PLANNED_AUDIO.letter),
  ...SYLLABLES.map(PLANNED_AUDIO.syllable),
  ...WORDS.map(PLANNED_AUDIO.word),
  ...STORY_IDS.map(PLANNED_AUDIO.story),
  ...WORDS.map(PLANNED_IMAGES.word),
  ...STORY_IDS.map(PLANNED_IMAGES.story),
  ...VOCABULARY.map(PLANNED_IMAGES.vocabulary),
  MAP_IMAGE_PATH,
  NAVIGATION_IMAGE_PATH,
  BACKGROUND_IMAGE_PATH,
]);

export const MAP_IMAGE = imageAsset(MAP_IMAGE_PATH);
export const NAVIGATION_IMAGE = imageAsset(NAVIGATION_IMAGE_PATH);
export const BACKGROUND_IMAGE = imageAsset(BACKGROUND_IMAGE_PATH);

/**
 * Slot aset dari klien yang BELUM tersedia (CLIENT_REVISION §3). Selama file belum didaftarkan
 * di AVAILABLE_ASSETS, aplikasi memakai versi orisinal yang disintesis di browser.
 */
export const CLIENT_AUDIO_SLOTS = {
  music: "audio/music/children-background.mp3",
  correct: "audio/feedback/correct.mp3",
  retry: "audio/feedback/retry.mp3",
  buttonPop: "audio/ui/button-pop.mp3",
} as const;

export const MUSIC_FILE = audioAsset(CLIENT_AUDIO_SLOTS.music);
export const SFX_FILES = {
  success: audioAsset(CLIENT_AUDIO_SLOTS.correct),
  retry: audioAsset(CLIENT_AUDIO_SLOTS.retry),
  pop: audioAsset(CLIENT_AUDIO_SLOTS.buttonPop),
};

export const FEEDBACK_AUDIO = {
  correct: audioAsset(PLANNED_AUDIO.feedback.correct),
  incorrect: audioAsset(PLANNED_AUDIO.feedback.incorrect),
};

/** Teks pemandu + audionya. */
export function guideLine(key: NarrationKey): { text: string; audioSrc?: string } {
  return { text: narration[key].text, audioSrc: audioAsset(PLANNED_AUDIO.guide(key)) };
}
