import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Award, BookOpenCheck, Settings2 } from "lucide-react";
import { ROUTES } from "../app/routes";
import { GuideBubble } from "../components/guide/GuideBubble";
import { AdventureLayout } from "../components/layout/AdventureLayout";
import { Button, ButtonLink } from "../components/ui/Button";
import { ConfirmationDialog } from "../components/ui/ConfirmationDialog";
import { Modal } from "../components/ui/Modal";
import { ProgressIndicator } from "../components/ui/ProgressIndicator";
import { STATION_ORDER, STATIONS } from "../data/stations";
import { AdventureMap } from "../features/adventure-map/AdventureMap";
import { useSession } from "../hooks/useSession";
import { countCompletedStations, getRecommendedStation, isPassingScore } from "../utils/progress";

/** L-02: Beranda Peta Petualangan. */
export function MapPage() {
  const navigate = useNavigate();
  const { state, resetSession } = useSession();
  const [sessionOpen, setSessionOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const progress = state.progress;
  const session = state.activeSession;
  const recommendedId = getRecommendedStation(progress);
  const recommended = recommendedId ? STATIONS[recommendedId] : null;
  const passed = isPassingScore(progress?.evaluation.score ?? null);

  return (
    <AdventureLayout showMapButton={false}>
      <div className="grid min-h-0 flex-1 grid-cols-1 phone:flex-none phone:content-start min-[820px]:grid-cols-[250px_minmax(0,1fr)] gap-3">
        <aside className="flex min-h-0 flex-col gap-3">
          <h1 className="on-scene line-clamp-2 break-words text-[22px] font-black leading-tight text-night">
            Halo, <span className="text-orange-dark">{session?.groupName}</span>! 👋
          </h1>
          <GuideBubble line="peta" autoPlay layout="stack" />
          <ProgressIndicator value={countCompletedStations(progress)} max={STATION_ORDER.length} label="Jumlah pos selesai" caption="Pos yang sudah selesai" />
          <div className="mt-auto flex flex-col gap-2 phone:mt-0">
            {passed ? (
              <ButtonLink to={ROUTES.certificate} size="lg" variant="honey" icon={<Award size={22} aria-hidden="true" />}>
                Lihat Sertifikat
              </ButtonLink>
            ) : (
              recommended && (
                <ButtonLink to={recommended.path} size="lg" variant="mission" icon={<ArrowRight size={22} aria-hidden="true" />}>
                  {progress?.stations[recommended.id].started ? "Lanjut ke" : "Mulai"} Pos {recommended.number}
                </ButtonLink>
              )
            )}
            <div className="grid grid-cols-1 gap-2">
              <ButtonLink to={ROUTES.guide} variant="grape" className="whitespace-nowrap px-3!" icon={<BookOpenCheck size={20} aria-hidden="true" />}>
                Petunjuk & Informasi
              </ButtonLink>
              <Button variant="secondary" onClick={() => setSessionOpen(true)} icon={<Settings2 size={20} aria-hidden="true" />}>
                Sesi
              </Button>
            </div>
          </div>
        </aside>
        <div className="flex min-h-0 items-center phone:block">
          <AdventureMap progress={progress} recommended={passed ? null : recommendedId} />
        </div>
      </div>

      <Modal open={sessionOpen} title="Sesi Petualangan" onClose={() => setSessionOpen(false)}>
        {session && (
          <div className="flex flex-col gap-3 text-[18px]">
            <p>
              <strong>Nama:</strong> {session.groupName}
            </p>
            <p>
              <strong>Pos selesai:</strong> {countCompletedStations(progress)} dari {STATION_ORDER.length}
            </p>
            <p className="rounded-card bg-mist px-4 py-2.5 text-[16px]">
              Progres tersimpan otomatis di laptop ini. Kalian bisa menutup aplikasi dan melanjutkan nanti.
            </p>
            {session.readingOrder.length > 0 && (
              <div>
                <strong>Urutan membaca:</strong>
                <ol className="list-decimal pl-6">
                  {session.readingOrder.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ol>
              </div>
            )}
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-[15px] text-muted">Untuk kelompok lain, hapus sesi ini dulu (minta bantuan guru).</p>
              <Button
                variant="danger"
                onClick={() => {
                  setSessionOpen(false);
                  setConfirmReset(true);
                }}
              >
                Hapus Sesi / Mulai Baru
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={confirmReset}
        title="Hapus sesi ini?"
        message={`Semua progres ${session?.groupName ?? ""} akan dihapus dari perangkat ini dan tidak dapat dikembalikan.`}
        confirmLabel="Ya, Hapus Sesi"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          resetSession();
          navigate(ROUTES.cover);
        }}
      />
    </AdventureLayout>
  );
}
