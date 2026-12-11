/**
 * Efek suara pendek (CLIENT_REVISION CR-08, CR-09), disintesis orisinal dengan Web Audio:
 * - "success": musik pendek ceria (fanfar naik + akor mayor) untuk jawaban benar — revisi klien
 *              Des 2026 meminta "musik waktu soal benar dan musik salahnya",
 * - "retry":   musik pendek "wah-wah-wah-waaah" kartun yang turun untuk jawaban salah,
 * - "pop":     bunyi "pop" memantul yang halus untuk tombol.
 * Jika klien menyediakan file (lihat assetManifest SFX_FILES), file itu dipakai sebagai gantinya.
 * Efek sejenis tidak bertumpuk: efek baru menghentikan efek sebelumnya.
 */
import { getSharedAudioContext } from "./audioContext";

export type SfxName = "success" | "retry" | "pop";

interface Voice {
  stop: () => void;
}

export class SoundEffects {
  private current: Partial<Record<SfxName, Voice>> = {};
  private lastPop = 0;
  private files: Partial<Record<SfxName, string | undefined>>;
  private getContext: () => AudioContext | null;

  constructor(files: Partial<Record<SfxName, string | undefined>> = {}, getContext = getSharedAudioContext) {
    this.files = files;
    this.getContext = getContext;
  }

  play(name: SfxName) {
    if (name === "pop") {
      const now = Date.now();
      if (now - this.lastPop < 90) return; // klik beruntun tidak menumpuk bunyi
      this.lastPop = now;
    }
    this.current[name]?.stop();
    const file = this.files[name];
    this.current[name] = file ? this.playFile(file, name) : this.synth(name);
  }

  private playFile(src: string, name: SfxName): Voice {
    try {
      const audio = new Audio(src);
      audio.volume = name === "pop" ? 0.35 : 0.6;
      void audio.play().catch(() => undefined);
      return { stop: () => audio.pause() };
    } catch {
      return { stop: () => undefined };
    }
  }

  private synth(name: SfxName): Voice {
    const ctx = this.getContext();
    if (!ctx) return { stop: () => undefined };
    void ctx.resume?.();
    const out = ctx.createGain();
    out.gain.value = name === "pop" ? 0.16 : name === "success" ? 0.3 : 0.34;
    out.connect(ctx.destination);
    const t = ctx.currentTime + 0.01;
    const nodes: OscillatorNode[] = [];

    const tone = (frequency: number, start: number, duration: number, type: OscillatorType, peak: number, glideTo?: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, start);
      if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + duration * 0.8);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain).connect(out);
      osc.start(start);
      osc.stop(start + duration + 0.02);
      nodes.push(osc);
    };

    if (name === "success") {
      // Musik "benar" (±1,4 dtk): fanfar ceria naik G5–C6–E6–G6 lalu akor C mayor penuh
      // dengan bas memantul dan kilau lonceng di akhir.
      const step = 0.11;
      [783.99, 1046.5, 1318.5, 1568].forEach((f, i) => {
        tone(f, t + i * step, 0.2, "square", 0.22);
        tone(f, t + i * step, 0.24, "triangle", 0.5);
      });
      const chordAt = t + 4 * step;
      [1046.5, 1318.5, 1568, 2093].forEach((f) => {
        tone(f, chordAt, 0.85, "triangle", 0.32);
        tone(f * 2, chordAt, 0.35, "sine", 0.06);
      });
      [130.81, 196, 261.63].forEach((f, i) => tone(f, t + i * 0.16, 0.22, "triangle", 0.55));
      tone(130.81, chordAt, 0.8, "triangle", 0.5);
      [2637, 3136, 4186].forEach((f, i) => tone(f, chordAt + 0.18 + i * 0.07, 0.4, "sine", 0.18));
    } else if (name === "retry") {
      // Musik "salah" (±1,2 dtk): "wah-wah-wah-waaah" kartun yang turun pelan (G4–F#4–F4–E4),
      // nada terakhir bergetar. Lucu dan lembut, tidak mengagetkan.
      [392, 370, 349.2].forEach((f, i) => {
        tone(f, t + i * 0.24, 0.22, "triangle", 0.7, f * 0.97);
        tone(f, t + i * 0.24, 0.22, "square", 0.07, f * 0.97);
      });
      const last = t + 0.72;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(329.6, last);
      osc.frequency.exponentialRampToValueAtTime(311, last + 0.5);
      lfo.frequency.value = 7;
      lfoGain.gain.value = 9;
      lfo.connect(lfoGain).connect(osc.frequency);
      gain.gain.setValueAtTime(0.0001, last);
      gain.gain.exponentialRampToValueAtTime(0.75, last + 0.02);
      gain.gain.setValueAtTime(0.75, last + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, last + 0.6);
      osc.connect(gain).connect(out);
      [osc, lfo].forEach((node) => {
        node.start(last);
        node.stop(last + 0.62);
        nodes.push(node);
      });
      [196, 185, 174.6, 164.8].forEach((f, i) => tone(f, t + i * 0.24, i === 3 ? 0.55 : 0.2, "sine", 0.35));
    } else {
      // "Pop" memantul: nada naik cepat lalu pantulan kecil.
      tone(420, t, 0.09, "sine", 0.9, 880);
      tone(660, t + 0.07, 0.07, "sine", 0.35, 990);
    }

    return {
      stop: () =>
        nodes.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            // sudah berhenti
          }
        }),
    };
  }
}
