/**
 * How the writing index is split into pages: newest first, twelve to a page.
 * Twelve fills the three, two and one column grids without a ragged last row.
 */
import { CLUSTERS, livePosts, postsIn, type Post } from '../data/blog';

export const PER_PAGE = 12;

/** `/blog/`, `/blog/page/2/`, `/blog/topic/space/`, `/blog/topic/space/page/2/`. */
export const listUrl = (cluster: string | undefined, page: number): string =>
  `/blog/${cluster ? `topic/${cluster}/` : ''}${page > 1 ? `page/${page}/` : ''}`;

/** Newest first. Within one topic the pillar piece still leads, as the broad answer. */
export function listPosts(cluster?: string): Post[] {
  const posts = cluster ? postsIn(cluster) : livePosts();
  return posts.sort((a, b) =>
    (cluster ? Number(!!b.pillar) - Number(!!a.pillar) : 0) || b.updated.localeCompare(a.updated));
}

/** One page of the list, or null when the topic or page number does not exist. */
export function blogList(cluster: string | undefined, page: number) {
  const topic = cluster ? CLUSTERS.find((c) => c.id === cluster) : undefined;
  if (cluster && !topic) return null;
  const all = listPosts(cluster);
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  if (!Number.isInteger(page) || page < 1 || page > pages) return null;
  return { topic, page, pages, total: all.length, posts: all.slice((page - 1) * PER_PAGE, page * PER_PAGE) };
}
export type BlogListPage = NonNullable<ReturnType<typeof blogList>>;

/** First, last and the neighbours of the current page; 0 marks a gap. */
export function pageNumbers(page: number, pages: number): number[] {
  const keep = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return keep.flatMap((n, i) => {
    const gap = n - (keep[i - 1] ?? 0);
    // A gap of one page is shown as that number, which is shorter than dots.
    return gap === 2 ? [n - 1, n] : gap > 2 && i ? [0, n] : [n];
  });
}
