import type { ReactNode } from "react";
import { Link } from "react-router";
import { Award, BookOpenCheck, Network, CheckCircle2, CircleDashed, Footprints, Home, Lock, Map, Target, UserRound } from "lucide-react";
import { ROUTES } from "../app/routes";
import { AdventureLayout } from "../components/layout/AdventureLayout";
import { siteConfig } from "../config/siteConfig";
import { STATION_ORDER, STATIONS } from "../data/stations";
import { useSession } from "../hooks/useSession";
import { cn } from "../utils/cn";
import { getStationStatus, isPassingScore, type StationStatus } from "../utils/progress";

interface TocEntry {
  key: string;
  title: string;
  description: string;
  to: string;
  icon: ReactNode;
  badge: string;
  needsSession?: boolean;
  status?: StationStatus;
  locked?: boolean;
}

const BADGE_TONE: Record<string, string> = {
  start: "bg-ocean-dark",
  info: "bg-grape-dark",
  map: "bg-leaf-dark",
  coral: "bg-orange-dark",
  forest: "bg-leaf-dark",
  sky: "bg-ocean-dark",
  lavender: "bg-grape-dark",
  award: "bg-berry-dark",
};

const STATUS_TEXT: Record<StationStatus, string> = {
  "not-started": "Belum dimulai",
  "in-progress": "Sedang dikerjakan",
  completed: "Selesai",
};

/** L-03: Daftar Isi — semua bagian media dalam satu layar, bisa langsung dibuka. */
export function TableOfContentsPage() {
  const { state } = useSession();
  const session = state.activeSession;
  const progress = state.progress;
  const passed = isPassingScore(progress?.evaluation.score ?? null);

  const entries: TocEntry[] = [
    {
      key: "pembuka",
      title: "Halaman Pembuka",
      description: "Sapaan pemandu dan tulis nama kelompok.",
      to: ROUTES.cover,
      icon: <Home size={22} aria-hidden="true" />,
      badge: "start",
    },
    ...(siteConfig.owner.displayName
      ? [
          {
            key: "profil",
            title: "Profil",
            description: "Profil pengembang media.",
            to: ROUTES.profile,
            icon: <UserRound size={22} aria-hidden="true" />,
            badge: "info",
          },
        ]
      : []),
    {
      key: "panduan",
      title: "Petunjuk Penggunaan",
      description: "Cara bermain, kerja kelompok, dan suara.",
      to: ROUTES.guide,
      icon: <BookOpenCheck size={22} aria-hidden="true" />,
      badge: "info",
    },
    {
      key: "tujuan",
      title: "CP, TP & ITP",
      description: "Capaian dan tujuan pembelajaran.",
      to: `${ROUTES.guide}?tab=tujuan`,
      icon: <Target size={22} aria-hidden="true" />,
      badge: "info",
    },
    {
      key: "peta",
      title: "Peta Petualangan",
      description: "Menu utama dan jalur empat pos.",
      to: ROUTES.map,
      icon: <Map size={22} aria-hidden="true" />,
      badge: "map",
      needsSession: true,
    },
    ...STATION_ORDER.map((id) => {
      const station = STATIONS[id];
      return {
        key: id,
        title: `Pos ${station.number}: ${station.title}`,
        description: station.goal,
        to: station.path,
        icon: <span className="text-[20px] font-black">{station.number}</span>,
        badge: station.theme,
        needsSession: true,
        status: session ? getStationStatus(progress, id) : undefined,
      };
    }),
    {
      key: "sertifikat",
      title: "Apresiasi & Sertifikat",
      description: "Terbuka kalau skor kuis evaluasi 70 atau lebih.",
      to: ROUTES.certificate,
      icon: <Award size={22} aria-hidden="true" />,
      badge: "award",
      needsSession: true,
      locked: Boolean(session) && !passed,
    },
  ];

  return (
    <AdventureLayout scene="info">
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h1 className="on-scene text-[30px] font-black leading-tight text-night">Daftar Isi</h1>
          <p className="on-scene text-[17px] font-bold text-muted">
            {session ? "Klik bagian yang ingin dibuka." : "Tulis nama kelompok di Halaman Pembuka dulu untuk membuka peta dan pos."}
          </p>
          <Link
            to={ROUTES.navigation}
            className="inline-flex items-center gap-1.5 rounded-full bg-grape-dark px-4 py-1.5 text-[16px] font-extrabold text-white shadow-[0_3px_0_#45289c] hover:brightness-110"
          >
            <Network size={18} aria-hidden="true" /> Struktur Navigasi
          </Link>
        </div>
        <ol className="grid min-h-0 flex-1 auto-rows-[minmax(min-content,1fr)] grid-cols-1 gap-2.5 overflow-y-auto p-1 phone:auto-rows-auto phone:overflow-visible min-[820px]:grid-cols-2">
          {entries.map((entry, index) => {
            const disabled = entry.needsSession && !session;
            const content = (
              <>
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-full text-white shadow-card",
                    BADGE_TONE[entry.badge],
                  )}
                >
                  {entry.icon}
                </span>
                <span className="min-w-0 flex-1">
                  {/* Status sebaris dengan judul agar penjelasan memakai lebar kartu penuh. */}
                  <span className="flex items-center justify-between gap-2 phone:flex-wrap phone:gap-y-1">
                    <span className="text-[18px] font-black leading-tight text-night">
                      <span className="text-muted">{index + 1}. </span>
                      {entry.title}
                    </span>
                    {entry.status && (
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[14px] font-extrabold",
                          entry.status === "completed" ? "bg-mist text-success-dark" : "bg-cream text-muted",
                        )}
                      >
                        {entry.status === "completed" ? (
                          <CheckCircle2 size={16} aria-hidden="true" />
                        ) : entry.status === "in-progress" ? (
                          <Footprints size={16} aria-hidden="true" />
                        ) : (
                          <CircleDashed size={16} aria-hidden="true" />
                        )}
                        {STATUS_TEXT[entry.status]}
                      </span>
                    )}
                    {(disabled || entry.locked) && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream px-2.5 py-0.5 text-[14px] font-extrabold text-muted">
                        <Lock size={16} aria-hidden="true" /> {disabled ? "Tulis nama dulu" : "Belum terbuka"}
                      </span>
                    )}
                  </span>
                  <span className="block text-[15px] leading-snug text-muted">{entry.description}</span>
                </span>
              </>
            );
            const base = "flex h-full items-center gap-3 rounded-card border-[3px] bg-surface px-4 py-2 shadow-card";
            return (
              <li key={entry.key}>
                {disabled ? (
                  <div aria-disabled="true" className={cn(base, "border-sand opacity-70")}>
                    {content}
                  </div>
                ) : (
                  <Link
                    to={entry.to}
                    className={cn(base, "border-sun transition-transform duration-150 hover:-translate-y-0.5 hover:bg-white")}
                  >
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </AdventureLayout>
  );
}
