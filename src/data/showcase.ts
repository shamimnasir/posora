/**
 * One item per world that shows it at its best: the picture on the world's
 * card, and the models a first visitor can play with on the home page.
 * Named by item, so reordering a category cannot point at the wrong thing.
 */
import type { World } from './worlds';
import { hasScenes } from '../lib/item-thumb';
export type Pick = { w: string; wn: string; hue: string; c: number; cn: string; i: number; n: string; href: string };
const SHOW: Record<string, string> = {
  physics: 'তৃতীয় সূত্র', space: 'সূর্যগ্রহণ', life: 'হৃৎপিণ্ড', nature: 'আগ্নেয়গিরি', chemistry: 'বেকিং সোডা ও ভিনেগার',
  food: 'খামির ফোলা', math: 'অর্ধেক', discovery: 'বেলুন রকেট', social: 'ভাগ করে নেওয়া', language: 'বিপরীত শব্দ', money: 'চাহিদা ও জোগান',
};
export function showcaseOf(w: World): Pick | null {
  const n = SHOW[w.slug];
  for (let c = 0; c < w.cats.length; c++) {
    const i = w.cats[c]!.items.indexOf(n ?? '');
    if (i >= 0 && hasScenes(w.slug, c)) return { w: w.slug, wn: w.bn, hue: w.hue, c, cn: w.cats[c]!.n, i, n: n!, href: w.slug === 'space' ? `/space/?cat=${c}&item=${i}` : `/${w.slug}/?cat=${c}&item=${i}` };
  }
  return null;
}
/** In the order above, for worlds that are published. */
export const showcase = (worlds: World[]): Pick[] => Object.keys(SHOW).flatMap((s) => { const w = worlds.find((x) => x.slug === s); const p = w && showcaseOf(w); return p ? [p] : []; });
