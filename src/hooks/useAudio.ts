import { useCallback, useContext, useSyncExternalStore } from "react";
import { AudioManagerContext, AudioServicesContext } from "../contexts/audioStore";
import { guideLine } from "../data/assetManifest";
import type { NarrationKey } from "../types/content";

export function useAudioManager() {
  const manager = useContext(AudioManagerContext);
  if (!manager) throw new Error("useAudioManager harus dipakai di dalam AudioProvider");
  return manager;
}

export function useAudioState() {
  const manager = useAudioManager();
  return useSyncExternalStore(manager.subscribe, manager.getState, manager.getState);
}

export function useAudioServices() {
  const services = useContext(AudioServicesContext);
  if (!services) throw new Error("useAudioServices harus dipakai di dalam AudioProvider");
  return services;
}

export function useSoundSettings() {
  const { settings } = useAudioServices();
  const state = useSyncExternalStore(settings.subscribe, settings.getState, settings.getState);
  return { settings: state, update: (patch: Parameters<typeof settings.update>[0]) => settings.update(patch) };
}

export function useMusicState() {
  const { music } = useAudioServices();
  return useSyncExternalStore(music.subscribe, music.getState, music.getState);
}

/**
 * Umpan balik jawaban (CR-08): bunyi pendek benar/coba lagi lebih dulu, lalu suara pemandu
 * menyusul setelah bunyi selesai sehingga tidak bertumpuk.
 */
export function useAnswerFeedback() {
  const { manager, sfx, settings } = useAudioServices();
  return useCallback(
    (correct: boolean, voice?: NarrationKey) => {
      const withSfx = settings.getState().effects;
      if (withSfx) sfx.play(correct ? "success" : "retry");
      if (!voice || !guideLine(voice).audioSrc) return;
      const play = () => manager.play(guideLine(voice).audioSrc, `guide:${voice}`, "effect");
      if (withSfx) setTimeout(play, correct ? 1500 : 1350);
      else play();
    },
    [manager, sfx, settings],
  );
}
