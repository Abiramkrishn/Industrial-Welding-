import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
});

const byName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  byName.set(name, mod.default);
}

/** Look up a photo in src/assets/images by its file name (without extension). */
export function img(name: string): ImageMetadata | undefined {
  return byName.get(name);
}

/** Photos actually present — used by the credits page. */
export function availableImages(): string[] {
  return [...byName.keys()];
}
