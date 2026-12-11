import { cn } from "../../utils/cn";
import { useState } from "react";
import { BookOpen, Rocket, Users } from "lucide-react";
import { StoryAudioPlayer } from "../../components/audio/StoryAudioPlayer";
import { ReaderTurn } from "../../components/layout/ReaderTurn";
import { StationShell } from "../../components/layout/StationShell";
import { Button } from "../../components/ui/Button";
import { ImageOrPlaceholder } from "../../components/ui/ImagePlaceholder";
import { Modal } from "../../components/ui/Modal";
import { CIRC_STEPS, STORY } from "../../data/station3";
import { STATIONS } from "../../data/stations";
import { useSession } from "../../hooks/useSession";
import { splitSentence } from "../../utils/vocabulary";
import { ChoiceQuiz } from "../evaluation/ChoiceQuiz";
import { VocabularyPopup } from "./VocabularyPopup";

const STATION = "kampung-cerita" as const;
const STEP_COLORS = ["bg-ocean-dark", "bg-leaf-dark", "bg-orange-dark"];

/** L-06: Pos 3 – Kampung Cerita & Diskusi CIRC (Baca Bersama → Misi Cerita). */
export function Station3Page() {
  const { state, completeActivity, recordAttempt } = useSession();
  const done = state.progress?.stations[STATION].completedActivityIds ?? [];
  const hasMembers = (state.activeSession?.readingOrder.length ?? 0) > 0;
  const [quizOpen, setQuizOpen] = useState(false);
  // Suara salah Pos 3 mengajak "baca lagi ceritanya": cerita dibuka di dalam jendela soal.
  const [storyOpen, setStoryOpen] = useState(false);
  const openQuiz = () => {
    setStoryOpen(false);
    setQuizOpen(true);
  };

  return (
    <StationShell
      stationId={STATION}
      mission={
        <Button size="lg" variant="mission" onClick={openQuiz} className="min-h-14 text-[21px]" icon={<Rocket size={24} aria-hidden="true" />}>
          {done.includes("s3-misi-cerita") ? "Ulangi Misi Cerita" : STATIONS[STATION].missionLabel}
        </Button>
      }
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 min-[820px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4">
        <article aria-labelledby="judul-cerita" className="flex min-h-0 flex-col gap-2 rounded-[26px] border-4 border-ocean/40 bg-surface p-4 shadow-card phone:p-3">
          <div className="flex items-center gap-3 phone:flex-col phone:items-stretch">
            <ImageOrPlaceholder src={STORY.imageSrc} label={STORY.imageLabel} className="h-[104px] w-[208px] shrink-0 phone:h-auto phone:w-full phone:aspect-[2/1]" />
            <div className="flex min-w-0 flex-col gap-2">
              <h2 id="judul-cerita" className="text-[28px] font-black leading-tight text-ocean-dark">
                {STORY.title}
              </h2>
              <StoryAudioPlayer src={STORY.audioSrc} id={`story:${STORY.id}`} title={STORY.title} />
            </div>
          </div>
          <ol className="flex flex-col gap-1">
            {STORY.sentences.map((sentence, index) => (
              <li key={sentence} className="flex items-start gap-3 rounded-[16px] px-2 py-0.5 odd:bg-skylight/60">
                <span
                  aria-hidden="true"
                  className="mt-1.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-ocean-dark text-[15px] font-black text-white"
                >
                  {index + 1}
                </span>
                <p className="text-[24px] font-semibold leading-[1.5] phone:text-[21px]">
                  {splitSentence(sentence, STORY.vocabulary).map((part, partIndex) =>
                    part.vocabulary ? (
                      <VocabularyPopup key={partIndex} item={part.vocabulary} text={part.text} />
                    ) : (
                      <span key={partIndex}>{part.text}</span>
                    ),
                  )}
                </p>
              </li>
            ))}
          </ol>
        </article>

        <section
          aria-labelledby="judul-circ"
          className={cn("flex min-h-0 flex-col gap-2 rounded-[26px] bg-skylight p-4 shadow-card", !hasMembers && "self-start")}
        >
          <h2 id="judul-circ" className="flex items-center gap-2 text-[21px] font-black text-ocean-dark">
            <Users size={24} aria-hidden="true" /> Langkah Diskusi CIRC
          </h2>
          <ol className="flex flex-col gap-2">
            {CIRC_STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-3 rounded-[16px] bg-surface p-2.5 text-[17px] font-bold leading-snug shadow-card">
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white ${STEP_COLORS[index]}`}>
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          {hasMembers && <ReaderTurn className="mt-auto flex-wrap" />}
        </section>
      </div>

      <Modal open={quizOpen} title="Misi Cerita: Soal Cerita" onClose={() => setQuizOpen(false)} accent="sky" size="lg">
        <details
          open={storyOpen}
          onToggle={(event) => setStoryOpen(event.currentTarget.open)}
          className="mb-4 rounded-card border-2 border-ocean/40 bg-skylight/40 px-4 py-2"
        >
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-[18px] font-extrabold text-ocean-dark">
            <BookOpen size={20} aria-hidden="true" /> Baca lagi ceritanya: {STORY.title}
          </summary>
          <ol className="mt-1 flex flex-col gap-1 pb-1 text-[19px] leading-[1.5]">
            {STORY.sentences.map((sentence, index) => (
              <li key={index}>
                <span className="mr-2 font-extrabold text-ocean-dark">{index + 1}.</span>
                {sentence}
              </li>
            ))}
          </ol>
        </details>
        <ChoiceQuiz
          questions={STORY.questions}
          voice={{ intro: "pos3Soal", correct: "pos3Benar", incorrect: "pos3Salah", complete: "pos3Selesai" }}
          tone="sky"
          onWrongAnswer={() => {
            recordAttempt(STATION);
            setStoryOpen(true);
          }}
          onComplete={() => completeActivity(STATION, "s3-misi-cerita")}
          onClose={() => setQuizOpen(false)}
          next={{ path: STATIONS["puncak-tantangan"].path, label: "Lanjut ke Pos 4" }}
        />
      </Modal>
    </StationShell>
  );
}
