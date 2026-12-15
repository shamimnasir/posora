/**
 * The little picture of one item's own model, made by scripts/make-item-thumbs.mjs.
 * Bump the number after remaking them: the files are cached for a long time.
 */
const VERSION = 1;
export const itemThumb = (world: string, cat: number, item: number) => `/items/${world}-${cat}-${item}.webp?v=${VERSION}`;
