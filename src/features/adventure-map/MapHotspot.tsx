import { Check } from "lucide-react";
import { Link } from "react-router";
import type { MAP_IMAGE_SPOTS } from "../../data/mapPositions";
import type { StationDefinition } from "../../types/content";
import type { StationStatus } from "../../utils/progress";
import { cn } from "../../utils/cn";

type Spot = (typeof MAP_IMAGE_SPOTS)[keyof typeof MAP_IMAGE_SPOTS];

const statusText: Record<StationStatus, string> = {
  "not-started": "Belum dimulai",
  "in-progress": "Sedang dikerjakan",
  completed: "Selesai",
};

/** Teks pendek di papan nama: muat di papan dan mudah dibaca anak. */
function shortStatus(status: StationStatus, recommended: boolean): string | null {
  if (status === "completed") return "✓ Selesai";
  if (recommended) return "Ayo ke sini!";
  if (status === "in-progress") return "Dikerjakan";
  return null;
}

interface MapHotspotProps {
  station: StationDefinition;
  status: StationStatus;
  recommended: boolean;
  spot: Spot;
}

/**
 * Satu pos pada gambar peta jalur: lingkaran nomor menjadi tombol bulat besar, dan papan nama di
 * gambar ditimpa papan HTML (nama pos dari aplikasi + status dengan teks, tidak hanya warna).
 * Tanpa animasi berulang agar tidak membuat pusing.
 */
export function MapHotspot({ station, status, recommended, spot }: MapHotspotProps) {
  const { circle, label, color } = spot;
  const extra = shortStatus(status, recommended);
  const ariaLabel = `Pos ${station.number}: ${station.title}. ${statusText[status]}${recommended ? ". Ayo ke sini berikutnya" : ""}`;

  return (
    <>
      <Link
        to={station.path}
        aria-label={ariaLabel}
        style={{ left: `${circle.x}%`, top: `${circle.y}%`, width: `${circle.r * 2}%` }}
        className="group absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:ring-[0.6cqw] focus-visible:ring-night"
      >
        {/* Cincin sorot: kuning putus-putus untuk pos berikutnya, muncul juga saat disorot mouse. */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-[14%] rounded-full transition-opacity duration-150",
            recommended
              ? "border-[0.6cqw] border-sun bg-sun/25 opacity-100 shadow-[0_0_0_0.5cqw_rgba(255,212,59,0.35)]"
              : "border-[0.45cqw] border-dashed border-sun opacity-0 group-hover:opacity-100",
          )}
        />
        {status === "completed" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[10%] -top-[10%] flex size-[40%] items-center justify-center rounded-full border-[0.3cqw] border-white bg-success-dark text-white shadow-card"
          >
            <Check className="size-[70%]" strokeWidth={3.5} />
          </span>
        )}
      </Link>

      {/* Papan nama (ikut bisa diklik dengan mouse; untuk pembaca layar cukup tombol lingkaran). */}
      <Link
        to={station.path}
        tabIndex={-1}
        aria-hidden="true"
        style={{
          left: `${label.x}%`,
          top: `${label.y}%`,
          minWidth: `${label.w}%`,
          minHeight: `${label.h}%`,
          borderColor: color,
        }}
        className={cn(
          "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-[1.3cqw] border-[0.4cqw] px-[1.2cqw] py-[0.4cqw] text-center shadow-card transition-transform duration-150 hover:-translate-y-[54%]",
          recommended ? "bg-[#fff4c2]" : "bg-white",
        )}
      >
        <span className="whitespace-nowrap text-[max(10px,2.35cqw)] font-extrabold leading-tight text-night">
          {station.shortTitle}
        </span>
        <span style={{ color }} className="whitespace-nowrap text-[max(9px,1.8cqw)] font-extrabold leading-tight">
          Pos {station.number}
          {extra && <span className={status === "completed" ? "text-success-dark" : "text-night"}> · {extra}</span>}
        </span>
      </Link>
    </>
  );
}
