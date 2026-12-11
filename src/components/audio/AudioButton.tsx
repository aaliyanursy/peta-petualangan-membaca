import { Loader2, Volume2, VolumeX } from "lucide-react";
import { useAudioManager, useAudioState } from "../../hooks/useAudio";
import { cn } from "../../utils/cn";

interface AudioButtonProps {
  /** Satu file, atau beberapa file yang diputar berurutan. */
  src?: string | string[];
  id: string;
  label: string;
  className?: string;
  /** Tampilkan teks "Audio belum tersedia" saat aset belum ada. */
  showUnavailable?: boolean;
  /** Teks tombol (default "Dengar"). */
  text?: string;
}

export function AudioUnavailable({ className, text = "Audio belum tersedia" }: { className?: string; text?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-[14px] font-semibold text-muted", className)}
    >
      <VolumeX size={16} aria-hidden="true" />
      {text}
    </span>
  );
}

/** Tombol dengar. Tidak pernah tampil sebagai tombol jika file audio belum tersedia. */
export function AudioButton({ src, id, label, className, showUnavailable = true, text = "Dengar" }: AudioButtonProps) {
  const manager = useAudioManager();
  const audio = useAudioState();
  const sources = (Array.isArray(src) ? src : [src]).filter((item): item is string => Boolean(item));
  if (sources.length === 0) return showUnavailable ? <AudioUnavailable className={className} /> : null;

  const isCurrent = audio.currentId === id;
  const loading = isCurrent && audio.status === "loading";
  const playing = isCurrent && audio.status === "playing";
  const failed = isCurrent && audio.status === "error";

  return (
    <span className={cn("inline-flex flex-col items-start gap-1", className)}>
      <button
        type="button"
        onClick={() => manager.playSequence(sources.map((item) => ({ src: item, id })), "material")}
        aria-label={label}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-button border-2 border-sand bg-surface px-4 text-[16px] font-bold hover:border-info",
          playing && "border-info bg-skylight",
        )}
      >
        {loading ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
        {playing ? "Sedang diputar" : text}
      </button>
      {failed && (
        <span role="alert" className="text-[14px] font-semibold text-error">
          Suara belum bisa diputar. Minta guru membacakan, ya.
        </span>
      )}
    </span>
  );
}
