import { useEffect, useState } from "react";
import { ArrowRight, RotateCcw, Users } from "lucide-react";
import { AudioButton } from "../../components/audio/AudioButton";
import { FeedbackPanel } from "../../components/feedback/FeedbackPanel";
import { GuideBubble } from "../../components/guide/GuideBubble";
import { Button, ButtonLink } from "../../components/ui/Button";
import { ProgressIndicator } from "../../components/ui/ProgressIndicator";
import { QuizOption } from "../../components/ui/QuizOption";
import { guideLine } from "../../data/assetManifest";
import { useAnswerFeedback, useAudioManager } from "../../hooks/useAudio";
import type { ChoiceQuestion, NarrationKey } from "../../types/content";
import { isChoiceCorrect } from "../../utils/answers";

export interface QuizVoice {
  /** Diputar sekali saat misi dibuka (naskah "Saat Pertanyaan Muncul"). */
  intro?: NarrationKey;
  correct: NarrationKey;
  incorrect: NarrationKey;
  complete: NarrationKey;
}

interface ChoiceQuizProps {
  questions: ChoiceQuestion[];
  voice: QuizVoice;
  largeOptions?: boolean;
  tone?: "forest" | "coral" | "sky" | "lavender";
  onWrongAnswer?: () => void;
  onComplete: () => void;
  onClose: () => void;
  next?: { path: string; label: string };
}

/**
 * Misi pilihan ganda: satu soal per layar. Benar → centang hijau + suara pujian pemandu;
 * keliru → koreksi lembut + suara penyemangat + petunjuk, lalu coba lagi.
 */
export function ChoiceQuiz({
  questions,
  voice,
  largeOptions = false,
  tone = "forest",
  onWrongAnswer,
  onComplete,
  onClose,
  next,
}: ChoiceQuizProps) {
  const audio = useAudioManager();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const speak = (key: NarrationKey) => audio.play(guideLine(key).audioSrc, `guide:${key}`, "effect");
  const answerFeedback = useAnswerFeedback();

  // Saat misi dibuka: suara pemandu "Saat Pertanyaan Muncul", lalu bunyi soal pertama (jika ada).
  const firstQuestion = questions[0];
  useEffect(() => {
    const intro = voice.intro
      ? [{ src: guideLine(voice.intro).audioSrc, id: `guide:${voice.intro}`, channel: "effect" as const }]
      : [];
    audio.playSequence([...intro, ...questionSounds(firstQuestion)], "material");
  }, [audio, voice.intro, firstQuestion]);

  if (finished) {
    return (
      <div className="flex flex-col gap-4 py-2">
        <GuideBubble line={voice.complete} mood="cheer" />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Kembali ke Pos
          </Button>
          {next && (
            <ButtonLink to={next.path} size="lg" variant="mission" icon={<ArrowRight size={22} aria-hidden="true" />} data-autofocus>
              {next.label}
            </ButtonLink>
          )}
        </div>
      </div>
    );
  }

  const question = questions[index];
  const answered = selected !== null;
  const correct = answered && isChoiceCorrect(question, selected);
  const isLast = index === questions.length - 1;

  const choose = (optionId: string) => {
    if (answered) return;
    setSelected(optionId);
    const ok = isChoiceCorrect(question, optionId);
    answerFeedback(ok, ok ? voice.correct : voice.incorrect);
    if (!ok) onWrongAnswer?.();
  };

  const goNext = () => {
    if (isLast) {
      setFinished(true);
      onComplete();
      speak(voice.complete);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    // Soal berikutnya langsung memperdengarkan bunyinya (tombol dengar tetap ada untuk mengulang).
    audio.playSequence(questionSounds(questions[index + 1]), "material");
  };

  return (
    <div className="flex flex-col gap-5">
      <ProgressIndicator
        value={index}
        max={questions.length}
        label={`Soal ${index + 1} dari ${questions.length}`}
        tone={tone}
      />
      <div key={question.id} className="animate-tab-in">
        <p className="text-[16px] font-bold text-muted">
          Soal {index + 1} dari {questions.length}
        </p>
        <p className="text-h3 font-extrabold" id={`soal-${question.id}`}>
          {question.prompt}
        </p>
        {question.display && (
          <p className="mt-2 inline-block rounded-button bg-sun/40 px-4 py-2 text-[30px] font-extrabold tracking-wide">
            {question.display}
          </p>
        )}
        <p className="mt-2 flex items-center gap-2 text-[16px] text-muted">
          <Users size={18} aria-hidden="true" /> Diskusikan dulu bersama kelompok, lalu pilih satu jawaban.
        </p>
        {question.audioSrc && (
          <AudioButton
            src={question.audioSrc}
            id={`soal:${question.id}`}
            label={question.audioLabel ?? "Dengar soal"}
            text={question.audioLabel ?? "Dengar soal"}
            className="mt-2"
          />
        )}
      </div>
      <div
        role="group"
        aria-labelledby={`soal-${question.id}`}
        className={largeOptions ? "grid grid-cols-2 gap-3 sm:grid-cols-4" : "grid gap-3 sm:grid-cols-3"}
      >
        {question.options.map((option, optionIndex) => {
          let state: "idle" | "correct" | "incorrect" | "dimmed" = "idle";
          if (answered) {
            if (option.id === selected) state = correct ? "correct" : "incorrect";
            else state = "dimmed";
          }
          return (
            <QuizOption
              key={option.id}
              label={option.label}
              state={state}
              colorIndex={optionIndex}
              large={largeOptions}
              disabled={answered}
              onSelect={() => choose(option.id)}
            />
          );
        })}
      </div>
      {answered && (
        <FeedbackPanel
          kind={correct ? "correct" : "incorrect"}
          message={guideLine(correct ? voice.correct : voice.incorrect).text}
          hint={correct ? undefined : question.feedback.hint}
        >
          {correct ? (
            <Button onClick={goNext} icon={<ArrowRight size={20} aria-hidden="true" />} data-autofocus>
              {isLast ? "Selesai" : "Soal Berikutnya"}
            </Button>
          ) : (
            <Button variant="honey" onClick={() => setSelected(null)} icon={<RotateCcw size={20} aria-hidden="true" />}>
              Coba Lagi
            </Button>
          )}
        </FeedbackPanel>
      )}
    </div>
  );
}

/** Daftar bunyi soal untuk diputar berurutan. */
function questionSounds(question: ChoiceQuestion | undefined): Array<{ src: string; id: string }> {
  if (!question?.audioSrc) return [];
  const sources = Array.isArray(question.audioSrc) ? question.audioSrc : [question.audioSrc];
  return sources.map((src) => ({ src, id: `soal:${question.id}` }));
}
