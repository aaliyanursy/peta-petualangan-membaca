import type { ReactNode } from "react";
import { cn } from "../../utils/cn";
import { SceneBackdrop, type SceneVariant } from "../illustrations/SceneBackdrop";
import { AdventureHeader } from "./AdventureHeader";
import { Stage } from "./Stage";
import { StorageNotice } from "./StorageNotice";

interface AdventureLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showMapButton?: boolean;
  showReaderTurn?: boolean;
  /** Latar ilustrasi kontekstual halaman (CR-11). */
  scene?: SceneVariant;
  className?: string;
}

/** Tata letak halaman: header mengambang + area konten yang selalu muat satu layar. */
export function AdventureLayout({
  children,
  showHeader = true,
  showMapButton = true,
  showReaderTurn = false,
  scene = "map",
  className,
}: AdventureLayoutProps) {
  return (
    <Stage backdrop={<SceneBackdrop variant={scene} />}>
      {showHeader && <AdventureHeader showMapButton={showMapButton} showReaderTurn={showReaderTurn} />}
      <StorageNotice />
      <main id="konten" className={cn("relative flex min-h-0 w-full flex-1 flex-col px-6 pb-4 pt-3 phone:flex-none phone:px-3 phone:pb-6", className)}>
        {children}
      </main>
    </Stage>
  );
}
