import { ListOrdered, Map, Users } from "lucide-react";
import { Link } from "react-router";
import { ROUTES } from "../../app/routes";
import { useSession } from "../../hooks/useSession";
import { SoundSettingsButton } from "../audio/SoundToggle";
import { ButtonLink } from "../ui/Button";
import { CompassLogo } from "./CompassLogo";
import { ReaderTurn } from "./ReaderTurn";

interface AdventureHeaderProps {
  showMapButton?: boolean;
  showReaderTurn?: boolean;
}

export function AdventureHeader({ showMapButton = true, showReaderTurn = false }: AdventureHeaderProps) {
  const { state } = useSession();
  const session = state.activeSession;
  return (
    <header className="z-30 mx-6 mt-3 shrink-0 phone:mx-3 phone:mt-2 rounded-[22px] border-b-4 border-sun bg-surface/95 shadow-card">
      <div className="flex min-h-[60px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-1.5 phone:gap-x-2 phone:px-3 phone:py-2">
        <Link to={session ? ROUTES.map : ROUTES.cover} className="flex items-center gap-2 rounded-button pr-2">
          <CompassLogo size={36} />
          <span className="hidden text-[17px] font-black leading-tight sm:block">
            <span className="text-ocean-dark">Peta Petualangan</span>
            <br />
            <span className="text-orange-dark">Membaca</span>
          </span>
        </Link>
        {session && (
          <p className="flex min-w-0 items-center gap-1.5 rounded-full bg-leaf px-3 py-1 text-[16px] font-extrabold text-text phone:max-w-[60vw] phone:text-[14px]">
            <Users size={18} aria-hidden="true" />
            <span className="sr-only">Nama: </span>
            <span className="truncate">{session.groupName}</span>
          </p>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2 phone:ml-0 phone:w-full">
          {showReaderTurn && session && <ReaderTurn compact />}
          <ButtonLink to={ROUTES.contents} variant="secondary" className="phone:min-h-10 phone:px-3 phone:text-[14px]" icon={<ListOrdered size={18} aria-hidden="true" />}>
            Daftar Isi
          </ButtonLink>
          <SoundSettingsButton />
          {showMapButton && session && (
            <ButtonLink to={ROUTES.map} variant="primary" className="phone:min-h-10 phone:px-3 phone:text-[14px]" icon={<Map size={18} aria-hidden="true" />}>
              Peta
            </ButtonLink>
          )}
        </div>
      </div>
    </header>
  );
}
