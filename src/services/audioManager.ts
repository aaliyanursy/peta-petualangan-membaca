/**
 * Audio manager terpusat. Hanya ada satu elemen audio aktif sehingga audio
 * tidak pernah bertumpuk: memutar audio baru selalu menghentikan audio sebelumnya.
 *
 * - Audio "material" (pelafalan, narasi) selalu boleh diputar karena dipicu klik pengguna.
 * - Audio "effect" (pujian/penyemangat/latar) tidak diputar ketika suara efek dibisukan.
 */
export type AudioStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";
export type AudioChannel = "material" | "effect";

export interface AudioState {
  currentId: string | null;
  currentSrc: string | null;
  status: AudioStatus;
  effectsMuted: boolean;
}

export interface AudioElementLike {
  src: string;
  currentTime: number;
  play: () => Promise<void> | void;
  pause: () => void;
  load: () => void;
  addEventListener: (type: string, listener: () => void) => void;
}

type Listener = (state: AudioState) => void;

export class AudioManager {
  private element: AudioElementLike | null = null;
  private state: AudioState = { currentId: null, currentSrc: null, status: "idle", effectsMuted: false };
  private listeners = new Set<Listener>();
  private channel: AudioChannel = "material";
  private queue: Array<{ src: string; id: string; channel: AudioChannel }> = [];
  private readonly createElement: () => AudioElementLike | null;

  constructor(createElement?: () => AudioElementLike | null) {
    this.createElement =
      createElement ??
      (() => (typeof Audio === "undefined" ? null : (new Audio() as unknown as AudioElementLike)));
  }

  getState = (): AudioState => this.state;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private setState(patch: Partial<AudioState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((listener) => listener(this.state));
  }

  private ensureElement(): AudioElementLike | null {
    if (this.element) return this.element;
    const element = this.createElement();
    if (!element) return null;
    element.addEventListener("playing", () => this.setState({ status: "playing" }));
    element.addEventListener("pause", () => {
      if (this.state.status === "playing") this.setState({ status: "paused" });
    });
    element.addEventListener("ended", () => {
      const next = this.queue.shift();
      if (next) this.start(next.src, next.id, next.channel);
      else this.setState({ status: "ended" });
    });
    element.addEventListener("error", () =>
      this.setState({ status: this.channel === "effect" ? "idle" : "error" }),
    );
    this.element = element;
    return element;
  }

  /**
   * Memutar beberapa audio berurutan (mis. kata utuh lalu pujian pemandu). Tiap item boleh
   * punya kanal sendiri; item kanal "effect" dilewati bila suara pemandu/efek dimatikan.
   */
  playSequence(
    items: Array<{ src?: string; id: string; channel?: AudioChannel }>,
    channel: AudioChannel = "effect",
  ): boolean {
    const playable = items
      .map((item) => ({ src: item.src, id: item.id, channel: item.channel ?? channel }))
      .filter((item): item is { src: string; id: string; channel: AudioChannel } => Boolean(item.src))
      .filter((item) => !(item.channel === "effect" && this.state.effectsMuted));
    const [first, ...rest] = playable;
    if (!first) return false;
    const started = this.play(first.src, first.id, first.channel);
    if (started) this.queue = rest;
    return started;
  }

  /** Memutar audio. Mengembalikan `false` jika tidak diputar (tanpa sumber/dibisukan/gagal). */
  play(src: string | undefined, id: string, channel: AudioChannel = "material"): boolean {
    this.queue = [];
    if (!src) return false;
    return this.start(src, id, channel);
  }

  private start(src: string, id: string, channel: AudioChannel): boolean {
    if (channel === "effect" && this.state.effectsMuted) return false;
    const element = this.ensureElement();
    // Audio pemandu/efek yang gagal (mis. autoplay diblokir browser) diabaikan dengan tenang;
    // anak tetap bisa menekan tombol speaker untuk mendengarnya.
    const silentFailure = channel === "effect";
    this.channel = channel;
    if (!element) {
      this.setState(
        silentFailure ? { currentId: null, currentSrc: null, status: "idle" } : { currentId: id, currentSrc: src, status: "error" },
      );
      return false;
    }
    element.pause();
    element.src = src;
    element.currentTime = 0;
    this.setState({ currentId: id, currentSrc: src, status: "loading" });
    try {
      const result = element.play();
      if (result && typeof result.catch === "function") {
        result.catch(() => {
          if (this.state.currentId === id) this.setState({ status: silentFailure ? "idle" : "error" });
        });
      }
    } catch {
      this.setState({ status: "error" });
      return false;
    }
    return true;
  }

  pause() {
    if (!this.element || this.state.status !== "playing") return;
    this.element.pause();
    this.setState({ status: "paused" });
  }

  resume() {
    if (!this.element || this.state.status !== "paused") return;
    const result = this.element.play();
    this.setState({ status: "playing" });
    if (result && typeof result.catch === "function") {
      result.catch(() => this.setState({ status: "error" }));
    }
  }

  replay() {
    const { currentSrc, currentId } = this.state;
    if (currentSrc && currentId) this.play(currentSrc, currentId, this.channel);
  }

  stop() {
    this.queue = [];
    if (this.element) {
      this.element.pause();
      this.element.currentTime = 0;
    }
    this.setState({ currentId: null, currentSrc: null, status: "idle" });
  }

  setEffectsMuted(muted: boolean) {
    if (muted && this.state.currentId?.startsWith("effect:")) this.stop();
    this.setState({ effectsMuted: muted });
  }
}
