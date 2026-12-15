/**
 * The little picture of one item's own model, made by scripts/make-item-thumbs.mjs.
 * Bump the number after remaking them: the files are cached for a long time.
 */
import ready from '../data/ready-scenes.json';
const VERSION = 2;
/**
 * Categories whose items have all been checked and photographed. The list is
 * written by the script, so a page can never show a picture or promise a model
 * that is not there.
 */
export const hasScenes = (world: string, cat: number): boolean => !!(ready as Record<string, number[]>)[world]?.includes(cat);
export const itemThumb = (world: string, cat: number, item: number) => `/items/${world}-${cat}-${item}.webp?v=${VERSION}`;
