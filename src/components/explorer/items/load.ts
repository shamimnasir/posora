/**
 * One category's scenes, fetched when a child opens that category.
 *
 * The glob makes Vite emit one chunk per file, so nobody downloads a world
 * they are not looking at.
 */
import type { CategoryScenes } from './kit';

const files = import.meta.glob<{ default: CategoryScenes }>('./*-[0-9]*.ts');
const cache = new Map<string, Promise<CategoryScenes | null>>();
export function loadItemScenes(world: string, cat: number): Promise<CategoryScenes | null> {
  const key = `${world}-${cat}`, hit = cache.get(key); if (hit) return hit;
  const load = files[`./${key}.ts`];
  const got = load ? load().then((m) => m.default) : Promise.resolve(null);
  cache.set(key, got); got.catch(() => cache.delete(key)); return got;
}
