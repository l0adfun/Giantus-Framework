export type AssetLoader<T> = (url: string) => Promise<T>;

export class AssetManager {
  readonly #cache = new Map<string, unknown>();
  readonly #loaders = new Map<string, AssetLoader<unknown>>();

  constructor() {
    this.register("image", (url) => this.#loadImage(url));
    this.register("json", async (url) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load JSON asset ${url}: ${response.status}`);
      }
      return response.json();
    });
    this.register("text", async (url) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load text asset ${url}: ${response.status}`);
      }
      return response.text();
    });
  }

  register<T>(type: string, loader: AssetLoader<T>): void {
    this.#loaders.set(type, loader as AssetLoader<unknown>);
  }

  async load<T>(key: string, url: string, type = this.#inferType(url)): Promise<T> {
    if (this.#cache.has(key)) {
      return this.#cache.get(key) as T;
    }
    const loader = this.#loaders.get(type);
    if (!loader) {
      throw new Error(`No asset loader registered for type "${type}".`);
    }
    const asset = await loader(url);
    this.#cache.set(key, asset);
    return asset as T;
  }

  async loadMany(manifest: Record<string, string | { url: string; type?: string }>): Promise<void> {
    await Promise.all(
      Object.entries(manifest).map(([key, value]) => {
        const descriptor = typeof value === "string" ? { url: value } : value;
        return this.load(key, descriptor.url, descriptor.type);
      })
    );
  }

  get<T>(key: string): T {
    if (!this.#cache.has(key)) {
      throw new Error(`Asset "${key}" has not been loaded.`);
    }
    return this.#cache.get(key) as T;
  }

  has(key: string): boolean {
    return this.#cache.has(key);
  }

  clear(): void {
    this.#cache.clear();
  }

  #inferType(url: string): string {
    const extension = url.split(".").pop()?.toLowerCase();
    if (["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(extension ?? "")) {
      return "image";
    }
    if (extension === "json") {
      return "json";
    }
    return "text";
  }

  #loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Failed to load image asset ${url}.`));
      image.src = url;
    });
  }
}
