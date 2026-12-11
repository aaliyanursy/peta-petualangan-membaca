import { useState } from "react";
import { Ear, Rocket, Sparkles } from "lucide-react";
import { AudioButton } from "../../components/audio/AudioButton";
import { StationShell } from "../../components/layout/StationShell";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { DIGRAPHS, SIMILAR_LETTERS, STATION1_QUIZ, VOWELS } from "../../data/station1";
import { STATIONS } from "../../data/stations";
import { useAudioManager } from "../../hooks/useAudio";
import { useSession } from "../../hooks/useSession";
import type { LetterItem } from "../../types/content";
import { ChoiceQuiz } from "../evaluation/ChoiceQuiz";
import { LetterCard } from "./LetterCard";

const STATION = "gerbang-huruf" as const;
const ALL_LETTERS = [...VOWELS, ...SIMILAR_LETTERS, ...DIGRAPHS];

/** L-04: Pos 1 – Gerbang Huruf & Bunyi (Pembahasan → Misi Bunyi). */
export function Station1Page() {
  const { state, completeActivity, recordAttempt } = useSession();
  const audio = useAudioManager();
  const done = state.progress?.stations[STATION].completedActivityIds ?? [];
  const [selectedId, setSelectedId] = useState<string>("b");
  const [quizOpen, setQuizOpen] = useState(false);
  const selected = ALL_LETTERS.find((item) => item.id === selectedId) ?? SIMILAR_LETTERS[0];

  const selectLetter = (item: LetterItem) => {
    setSelectedId(item.id);
    audio.play(item.audioSrc, `letter:${item.id}`);
  };

  const card = (item: LetterItem, size: "md" | "lg" = "lg") => (
    <LetterCard
      key={item.id}
      item={item}
      size={size}
      colorIndex={ALL_LETTERS.indexOf(item)}
      selected={selectedId === item.id}
      onSelect={() => selectLetter(item)}
    />
  );

  return (
    <StationShell
      stationId={STATION}
      mission={
        <Button size="lg" variant="mission" onClick={() => setQuizOpen(true)} className="min-h-14 text-[21px]" icon={<Rocket size={24} aria-hidden="true" />}>
          {done.includes("s1-misi-bunyi") ? "Ulangi Misi Bunyi" : STATIONS[STATION].missionLabel}
        </Button>
      }
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 min-[820px]:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-4">
        <section aria-labelledby="judul-kartu" className="flex flex-col gap-2 rounded-[26px] border-4 border-orange/40 bg-surface p-4 shadow-card">
          <h2 id="judul-kartu" className="text-[22px] font-black text-orange-dark">
            Kartu Huruf — ketuk dan dengarkan!
          </h2>
          <div>
            <h3 className="mb-1 text-[16px] font-extrabold text-muted">Huruf vokal</h3>
            <div className="flex flex-wrap gap-2">{VOWELS.map((item) => card(item, "md"))}</div>
          </div>
          <div>
            <h3 className="mb-1 flex items-center gap-2 text-[16px] font-extrabold">
              <Sparkles size={18} aria-hidden="true" className="text-berry-dark" /> Huruf mirip — sering tertukar!
            </h3>
            <div className="flex flex-wrap gap-3 pt-1">{SIMILAR_LETTERS.map((item) => card(item))}</div>
          </div>
          <div>
            <h3 className="mb-1 flex items-center gap-2 text-[16px] font-extrabold">
              <Ear size={18} aria-hidden="true" className="text-ocean-dark" /> Huruf gandengan (konsonan ganda)
            </h3>
            <div className="flex flex-wrap gap-3">{DIGRAPHS.map((item) => card(item))}</div>
          </div>
        </section>

        <section
          aria-live="polite"
          aria-label="Huruf yang dipilih"
          className="flex flex-col items-center justify-center gap-3 rounded-[26px] bg-linear-to-b from-sun to-orange p-5 text-center shadow-card"
        >
          <p
            key={selected.id}
            className="flex size-40 items-center justify-center rounded-full bg-surface text-[110px] font-black leading-none shadow-card animate-bounce-in"
            aria-label={`Huruf ${selected.character}`}
          >
            {selected.character}
          </p>
          {selected.description && <p className="text-[20px] font-extrabold leading-snug">{selected.description}</p>}
          <AudioButton src={selected.audioSrc} id={`letter:${selected.id}`} label={`Dengar bunyi huruf ${selected.character}`} />
        </section>
      </div>

      <Modal open={quizOpen} title="Misi Bunyi: Latihan Bunyi" onClose={() => setQuizOpen(false)} accent="coral" size="lg">
        <ChoiceQuiz
          questions={STATION1_QUIZ}
          voice={{ intro: "pos1Soal", correct: "pos1Benar", incorrect: "pos1Salah", complete: "pos1Selesai" }}
          largeOptions
          tone="coral"
          onWrongAnswer={() => recordAttempt(STATION)}
          onComplete={() => completeActivity(STATION, "s1-misi-bunyi")}
          onClose={() => setQuizOpen(false)}
          next={{ path: STATIONS["hutan-suku-kata"].path, label: "Lanjut ke Pos 2" }}
        />
      </Modal>
    </StationShell>
  );
}
