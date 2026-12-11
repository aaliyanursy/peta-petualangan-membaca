import { useEffect, useState } from "react";
import { ArrowRight, Rocket, Volume2 } from "lucide-react";
import { GuideBubble } from "../../components/guide/GuideBubble";
import { StationShell } from "../../components/layout/StationShell";
import { Button, ButtonLink } from "../../components/ui/Button";
import { ImageOrPlaceholder } from "../../components/ui/ImagePlaceholder";
import { Modal } from "../../components/ui/Modal";
import { ProgressIndicator } from "../../components/ui/ProgressIndicator";
import { guideLine } from "../../data/assetManifest";
import { SYLLABLE_WORDS } from "../../data/station2";
import { STATIONS } from "../../data/stations";
import { useAudioManager, useAudioState } from "../../hooks/useAudio";
import { useSession } from "../../hooks/useSession";
import { cn } from "../../utils/cn";
import { SyllableBuilder } from "./SyllableBuilder";

const STATION = "hutan-suku-kata" as const;
const SPLIT_COLORS = [
  ["bg-[#ffd43b]", "bg-[#74c0fc]"],
  ["bg-[#ffa94d]", "bg-[#8ce99a]"],
  ["bg-[#b197fc]", "bg-[#ffd43b]"],
  ["bg-[#f783ac]", "bg-[#74c0fc]"],
  ["bg-[#8ce99a]", "bg-[#ffa94d]"],
];

function MissionWords({ onClose }: { onClose: () => void }) {
  const { completeActivity, recordAttempt } = useSession();
  const audio = useAudioManager();
  const [current, setCurrent] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    audio.play(guideLine("pos2Soal").audioSrc, "guide:pos2Soal", "effect");
  }, [audio]);

  if (finished) {
    return (
      <div className="flex flex-col gap-4">
        <GuideBubble line="pos2Selesai" mood="cheer" />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Kembali ke Pos
          </Button>
          <ButtonLink to={STATIONS["kampung-cerita"].path} size="lg" variant="mission" icon={<ArrowRight size={22} aria-hidden="true" />}>
            Lanjut ke Pos 3
          </ButtonLink>
        </div>
      </div>
    );
  }

  const isLast = current === SYLLABLE_WORDS.length - 1;
  return (
    <div className="flex flex-col gap-3">
      <ProgressIndicator value={current} max={SYLLABLE_WORDS.length} label={`Kata ${current + 1} dari ${SYLLABLE_WORDS.length}`} />
      <p className="text-[18px] font-extrabold text-leaf-dark">
        Kata {current + 1} dari {SYLLABLE_WORDS.length}: susun balok suku kata bersama temanmu!
      </p>
      <SyllableBuilder
        key={SYLLABLE_WORDS[current].id}
        question={SYLLABLE_WORDS[current]}
        isLast={isLast}
        onSolved={() => {
          if (isLast) completeActivity(STATION, "s2-misi-kata");
        }}
        onWrong={() => recordAttempt(STATION)}
        onNext={() => {
          if (isLast) {
            setFinished(true);
            audio.play(guideLine("pos2Selesai").audioSrc, "guide:pos2Selesai", "effect");
          } else setCurrent(current + 1);
        }}
      />
    </div>
  );
}

/** L-05: Pos 2 – Hutan Suku Kata (Pembahasan → Misi Kata). */
export function Station2Page() {
  const { state } = useSession();
  const audio = useAudioManager();
  const audioState = useAudioState();
  const done = state.progress?.stations[STATION].completedActivityIds ?? [];
  const [missionOpen, setMissionOpen] = useState(false);

  return (
    <StationShell
      stationId={STATION}
      mission={
        <Button size="lg" variant="mission" onClick={() => setMissionOpen(true)} className="min-h-14 text-[21px]" icon={<Rocket size={24} aria-hidden="true" />}>
          {done.includes("s2-misi-kata") ? "Ulangi Misi Kata" : STATIONS[STATION].missionLabel}
        </Button>
      }
    >
      <section aria-labelledby="judul-blok" className="flex min-h-0 flex-1 flex-col rounded-[26px] border-4 border-leaf/50 bg-surface p-4 shadow-card">
        <h2 id="judul-blok" className="mb-3 text-[22px] font-black text-leaf-dark">
          Blok suku kata bergambar — klik untuk mendengar ejaannya!
        </h2>
        <ul className="flex flex-1 flex-wrap content-center justify-center gap-3">
          {SYLLABLE_WORDS.map((word, index) => {
            const playing = audioState.currentId === `word:${word.word}` && audioState.status === "playing";
            return (
              <li key={word.id}>
                <button
                  type="button"
                  onClick={() => audio.play(word.audioSrc, `word:${word.word}`)}
                  aria-label={`${word.correctSyllables.join("-")}, ${word.word}. Dengar ejaannya`}
                  className={cn(
                    "flex w-[268px] items-center gap-3 rounded-[22px] border-4 bg-cream p-2.5 shadow-card transition-transform hover:-translate-y-1",
                    playing ? "border-orange" : "border-transparent",
                  )}
                >
                  <ImageOrPlaceholder src={word.imageSrc} label={word.imageLabel} className="size-28 shrink-0" />
                  <span className="flex flex-col items-start gap-1.5">
                    <span className="flex overflow-hidden rounded-[12px] text-[30px] font-black shadow-[0_3px_0_rgba(0,0,0,0.15)]">
                      {word.correctSyllables.map((syllable, part) => (
                        <span key={syllable} className={cn("px-2.5 py-0.5", SPLIT_COLORS[index][part % 2])}>
                          {syllable}
                        </span>
                      ))}
                    </span>
                    <span className="flex items-center gap-1 text-[17px] font-extrabold text-leaf-dark">
                      <Volume2 size={18} aria-hidden="true" /> {word.word}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <Modal open={missionOpen} title="Misi Kata: Rangkai Suku Kata" onClose={() => setMissionOpen(false)} accent="forest" size="lg">
        <MissionWords onClose={() => setMissionOpen(false)} />
      </Modal>
    </StationShell>
  );
}
