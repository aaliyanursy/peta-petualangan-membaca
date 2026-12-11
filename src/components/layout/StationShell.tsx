import { useEffect, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Flag } from "lucide-react";
import { ROUTES } from "../../app/routes";
import { nextStation, previousStation, STATIONS } from "../../data/stations";
import { useSession } from "../../hooks/useSession";
import type { StationId } from "../../types/session";
import { cn } from "../../utils/cn";
import { GuideBubble } from "../guide/GuideBubble";
import { ButtonLink } from "../ui/Button";
import { AdventureLayout } from "./AdventureLayout";

const THEME_STYLES = {
  coral: "from-orange-dark to-berry",
  forest: "from-leaf-dark to-leaf",
  sky: "from-ocean-dark to-ocean",
  lavender: "from-grape-dark to-berry",
} as const;

const THEME_SCENES = {
  coral: "alphabet",
  forest: "forest",
  sky: "village",
  lavender: "summit",
} as const;

interface StationShellProps {
  stationId: StationId;
  children: ReactNode;
  /** Tombol misi utama, tampil di kolom kiri di bawah pemandu. */
  mission?: ReactNode;
}

/**
 * Kerangka pos (L-04 s.d. L-07) yang muat satu layar: banner di atas, kolom kiri berisi
 * pembahasan pemandu + tombol misi + navigasi, kolom kanan berisi materi.
 */
export function StationShell({ stationId, children, mission }: StationShellProps) {
  const { state, startStation } = useSession();
  const station = STATIONS[stationId];
  const progress = state.progress?.stations[stationId];
  const done = progress?.completedActivityIds ?? [];
  const completed = progress?.completed ?? false;
  const next = nextStation(stationId);
  const prev = previousStation(stationId);

  useEffect(() => {
    startStation(stationId);
  }, [startStation, stationId]);

  return (
    <AdventureLayout showReaderTurn scene={THEME_SCENES[station.theme]}>
      <section
        aria-labelledby="judul-pos"
        className={cn(
          "mb-3 flex shrink-0 flex-wrap items-center gap-4 rounded-[24px] bg-linear-to-r px-4 py-2 text-white shadow-card phone:gap-x-3 phone:gap-y-2 phone:py-3",
          THEME_STYLES[station.theme],
        )}
      >
        <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-[16px] bg-sun text-text shadow-[0_3px_0_rgba(0,0,0,0.2)]">
          <span className="text-[11px] font-black uppercase leading-none">Pos</span>
          <span className="text-[26px] font-black leading-none">{station.number}</span>
        </span>
        <div className="min-w-0 flex-1">
          <h1 id="judul-pos" className="text-[28px] font-black leading-tight phone:text-[22px] [text-shadow:0_3px_0_rgba(0,0,0,0.2)]">
            {station.title}
          </h1>
          <p className="text-[15px] font-bold opacity-95">{station.intro}</p>
        </div>
        <ul className="flex flex-wrap justify-end gap-2 phone:w-full phone:justify-start" aria-label="Misi di pos ini">
          {station.requiredActivities.map((activity) => {
            const isDone = done.includes(activity.id);
            return (
              <li
                key={activity.id}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1 text-[14px] font-extrabold",
                  isDone ? "bg-surface text-success-dark" : "bg-white/25 text-white",
                )}
              >
                {isDone ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                {activity.title}
                <span className="sr-only">{isDone ? "(selesai)" : "(belum selesai)"}</span>
              </li>
            );
          })}
          {completed && (
            <li className="flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-[14px] font-extrabold text-text">
              <Flag size={16} aria-hidden="true" /> Pos selesai!
            </li>
          )}
        </ul>
      </section>

      <div className="grid min-h-0 flex-1 grid-cols-1 phone:flex-none phone:content-start min-[820px]:grid-cols-[330px_minmax(0,1fr)] gap-4">
        <aside className="flex min-h-0 flex-col gap-2">
          <GuideBubble line={station.explanationKey} autoPlay layout="stack" listenLabel="Dengar Pembahasan" />
          {mission}
          <nav aria-label="Navigasi pos" className="mt-auto phone:mt-1 grid grid-cols-[auto_1fr] gap-2 max-[359px]:grid-cols-1">
            <ButtonLink
              to={prev ? prev.path : ROUTES.map}
              variant="secondary"
              className="min-h-11 whitespace-nowrap px-2 text-[15px]"
              icon={<ArrowLeft size={18} aria-hidden="true" />}
            >
              {prev ? `Pos ${prev.number}` : "Peta"}
            </ButtonLink>
            {next ? (
              <ButtonLink
                to={next.path}
                variant={completed ? "mission" : "secondary"}
                className="min-h-11 whitespace-nowrap px-2 text-[15px]"
                icon={<ArrowRight size={18} aria-hidden="true" />}
              >
                Lanjut ke Pos {next.number}
              </ButtonLink>
            ) : (
              <ButtonLink to={ROUTES.map} variant={completed ? "mission" : "secondary"} className="min-h-11 whitespace-nowrap px-2 text-[15px]" icon={<ArrowRight size={18} aria-hidden="true" />}>
                Ke Peta
              </ButtonLink>
            )}
          </nav>
        </aside>
        <div className="flex min-h-0 flex-col overflow-y-auto overflow-x-hidden">{children}</div>
      </div>
    </AdventureLayout>
  );
}
