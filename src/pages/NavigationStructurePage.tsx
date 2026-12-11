import { useRef, useState } from "react";
import { ArrowRight, ListOrdered, Lock, MousePointerClick } from "lucide-react";
import { ROUTES } from "../app/routes";
import { AdventureLayout } from "../components/layout/AdventureLayout";
import { ButtonLink } from "../components/ui/Button";
import { NAVIGATION_IMAGE } from "../data/assetManifest";
import { NAVIGATION_NODES } from "../data/navigationStructure";
import { useSession } from "../hooks/useSession";
import { cn } from "../utils/cn";

/** Struktur Navigasi Media: tiap kotak L-01–L-12 pada gambar bisa diklik untuk melihat penjelasannya. */
export function NavigationStructurePage() {
  const { state } = useSession();
  const hasSession = Boolean(state.activeSession);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const select = (id: string) => {
    setSelectedId(id);
    // Di HP panel penjelasan ada di bawah gambar: gulir ke sana agar langsung terlihat.
    if (window.innerWidth < 820) requestAnimationFrame(() => panel.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" }));
  };
  const selected = NAVIGATION_NODES.find((node) => node.id === selectedId) ?? null;
  const locked = selected ? selected.needsSession && !hasSession : false;

  return (
    <AdventureLayout scene="info">
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 min-[820px]:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex min-h-0 items-center justify-center">
          <div className="relative aspect-[1344/756] max-h-full w-full overflow-hidden rounded-popup bg-sky shadow-popup">
            {NAVIGATION_IMAGE && (
              <img
                src={NAVIGATION_IMAGE}
                alt="Struktur Navigasi Media Peta Petualangan Membaca, dari L-01 Halaman Pembuka sampai L-12 Halaman Penutup"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            {NAVIGATION_NODES.map((node) => (
              <button
                key={`${node.id}-legend`}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => select(node.id)}
                style={{
                  left: `${node.legendArea.left}%`,
                  top: `${node.legendArea.top}%`,
                  width: `${node.legendArea.width}%`,
                  height: `${node.legendArea.height}%`,
                }}
                className={cn(
                  "absolute cursor-pointer rounded-[10px] border-[3px] transition-[border-color,background-color] duration-150",
                  selectedId === node.id ? "border-berry-dark bg-white/25" : "border-transparent hover:border-sun hover:bg-white/20",
                )}
              />
            ))}
            {NAVIGATION_NODES.map((node) => (
              <button
                key={node.id}
                type="button"
                aria-pressed={selectedId === node.id}
                aria-label={`${node.code}: ${node.title}`}
                onClick={() => select(node.id)}
                style={{
                  left: `${node.area.left}%`,
                  top: `${node.area.top}%`,
                  width: `${node.area.width}%`,
                  height: `${node.area.height}%`,
                }}
                className={cn(
                  "absolute cursor-pointer rounded-[14px] border-4 transition-[border-color,background-color] duration-150",
                  selectedId === node.id ? "border-berry-dark bg-white/20" : "border-transparent hover:border-sun hover:bg-white/15",
                )}
              />
            ))}
          </div>
        </div>

        <aside className="flex min-h-0 flex-col gap-3">
          <h1 className="on-scene self-start text-[26px] font-black leading-tight text-night">Struktur Navigasi</h1>
          <div ref={panel} aria-live="polite" className="flex flex-1 flex-col gap-3 phone:min-h-48 rounded-card border-[3px] border-sun bg-surface p-4 shadow-card">
            {selected ? (
              <>
                <span className="self-start rounded-full bg-grape-dark px-3 py-0.5 text-[15px] font-extrabold text-white">{selected.code}</span>
                <h2 className="text-[21px] font-black leading-tight text-night">{selected.title}</h2>
                <p className="text-[17px] leading-snug">{selected.description}</p>
                <div className="mt-auto">
                  {locked ? (
                    <p className="flex items-start gap-2 rounded-card bg-cream px-3 py-2 text-[15px] font-bold text-muted">
                      <Lock size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                      Tulis nama kelompok di Halaman Pembuka dulu untuk membuka bagian ini.
                    </p>
                  ) : (
                    <ButtonLink to={selected.to} className="w-full" icon={<ArrowRight size={20} aria-hidden="true" />}>
                      Buka {selected.code}
                    </ButtonLink>
                  )}
                </div>
              </>
            ) : (
              <p className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-[17px] font-bold text-muted">
                <MousePointerClick size={36} className="text-grape-dark" aria-hidden="true" />
                Klik salah satu kotak di gambar untuk melihat penjelasan singkatnya.
              </p>
            )}
          </div>
          <ButtonLink to={ROUTES.contents} variant="secondary" icon={<ListOrdered size={20} aria-hidden="true" />}>
            Daftar Isi
          </ButtonLink>
        </aside>
      </div>
    </AdventureLayout>
  );
}
