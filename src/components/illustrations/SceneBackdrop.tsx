import type { ReactNode } from "react";
import { BACKGROUND_IMAGE } from "../../data/assetManifest";
import { Bunting, Butterfly, Cloud, Flower, House, LetterBlock, PineTree, RoundTree } from "./scenery";

/**
 * Latar ilustrasi kontekstual per halaman (CLIENT_REVISION CR-11). Detail diletakkan di tepi
 * (sudut atas & strip bawah) sehingga area tengah tempat panel bacaan tetap tenang.
 * Gaya sama dengan peta (flat storybook, SVG lokal).
 */
export type SceneVariant = "map" | "alphabet" | "forest" | "village" | "summit" | "info" | "celebrate";

const SKY: Record<SceneVariant, [string, string]> = {
  map: ["#8fd3ff", "#e7f8ff"],
  alphabet: ["#ffd8c2", "#fff4e6"],
  forest: ["#b2f2bb", "#ebfbee"],
  village: ["#a5d8ff", "#f0f9ff"],
  summit: ["#d0bfff", "#f6f1ff"],
  info: ["#c5f6fa", "#fff9db"],
  celebrate: ["#ffe066", "#fff9db"],
};

const GROUND: Record<SceneVariant, [string, string]> = {
  map: ["#a9e34b", "#69db7c"],
  alphabet: ["#ffc9a8", "#8ce99a"],
  forest: ["#69db7c", "#2f9e44"],
  village: ["#b2f2bb", "#69db7c"],
  summit: ["#d0bfff", "#8ce99a"],
  info: ["#96f2d7", "#69db7c"],
  celebrate: ["#ffd8a8", "#8ce99a"],
};

/**
 * Detail tema diletakkan rendah dan di ujung kiri/kanan (x < 90 atau x > 1510) supaya tidak
 * mengintip di sela tombol & panel pada layar laptop; tema utama dibawa oleh warna langit/bukit
 * dan siluet di cakrawala.
 */
function EdgeDetails({ variant }: { variant: SceneVariant }): ReactNode {
  switch (variant) {
    case "alphabet":
      return (
        <>
          <LetterBlock x={40} y={866} letter="b" color="#ffa8a8" s={0.8} />
          <LetterBlock x={1560} y={866} letter="d" color="#ffd43b" s={0.8} />
          <Flower x={84} y={880} color="#f06595" />
          <Flower x={1516} y={880} color="#845ef7" />
        </>
      );
    case "forest":
      return (
        <>
          <PineTree x={40} y={866} s={1} />
          <PineTree x={1560} y={866} s={1} />
        </>
      );
    case "village":
      return (
        <>
          <House x={44} y={846} roof="#4dabf7" s={0.7} />
          <House x={1556} y={846} roof="#b197fc" s={0.7} />
        </>
      );
    case "summit":
      return (
        <>
          <path d="M1490 900 1560 790 1630 900Z" fill="#9775fa" />
          <path d="M1560 790V752" stroke="#5f3dc4" strokeWidth="4" strokeLinecap="round" />
          <path d="M1561 754h30l-8 9 8 9h-30Z" fill="#ffd43b" />
        </>
      );
    case "celebrate":
      return (
        <>
          <Bunting x1={0} x2={700} y={0} sag={22} colors={["#ff6b6b", "#ffd43b", "#51cf66", "#339af0", "#845ef7"]} />
          <Bunting x1={900} x2={1600} y={0} sag={22} colors={["#845ef7", "#339af0", "#51cf66", "#ffd43b", "#ff6b6b"]} />
          <Flower x={50} y={876} color="#f06595" s={1.2} />
          <Flower x={1550} y={876} color="#ffd43b" s={1.2} />
        </>
      );
    case "info":
    case "map":
    default:
      return (
        <>
          <RoundTree x={44} y={866} s={0.8} />
          <RoundTree x={1556} y={866} s={0.8} />
        </>
      );
  }
}

/** Siluet lembut di cakrawala sesuai tema (tertutup panel di laptop, terlihat di tepi layar lebar). */
function Horizon({ variant }: { variant: SceneVariant }): ReactNode {
  switch (variant) {
    case "forest":
      return (
        <g fill="#2f9e44" opacity="0.35">
          {[60, 130, 210, 1380, 1460, 1540].map((x, i) => (
            <path key={x} d={`M${x} ${720 - (i % 2) * 30}l40 90h-80Z`} />
          ))}
        </g>
      );
    case "summit":
      return <path d="M0 760 180 560 330 700 460 600 620 760ZM1000 760 1180 600 1300 680 1440 540 1600 760Z" fill="#b197fc" opacity="0.45" />;
    case "village":
      return (
        <g fill="#74c0fc" opacity="0.35">
          <path d="M40 760v-60l50-40 50 40v60ZM170 760v-50l40-32 40 32v50ZM1360 760v-50l40-32 40 32v50ZM1470 760v-60l50-40 50 40v60Z" />
        </g>
      );
    case "alphabet":
      return (
        <g fill="#ff8a65" opacity="0.3">
          <path d="M60 760V640q60-70 120 0v120h-24V650q-36-40-72 0v110ZM1420 760V640q60-70 120 0v120h-24V650q-36-40-72 0v110Z" />
        </g>
      );
    default:
      return null;
  }
}

/**
 * Latar halaman. Semua halaman memakai ilustrasi danau dari klien (Desember 2026); latar SVG
 * per varian di bawah hanya dipakai bila gambar tidak tersedia.
 */
export function SceneBackdrop({ variant = "map", className }: { variant?: SceneVariant; className?: string }) {
  if (BACKGROUND_IMAGE) {
    return (
      <img
        src={BACKGROUND_IMAGE}
        alt=""
        aria-hidden="true"
        data-scene={variant}
        decoding="async"
        className={className ?? "h-full w-full object-cover object-[50%_70%]"}
      />
    );
  }
  return <SvgBackdrop variant={variant} className={className} />;
}

function SvgBackdrop({ variant, className }: { variant: SceneVariant; className?: string }) {
  const [skyTop, skyBottom] = SKY[variant];
  const [hillFar, hillNear] = GROUND[variant];
  const id = `scene-${variant}`;
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className={className ?? "h-full w-full"}
      aria-hidden="true"
      data-scene={variant}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-sky)`} />
      <circle cx="1480" cy="90" r="52" fill="#ffe066" opacity="0.9" />
      <circle cx="1480" cy="90" r="74" fill="#ffe066" opacity="0.2" />
      <Cloud x={160} y={110} s={1.1} />
      <Cloud x={420} y={60} s={0.6} opacity={0.8} />
      <Cloud x={1250} y={130} s={0.8} />
      <Butterfly x={22} y={330} color="#f783ac" />
      <Butterfly x={1578} y={420} color="#b197fc" />
      <Horizon variant={variant} />
      <path d="M0 760C220 700 420 730 640 750S1100 700 1600 740V900H0Z" fill={hillFar} opacity="0.8" />
      <path d="M0 820C260 780 520 800 800 830S1300 790 1600 810V900H0Z" fill={hillNear} />
      <EdgeDetails variant={variant} />
    </svg>
  );
}
