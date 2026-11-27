import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const SOURCES: Record<string, number> = {
  rain: require('../assets/sounds/rain.wav'),
  storm: require('../assets/sounds/storm.wav'),
  snow: require('../assets/sounds/snow.wav'),
  leaves: require('../assets/sounds/leaves.wav'),
  drops: require('../assets/sounds/drops.wav'),
  wind: require('../assets/sounds/wind.wav'),
  sea: require('../assets/sounds/sea.wav'),
  waterfall: require('../assets/sounds/waterfall.wav'),
  river: require('../assets/sounds/river.wav'),
};

/** Mezclador: varios sonidos en bucle a la vez, cada uno con su volumen. */
class Mixer {
  private players = new Map<string, AudioPlayer>();
  private volumes = new Map<string, number>();
  private master = 1;
  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<() => void>();
  private ready = false;

  private async init() {
    if (this.ready) return;
    this.ready = true;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: 'duckOthers',
      });
    } catch {
      // en algunos dispositivos falla; el audio sigue funcionando en primer plano
    }
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  active(): string[] {
    return [...this.players.keys()];
  }

  volumeOf(id: string) {
    return this.volumes.get(id) ?? 0.7;
  }

  async toggle(id: string) {
    if (this.players.has(id)) {
      this.remove(id);
    } else {
      await this.add(id);
    }
  }

  async add(id: string, volume = 0.7) {
    if (this.players.has(id) || !SOURCES[id]) return;
    await this.init();
    this.cancelFade();
    const p = createAudioPlayer(SOURCES[id]);
    p.loop = true;
    this.volumes.set(id, volume);
    p.volume = volume * this.master;
    p.play();
    this.players.set(id, p);
    this.emit();
  }

  remove(id: string) {
    const p = this.players.get(id);
    if (!p) return;
    try {
      p.pause();
      p.remove();
    } catch {
      // ya liberado
    }
    this.players.delete(id);
    this.emit();
  }

  setVolume(id: string, v: number) {
    this.volumes.set(id, v);
    const p = this.players.get(id);
    if (p) p.volume = v * this.master;
    this.emit();
  }

  setMaster(v: number) {
    this.master = v;
    this.players.forEach((p, id) => {
      p.volume = (this.volumes.get(id) ?? 0.7) * v;
    });
  }

  stopAll() {
    this.cancelFade();
    [...this.players.keys()].forEach((id) => this.remove(id));
    this.master = 1;
  }

  /** Baja el volumen poco a poco y apaga todo (temporizador de sueño). */
  fadeOutAndStop(durationMs = 30000) {
    this.cancelFade();
    const steps = 30;
    let i = 0;
    const startMaster = this.master;
    this.fadeTimer = setInterval(() => {
      i += 1;
      this.setMaster(startMaster * (1 - i / steps));
      if (i >= steps) {
        this.stopAll();
      }
    }, durationMs / steps);
  }

  private cancelFade() {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    this.fadeTimer = null;
  }
}

export const mixer = new Mixer();

/** Alarma suave: reproduce un sonido subiendo el volumen de 0 a 1. */
export class SoftAlarm {
  private player: AudioPlayer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  async start(soundId: string, rampSeconds: number) {
    try {
      await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true });
    } catch {
      // ignorar
    }
    if (!SOURCES[soundId]) return;
    const p = createAudioPlayer(SOURCES[soundId]);
    p.loop = true;
    p.volume = rampSeconds > 0 ? 0.02 : 1;
    p.play();
    this.player = p;
    if (rampSeconds > 0) {
      const stepMs = 1000;
      let t = 0;
      this.timer = setInterval(() => {
        t += 1;
        if (this.player) this.player.volume = Math.min(1, 0.02 + t / rampSeconds);
        if (t >= rampSeconds && this.timer) clearInterval(this.timer);
      }, stepMs);
    }
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    try {
      this.player?.pause();
      this.player?.remove();
    } catch {
      // ya liberado
    }
    this.player = null;
  }
}
