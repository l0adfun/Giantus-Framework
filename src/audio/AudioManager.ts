export interface SoundOptions {
  volume?: number;
  loop?: boolean;
  playbackRate?: number;
}

export class AudioManager {
  readonly #buffers = new Map<string, AudioBuffer>();
  readonly #active = new Set<AudioBufferSourceNode>();
  #context: AudioContext | null = null;
  masterVolume = 1;

  get context(): AudioContext {
    this.#context ??= new AudioContext();
    return this.#context;
  }

  async load(key: string, url: string): Promise<AudioBuffer> {
    if (this.#buffers.has(key)) {
      return this.#buffers.get(key)!;
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load audio asset ${url}: ${response.status}`);
    }
    const buffer = await this.context.decodeAudioData(await response.arrayBuffer());
    this.#buffers.set(key, buffer);
    return buffer;
  }

  play(key: string, options: SoundOptions = {}): AudioBufferSourceNode {
    const buffer = this.#buffers.get(key);
    if (!buffer) {
      throw new Error(`Audio buffer "${key}" has not been loaded.`);
    }
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    source.loop = options.loop ?? false;
    source.playbackRate.value = options.playbackRate ?? 1;
    gain.gain.value = (options.volume ?? 1) * this.masterVolume;
    source.connect(gain).connect(this.context.destination);
    source.onended = () => this.#active.delete(source);
    this.#active.add(source);
    source.start();
    return source;
  }

  stopAll(): void {
    for (const source of this.#active) {
      source.stop();
    }
    this.#active.clear();
  }
}
