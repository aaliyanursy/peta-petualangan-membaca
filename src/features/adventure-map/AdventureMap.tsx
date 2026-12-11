import { WorldMap } from "../../components/illustrations/WorldMap";
import { MAP_IMAGE } from "../../data/assetManifest";
import { MAP_IMAGE_HOTSPOTS, MAP_POSITIONS } from "../../data/mapPositions";
import { STATION_ORDER, STATIONS } from "../../data/stations";
import type { LearningProgress, StationId } from "../../types/session";
import { getStationStatus } from "../../utils/progress";
import { MapHotspot } from "./MapHotspot";
import { MapLocation } from "./MapLocation";
import { Link } from "react-router";

interface AdventureMapProps {
  progress: LearningProgress | null;
  recommended: StationId | null;
}

/** Peta sebagai pusat navigasi: gambar peta klien (cadangan: peta SVG); versi daftar untuk layar sempit. */
export function AdventureMap({ progress, recommended }: AdventureMapProps) {
  return (
    <>
      {MAP_IMAGE ? (
        <nav aria-label="Peta empat pos" className="relative aspect-[1344/756] w-full overflow-hidden rounded-popup shadow-popup phone:rounded-card">
          <img
            src={MAP_IMAGE}
            alt="Peta Petualangan Membaca: Pos 1 Gerbang Huruf & Bunyi, Pos 2 Hutan Suku Kata, Pos 3 Kampung Cerita, Pos 4 Puncak Tantangan"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {STATION_ORDER.map((id) => (
            <MapHotspot
              key={id}
              station={STATIONS[id]}
              status={getStationStatus(progress, id)}
              recommended={recommended === id}
              area={MAP_IMAGE_HOTSPOTS[id].area}
              badge={MAP_IMAGE_HOTSPOTS[id].badge}
            />
          ))}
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
                  className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-card"
                >
                  <span className="flex size-12 items-center justify-center rounded-full bg-honey text-[22px] font-extrabold">
                    {station.number}
                  </span>
                  <span className="flex-1">
                    <span className="block text-[20px] font-extrabold">{station.shortTitle}</span>
                    <span className="text-[15px] font-bold text-muted">
                      {status === "completed" ? "✓ Selesai" : status === "in-progress" ? "Sedang dikerjakan" : "Belum dimulai"}
                      {recommended === id && " · Disarankan"}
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
