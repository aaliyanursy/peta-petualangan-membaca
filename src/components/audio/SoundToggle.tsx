import { useEffect, useId, useRef, useState } from "react";
import { BellRing, Megaphone, MousePointerClick, Music, Volume2, VolumeX, X } from "lucide-react";
import { useSoundSettings } from "../../hooks/useAudio";
import type { SoundSettings } from "../../services/soundSettings";
import { cn } from "../../utils/cn";

type ToggleKey = "music" | "narration" | "effects" | "buttons";

const ROWS: Array<{ key: ToggleKey; label: string; hint: string; Icon: typeof Music }> = [
  { key: "music", label: "Musik latar", hint: "Lagu ceria yang pelan", Icon: Music },
  { key: "narration", label: "Suara pemandu", hint: "Pemandu bicara otomatis", Icon: Megaphone },
  { key: "effects", label: "Bunyi jawaban", hint: "Bunyi benar & coba lagi", Icon: BellRing },
  { key: "buttons", label: "Bunyi tombol", hint: "Bunyi pop saat ditekan", Icon: MousePointerClick },
];

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-sfx="none"
      onClick={() => onChange(!on)}
      className={cn(
        "relative inline-flex h-8 w-[74px] shrink-0 items-center rounded-full px-1 text-[12px] font-black transition-colors",
        on ? "bg-leaf-dark text-white" : "bg-sand text-muted",
      )}
    >
      <span
        aria-hidden="true"
        className={cn("absolute size-6 rounded-full bg-white shadow transition-[left]", on ? "left-[46px]" : "left-1")}
      />
      <span className={cn("w-full", on ? "pr-6 text-left pl-1" : "pl-7 text-left")}>{on ? "Nyala" : "Mati"}</span>
    </button>
  );
}

/**
 * Tombol "Suara" + panel pengaturan: musik, suara pemandu, bunyi jawaban, dan bunyi tombol
 * dapat diatur terpisah (CLIENT_REVISION CR-03/08/09).
 */
export function SoundSettingsButton({ className }: { className?: string }) {
  const { settings, update } = useSoundSettings();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const anyOn = settings.music || settings.narration || settings.effects || settings.buttons;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const set = (key: ToggleKey, value: boolean) => update({ [key]: value } as Partial<SoundSettings>);

  return (
    <div ref={wrapper} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border-[3px] border-grape/40 bg-surface px-4 text-[15px] font-extrabold text-grape-dark hover:border-grape phone:min-h-10 phone:px-3 phone:text-[14px]"
      >
        {anyOn ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
        <span className="phone:hidden">Pengaturan Suara</span>
        <span className="hidden phone:inline">Suara</span>
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Pengaturan suara"
          className="absolute right-0 top-full z-50 mt-2 w-[340px] max-w-[calc(100vw-24px)] rounded-[22px] border-[3px] border-grape/30 bg-surface p-4 text-left shadow-popup animate-pop-in"
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[18px] font-black text-grape-dark">Pengaturan Suara</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-[14px] font-bold text-muted hover:bg-sand/60"
            >
              <X size={16} aria-hidden="true" /> Tutup
            </button>
          </div>
          <ul className="flex flex-col gap-2">
            {ROWS.map(({ key, label, hint, Icon }) => (
              <li key={key} className="flex items-center gap-3 rounded-[16px] bg-cream px-3 py-2">
                <Icon size={22} aria-hidden="true" className="shrink-0 text-grape-dark" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-extrabold leading-tight">{label}</span>
                  <span className="text-[13px] text-muted">{hint}</span>
                </span>
                <Switch on={settings[key]} label={label} onChange={(value) => set(key, value)} />
              </li>
            ))}
          </ul>
          <label className="mt-3 flex items-center gap-3 px-1 text-[15px] font-bold">
            <Music size={18} aria-hidden="true" className="text-grape-dark" />
            Volume musik
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(settings.musicVolume * 100)}
              onChange={(event) => update({ musicVolume: Number(event.target.value) / 100 })}
              disabled={!settings.music}
              className="flex-1 accent-grape-dark"
            />
          </label>
        </div>
      )}
    </div>
  );
}
