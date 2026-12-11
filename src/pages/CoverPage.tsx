import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, ListOrdered, Network, Play, Sparkles, UserRound, UsersRound } from "lucide-react";
import { ROUTES } from "../app/routes";
import { SoundSettingsButton } from "../components/audio/SoundToggle";
import { GuideBubble } from "../components/guide/GuideBubble";
import { SceneBackdrop } from "../components/illustrations/SceneBackdrop";
import { Stage } from "../components/layout/Stage";
import { StorageNotice } from "../components/layout/StorageNotice";
import { Button } from "../components/ui/Button";
import { ConfirmationDialog } from "../components/ui/ConfirmationDialog";
import { guideLine } from "../data/assetManifest";
import { siteConfig } from "../config/siteConfig";
import { OPENING } from "../data/journey";
import { useAudioManager } from "../hooks/useAudio";
import { useSession } from "../hooks/useSession";
import type { NarrationKey } from "../types/content";
import { filledMembers, hasErrors, MAX_MEMBERS, validateIdentity, type IdentityErrors } from "../utils/groupValidation";
import { countCompletedStations } from "../utils/progress";
import { cn } from "../utils/cn";

type Stage = "greet" | "name" | "celebrate";

/** L-01: Halaman Pembuka & Identitas Kelompok. */
export function CoverPage() {
  const navigate = useNavigate();
  const audio = useAudioManager();
  const { state, startSession, resetSession } = useSession();
  const session = state.activeSession;
  const [stage, setStage] = useState<Stage>("greet");
  const [guide, setGuide] = useState<NarrationKey>("sapaan");
  const [name, setName] = useState("");
  const [members, setMembers] = useState<string[]>(Array(MAX_MEMBERS).fill(""));
  const [errors, setErrors] = useState<IdentityErrors>({});
  const [confirmNew, setConfirmNew] = useState(false);

  const say = (key: NarrationKey) => {
    setGuide(key);
    audio.play(guideLine(key).audioSrc, `guide:${key}`, "effect");
  };

  const start = () => {
    setStage("name");
    say("setelahMulai");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateIdentity(name, members);
    setErrors(result);
    if (hasErrors(result)) {
      if (result.name) say("namaKosong");
      return;
    }
    const filled = filledMembers(members);
    startSession({ groupName: name.trim().replace(/\s+/g, " "), members: filled, readingOrder: filled });
    // Layar perayaan: teks di layar sama persis dengan suara pemandu (CR-07).
    setStage("celebrate");
    say("namaTerisi");
  };

  const greetingLine: NarrationKey = stage === "celebrate" ? "namaTerisi" : session ? "sapaan" : guide;

  return (
    <Stage backdrop={<SceneBackdrop />}>
    <div className="relative flex h-full min-h-[680px] flex-col phone:min-h-screen">
      <div className="relative z-10">
        <StorageNotice />
      </div>
      <div className="absolute right-5 top-4 z-20 flex gap-2 phone:static phone:justify-end phone:px-3 phone:pt-3">
        <SoundSettingsButton />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center gap-3 px-6 pb-4 pt-6 text-center phone:px-3 phone:pt-2">
        <div className="animate-pop-in">
          <p className="mx-auto mb-1 inline-flex items-center gap-2 rounded-full bg-surface/90 px-4 py-1 text-[16px] font-extrabold text-grape-dark shadow-card">
            <Sparkles size={18} aria-hidden="true" /> {OPENING.topic}
          </p>
          <h1 className="title-candy text-[58px] font-black leading-[1.1] phone:text-[38px]">{OPENING.title}</h1>
          <p className="mt-2 inline-block rounded-full bg-ocean-dark px-5 py-1.5 text-[20px] font-extrabold phone:px-4 phone:text-[16px] text-white shadow-[0_4px_0_#114a80]">
            {OPENING.subtitle}
          </p>
        </div>

        <section className="grid w-full max-w-[980px] items-end gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <GuideBubble
            line={greetingLine}
            // Sapaan rekaman klien diputar otomatis bila browser mengizinkan; tombol Dengar tetap ada.
            autoPlay={greetingLine === "sapaan"}
            mood={stage === "name" ? "cheer" : "wave"} size="lg" className="text-left" />

          <div className="mb-4 rounded-[28px] border-4 border-surface bg-surface/95 p-5 text-left shadow-popup phone:mb-2 phone:p-4">
            {stage === "celebrate" && session ? (
              <div role="status" className="flex flex-col items-center gap-3 py-1 text-center animate-bounce-in">
                <span className="text-[44px] leading-none" aria-hidden="true">
                  🎉
                </span>
                <p className="text-[24px] font-black leading-snug text-leaf-dark">{guideLine("namaTerisi").text}</p>
                <p className="text-[17px]">
                  Nama regu: <strong className="text-orange-dark">{session.groupName}</strong>
                </p>
                <Button size="lg" variant="mission" onClick={() => navigate(ROUTES.map)} icon={<Play size={22} aria-hidden="true" />}>
                  Buka Peta Petualangan
                </Button>
              </div>
            ) : session ? (
              <div className="flex flex-col gap-3">
                <p className="text-[18px]">
                  Halo, <strong className="text-orange-dark">{session.groupName}</strong>! Petualanganmu tersimpan ·{" "}
                  {countCompletedStations(state.progress)} dari 4 pos selesai.
                </p>
                <Button size="lg" onClick={() => navigate(ROUTES.map)} icon={<Play size={22} aria-hidden="true" />}>
                  Lanjutkan Petualangan
                </Button>
                <Button variant="secondary" onClick={() => setConfirmNew(true)} icon={<UsersRound size={20} aria-hidden="true" />}>
                  Mulai dengan Nama Baru
                </Button>
              </div>
            ) : stage === "greet" ? (
              <div className="flex flex-col items-center gap-3 py-2 text-center">
                <p className="text-[18px] font-bold">Siap berpetualang membaca hari ini?</p>
                <Button size="lg" onClick={start} className="min-w-60 text-[26px] phone:w-full phone:min-w-0" icon={<Play size={26} aria-hidden="true" />}>
                  {OPENING.startLabel}
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="flex flex-col gap-3 animate-fade-in">
                <label htmlFor="nama-kelompok" className="text-[20px] font-extrabold text-ocean-dark">
                  {OPENING.nameLabel}
                </label>
                <input
                  id="nama-kelompok"
                  value={name}
                  maxLength={40}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={OPENING.namePlaceholder}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "nama-error" : undefined}
                  autoComplete="off"
                  autoFocus
                  className={cn(
                    "w-full rounded-input border-[3px] bg-surface px-4 py-3 text-[22px] font-bold focus:border-ocean focus:outline-none",
                    errors.name ? "border-error" : "border-sun",
                  )}
                />
                {errors.name && (
                  <p id="nama-error" role="alert" className="text-[16px] font-bold text-error">
                    {errors.name}
                  </p>
                )}
                <details className="rounded-card bg-lilac/70 px-4 py-2">
                  <summary className="cursor-pointer text-[16px] font-extrabold text-grape-dark">
                    + {OPENING.membersLabel}
                  </summary>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {members.map((value, index) => (
                      <input
                        key={index}
                        aria-label={`Anggota ${index + 1}`}
                        placeholder={`Anggota ${index + 1}`}
                        value={value}
                        maxLength={20}
                        onChange={(event) => {
                          const next = [...members];
                          next[index] = event.target.value;
                          setMembers(next);
                        }}
                        className="rounded-input border-2 border-grape/30 bg-surface px-3 py-2 text-[17px] focus:border-grape focus:outline-none"
                      />
                    ))}
                  </div>
                  {errors.members && (
                    <p role="alert" className="mt-1 text-[15px] font-bold text-error">
                      {errors.members}
                    </p>
                  )}
                </details>
                <Button type="submit" size="lg" icon={<ArrowRight size={22} aria-hidden="true" />}>
                  {OPENING.continueLabel}
                </Button>
              </form>
            )}
          </div>
        </section>

        <footer className="mt-auto flex flex-wrap items-center justify-center gap-3 rounded-full bg-surface/90 py-2 pl-3 pr-2 shadow-card phone:gap-2 phone:rounded-card phone:px-3 phone:py-3">
          {siteConfig.owner.avatar ? (
            <img src={siteConfig.owner.avatar} alt="" aria-hidden="true" className="size-9 rounded-full border-2 border-surface object-cover shadow-card" />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-full bg-berry text-white" aria-hidden="true">
              <UserRound size={20} />
            </span>
          )}
          {siteConfig.owner.displayName && (
            <p className="text-[16px]">
              <span className="font-semibold text-muted">Dikembangkan oleh: </span>
              <strong>{siteConfig.owner.displayName}</strong>
              {siteConfig.owner.nim && <span className="text-muted"> · NIM {siteConfig.owner.nim}</span>}
            </p>
          )}
          <Link
            to={siteConfig.owner.displayName ? ROUTES.profile : ROUTES.guide}
            className="rounded-full bg-grape-dark px-4 py-1.5 text-[15px] font-extrabold text-white shadow-[0_3px_0_#45289c] hover:brightness-110"
          >
            Petunjuk & Informasi
          </Link>
          <Link
            to={ROUTES.contents}
            className="inline-flex items-center gap-1.5 rounded-full bg-ocean-dark px-4 py-1.5 text-[15px] font-extrabold text-white shadow-[0_3px_0_#114a80] hover:brightness-110"
          >
            <ListOrdered size={16} aria-hidden="true" /> Daftar Isi
          </Link>
          <Link
            to={ROUTES.navigation}
            className="inline-flex items-center gap-1.5 rounded-full bg-leaf-dark px-4 py-1.5 text-[15px] font-extrabold text-white shadow-[0_3px_0_#1b5e2a] hover:brightness-110"
          >
            <Network size={16} aria-hidden="true" /> Struktur Navigasi
          </Link>
        </footer>
      </main>

      <ConfirmationDialog
        open={confirmNew}
        title="Mulai dengan nama baru?"
        message={`Progres ${session?.groupName ?? ""} akan dihapus dari perangkat ini. Lanjutkan?`}
        confirmLabel="Ya, Mulai Baru"
        danger
        onCancel={() => setConfirmNew(false)}
        onConfirm={() => {
          resetSession();
          setConfirmNew(false);
          setStage("name");
          say("setelahMulai");
        }}
      />
    </div>
    </Stage>
  );
}
