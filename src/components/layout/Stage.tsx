import { useLayoutEffect, useState, type ReactNode } from "react";
import { cn } from "../../utils/cn";

/** Ukuran kanvas desain. Semua layar dirancang muat di kanvas ini lalu diskalakan ke layar. */
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 680;
/** Di bawah lebar ini (ponsel/tablet tegak) layout mengalir biasa tanpa skala. */
const MIN_SCALED_WIDTH = 820;
/** Sisa ruang kecil agar tepi panggung tidak pernah terpotong. */
const SAFETY = 0.985;

/**
 * Ukuran area tampilan yang benar-benar terlihat. Diambil nilai terkecil dari beberapa
 * sumber (innerWidth, clientWidth, visualViewport) agar tetap tepat saat zoom browser,
 * skala tampilan Windows, atau bilah browser berubah.
 */
function visibleViewport(): { width: number; height: number } {
  const doc = document.documentElement;
  const vv = window.visualViewport;
  const widths = [window.innerWidth, doc.clientWidth, vv ? vv.width * vv.scale : Infinity].filter((n) => n > 0);
  const heights = [window.innerHeight, doc.clientHeight, vv ? vv.height * vv.scale : Infinity].filter((n) => n > 0);
  return { width: Math.min(...widths), height: Math.min(...heights) };
}

function computeScale(): number | null {
  if (typeof window === "undefined") return 1;
  const { width, height } = visibleViewport();
  if (width < MIN_SCALED_WIDTH) return null;
  return Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT) * SAFETY;
}

/**
 * Panggung satu layar: konten selalu muat di layar tanpa gulir, proporsional di laptop
 * maupun monitor besar (seperti slide). Latar petualangan memenuhi seluruh jendela.
 */
export function Stage({ children, className, backdrop }: { children: ReactNode; className?: string; backdrop?: ReactNode }) {
  const [scale, setScale] = useState<number | null>(computeScale);

  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScale(computeScale()));
    };
    // Hitung ulang sekali setelah tata letak awal (mis. bilah browser baru muncul).
    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(document.documentElement);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, []);

  if (scale === null) {
    return (
      <div className="adventure-bg relative min-h-screen overflow-x-clip">
        {backdrop && <div className="pointer-events-none fixed inset-0 overflow-hidden">{backdrop}</div>}
        <div id="stage-root" className={cn("relative flex min-h-screen flex-col", className)}>
          <div className="flex min-h-screen flex-col animate-page-in">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="adventure-bg fixed inset-0 overflow-hidden">
      {/* Latar ilustrasi memenuhi seluruh jendela (tidak ikut diskalakan). */}
      {backdrop && <div className="absolute inset-0">{backdrop}</div>}
      <div
        id="stage-root"
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: "center center",
        }}
        className={cn("absolute flex flex-col overflow-hidden", className)}
      >
        {/* Transisi lembut setiap kali berpindah halaman. */}
        <div className="flex h-full flex-col animate-page-in">{children}</div>
      </div>
    </div>
  );
}
