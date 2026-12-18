import { WorldMap } from "../../components/illustrations/WorldMap";
import { MAP_IMAGE } from "../../data/assetManifest";
import { MAP_IMAGE_SIZE, MAP_IMAGE_SPOTS, MAP_POSITIONS } from "../../data/mapPositions";
import { STATION_ORDER, STATIONS } from "../../data/stations";
import type { LearningProgress, StationId } from "../../types/session";
import { getStationStatus } from "../../utils/progress";
import { MapHotspot } from "./MapHotspot";
import { MapLocation } from "./MapLocation";
import { Link } from "react-router";
import { cn } from "../../utils/cn";

interface AdventureMapProps {
  progress: LearningProgress | null;
  recommended: StationId | null;
}

/** Peta sebagai pusat navigasi: gambar peta klien (cadangan: peta SVG); versi daftar untuk layar sempit. */
export function AdventureMap({ progress, recommended }: AdventureMapProps) {
  return (
    <>
      {MAP_IMAGE ? (
        <nav
          aria-label="Peta empat pos"
          className="w-full"
        >
          <div className="@container relative w-full" style={{ aspectRatio: `${MAP_IMAGE_SIZE.width} / ${MAP_IMAGE_SIZE.height}` }}>
            <img
              src={MAP_IMAGE}
              alt="Peta jalur petualangan: Pos 1 Gerbang Huruf, Pos 2 Hutan Suku Kata, Pos 3 Kampung Cerita, Pos 4 Puncak Tantangan"
              className="absolute inset-0 h-full w-full select-none"
              draggable={false}
            />
            {STATION_ORDER.map((id) => (
              <MapHotspot
                key={id}
                station={STATIONS[id]}
                status={getStationStatus(progress, id)}
                recommended={recommended === id}
                spot={MAP_IMAGE_SPOTS[id]}
              />
            ))}
          </div>
        </nav>
      ) : (
        <nav aria-label="Peta empat pos" className="relative aspect-[1200/520] w-full overflow-hidden rounded-popup shadow-popup phone:hidden">
          <WorldMap className="absolute inset-0 h-full w-full" />
          {STATION_ORDER.map((id, index) => (
            <MapLocation
              key={id}
              index={index}
              station={STATIONS[id]}
              status={getStationStatus(progress, id)}
              recommended={recommended === id}
              x={MAP_POSITIONS[id].x}
              y={MAP_POSITIONS[id].y}
            />
          ))}
        </nav>
      )}
      <nav aria-label="Daftar pos" className="mt-3 hidden phone:block">
        <ol className="flex flex-col gap-3">
          {STATION_ORDER.map((id) => {
            const station = STATIONS[id];
            const status = getStationStatus(progress, id);
            return (
              <li key={id}>
                <Link
                  to={station.path}
                  style={{ borderColor: MAP_IMAGE_SPOTS[id].color }}
                  className={cn("flex items-center gap-3 rounded-card border-[3px] p-4 shadow-card", recommended === id ? "bg-[#fff4c2]" : "bg-surface")}
                >
                  <span
                    style={{ backgroundColor: MAP_IMAGE_SPOTS[id].color }}
                    className="flex size-12 shrink-0 items-center justify-center rounded-full border-4 border-white text-[22px] font-extrabold text-white shadow-card"
                  >
                    {station.number}
                  </span>
                  <span className="flex-1">
                    <span className="block text-[20px] font-extrabold">{station.shortTitle}</span>
                    <span className="text-[15px] font-bold text-muted">
                      {status === "completed" ? "✓ Selesai" : status === "in-progress" ? "Sedang dikerjakan" : "Belum dimulai"}
                      {recommended === id && " · Ayo ke sini!"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
