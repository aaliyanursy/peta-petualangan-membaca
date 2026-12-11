import { CheckCircle2, CircleDashed, Footprints, Sparkles } from "lucide-react";
import { Link } from "react-router";
import type { StationDefinition } from "../../types/content";
import type { StationStatus } from "../../utils/progress";
import { cn } from "../../utils/cn";

const statusText: Record<StationStatus, string> = {
  "not-started": "Belum dimulai",
  "in-progress": "Sedang dikerjakan",
  completed: "Selesai",
};

interface MapHotspotProps {
  station: StationDefinition;
  status: StationStatus;
  recommended: boolean;
  area: { left: number; top: number; width: number; height: number };
  badge: { x: number; y: number };
}

/**
 * Pos pada gambar peta klien: pulau pos di gambar menjadi tombol yang bisa diklik. Gambar tidak
 * ditimpa; hanya label status kecil yang ditaruh di atas papan nama.
 */
export function MapHotspot({ station, status, recommended, area, badge }: MapHotspotProps) {
  const StatusIcon = status === "completed" ? CheckCircle2 : status === "in-progress" ? Footprints : CircleDashed;
  return (
    <>
      <Link
        to={station.path}
        style={{ left: `${area.left}%`, top: `${area.top}%`, width: `${area.width}%`, height: `${area.height}%` }}
        aria-label={`Pos ${station.number}: ${station.title}. ${statusText[status]}${recommended ? ". Disarankan berikutnya" : ""}`}
        className={cn(
          "peer absolute rounded-[28px] border-4 border-transparent transition-[border-color,background-color] duration-200",
          "hover:border-sun hover:bg-white/15",
          recommended && "border-dashed border-sun/90",
        )}
      />
      <span
        aria-hidden="true"
        style={{ left: `${badge.x}%`, top: `${badge.y}%` }}
        className={cn(
          "pointer-events-none absolute flex -translate-x-1/2 phone:hidden -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border-2 px-2.5 py-0.5 text-[14px] font-extrabold shadow-card",
          recommended
            ? "border-surface bg-berry-dark text-white"
            : status === "completed"
              ? "border-surface bg-success-dark text-white"
              : "border-sun bg-surface text-night",
        )}
      >
        {recommended ? <Sparkles size={15} /> : <StatusIcon size={15} />}
        {recommended ? "Disarankan" : statusText[status]}
      </span>
    </>
  );
}
