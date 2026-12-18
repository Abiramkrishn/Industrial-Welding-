import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
});
/** Studio renders of each product type (made for this site, no credit needed). */
const renders = import.meta.glob<{ default: ImageMetadata }>('/src/assets/types/*.{png,webp}', { eager: true });

const byName = new Map<string, ImageMetadata>();
const photoNames = new Set<string>();
for (const [path, mod] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  byName.set(name, mod.default);
  photoNames.add(name);
}
for (const [path, mod] of Object.entries(renders)) {
  byName.set(path.split('/').pop()!.replace(/\.[^.]+$/, ''), mod.default);
}

/** Look up an image in src/assets/images or src/assets/types by its file name (without extension). */
export function img(name: string): ImageMetadata | undefined {
  return byName.get(name);
}

/** True for a studio render on a transparent background (shown uncropped on a light backdrop). */
export function isRender(name: string): boolean {
  return byName.has(name) && !photoNames.has(name);
}

/** Photos actually present — used by the credits page. */
export function availableImages(): string[] {
  return [...photoNames];
}
