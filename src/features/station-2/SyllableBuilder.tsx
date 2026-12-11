import { useState } from "react";
import { ArrowRight, Delete, RotateCcw, SearchCheck } from "lucide-react";
import { AudioButton } from "../../components/audio/AudioButton";
import { FeedbackPanel } from "../../components/feedback/FeedbackPanel";
import { Button } from "../../components/ui/Button";
import { ImageOrPlaceholder } from "../../components/ui/ImagePlaceholder";
import { guideLine } from "../../data/assetManifest";
import { useAnswerFeedback, useAudioManager, useAudioServices } from "../../hooks/useAudio";
import type { SyllableQuestion } from "../../types/content";
import { isSyllableOrderCorrect, joinSyllables } from "../../utils/answers";
import { SyllableBlock } from "./SyllableBlock";

interface SyllableBuilderProps {
  question: SyllableQuestion;
  isLast: boolean;
  onSolved: () => void;
  onWrong: () => void;
  onNext: () => void;
}

type Result = "idle" | "correct" | "incorrect";

/** Area merangkai: klik balok → masuk ke rangkaian; dapat dihapus satu per satu atau diulang. */
export function SyllableBuilder({ question, isLast, onSolved, onWrong, onNext }: SyllableBuilderProps) {
  const audio = useAudioManager();
  const { sfx, settings } = useAudioServices();
  const answerFeedback = useAnswerFeedback();
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<Result>("idle");

  const picked = selected.map((index) => question.availableSyllables[index]);
  const slots = question.correctSyllables.length;
  const full = picked.length === slots;
  const praise = guideLine("pos2Benar");
  const retry = guideLine("pos2Salah");

  const pick = (index: number) => {
    if (full || result === "correct") return;
    const syllable = question.availableSyllables[index];
    audio.play(question.syllableAudio[syllable], `syllable:${syllable}`);
    setSelected([...selected, index]);
    setResult("idle");
  };

  const check = () => {
    const ok = isSyllableOrderCorrect(question, picked);
    setResult(ok ? "correct" : "incorrect");
    if (ok) {
      // Bunyi "benar", lalu audio membaca kata utuh + pujian pemandu (storyboard).
      const withSfx = settings.getState().effects;
      if (withSfx) sfx.play("success");
      const speak = () =>
        audio.playSequence([
          { src: question.audioSrc, id: `word:${question.word}` },
          { src: praise.audioSrc, id: "guide:pos2Benar" },
        ]);
      if (withSfx) setTimeout(speak, 1500);
      else speak();
      onSolved();
    } else {
      answerFeedback(false, "pos2Salah");
      onWrong();
    }
  };

  const clear = () => {
    setSelected([]);
    setResult("idle");
  };

  return (
    <div className="flex flex-col gap-4 animate-tab-in">
      <div className="flex flex-wrap items-center gap-4">
        <ImageOrPlaceholder src={question.imageSrc} label={question.imageLabel} className="size-28 shrink-0 border-4 border-leaf" />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-extrabold uppercase text-leaf-dark">Petunjuk</p>
          <p className="text-[21px] font-bold">{question.meaningHint}</p>
          <AudioButton src={question.audioSrc} id={`word:${question.word}`} label={`Dengar kata ${question.word}`} className="mt-1" />
        </div>
      </div>

      <div
        aria-label="Rangkaian kalian"
        aria-live="polite"
        className="flex min-h-20 flex-wrap items-center gap-3 rounded-[22px] border-4 border-dashed border-leaf bg-mist/70 p-2"
      >
        {Array.from({ length: slots }).map((_, slot) => (
          <span
            key={slot}
            className={
              picked[slot]
                ? "flex min-h-16 min-w-24 items-center justify-center rounded-[20px] bg-surface px-5 text-[34px] font-black shadow-card animate-pop-in"
                : "flex min-h-16 min-w-24 items-center justify-center rounded-[20px] border-[3px] border-dashed border-leaf text-[18px] font-bold text-muted"
            }
          >
            {picked[slot] ?? `${slot + 1}`}
          </span>
        ))}
        {full && <span className="ml-2 text-[32px] font-black text-leaf-dark">= {joinSyllables(picked)}</span>}
      </div>

      <div className="flex flex-wrap gap-3">
        {question.availableSyllables.map((syllable, index) => (
          <SyllableBlock
            key={`${syllable}-${index}`}
            syllable={syllable}
            colorIndex={index}
            used={selected.includes(index)}
            disabled={full || result === "correct"}
            onSelect={() => pick(index)}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            setSelected(selected.slice(0, -1));
            setResult("idle");
          }}
          disabled={selected.length === 0 || result === "correct"}
          icon={<Delete size={20} aria-hidden="true" />}
        >
          Hapus Satu
        </Button>
        <Button variant="secondary" onClick={clear} disabled={selected.length === 0 || result === "correct"} icon={<RotateCcw size={20} aria-hidden="true" />}>
          Ulang
        </Button>
        <Button data-sfx="none" onClick={check} disabled={!full || result !== "idle"} icon={<SearchCheck size={20} aria-hidden="true" />} className="ml-auto">
          Periksa
        </Button>
      </div>

      {result === "correct" && (
        <FeedbackPanel kind="correct" message={`${question.correctSyllables.join("-")} = ${question.word}. ${praise.text}`}>
          <Button onClick={onNext} variant="mission" icon={<ArrowRight size={20} aria-hidden="true" />} data-autofocus>
            {isLast ? "Selesai" : "Kata Berikutnya"}
          </Button>
        </FeedbackPanel>
      )}
      {result === "incorrect" && (
        <FeedbackPanel kind="incorrect" message={retry.text} hint={question.feedback.hint}>
          <Button variant="honey" onClick={clear} icon={<RotateCcw size={20} aria-hidden="true" />}>
            Coba Lagi
          </Button>
        </FeedbackPanel>
      )}
    </div>
  );
}
