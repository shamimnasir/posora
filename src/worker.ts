/**
 * The Worker entry.
 *
 * Astro's Cloudflare adapter ships an entry that is exactly `{ fetch: handle }`.
 * This is that entry plus a `scheduled` handler, because a Cloudflare cron
 * trigger calls `scheduled` and nothing else, and the weekly letter to parents
 * is the one thing on this site that has to happen without anybody visiting.
 *
 * Everything the site serves still goes through the adapter's own `handle`,
 * untouched. The second scheduled job, settling stranded bKash payments, is
 * one call into src/lib/bkash.ts.
 */
import { handle } from '@astrojs/cloudflare/handler';
import { runWeekly, type Mail } from './lib/weekly';
import { reconcileBkash } from './lib/bkash';
import { livePosts, blogToday } from './data/blog';

/** Must match the second entry of `triggers.crons` in wrangler.jsonc. */
const RECONCILE_CRON = '*/5 * * * *';

/** Proved by public/<key>.txt, which must stay deployed (see scripts/indexnow.mjs). */
const INDEXNOW_KEY = '6fc9b1bc20ca1b4afd300367602abc68';

/**
 * Scheduled articles appear at Dhaka midnight with no deploy (see
 * src/data/blog.ts), so nobody runs scripts/indexnow.mjs for them. The first
 * five-minute run of each Dhaka day tells IndexNow (Bing, Yandex and others)
 * about that day's new articles and the blog index. A run that fires twice
 * repeats a harmless notice; a day with no new article sends nothing. Google
 * reads the sitemap, whose <lastmod> is the article's day.
 */
async function announceTodaysArticles(scheduledTime: number, origin: string): Promise<void> {
  const now = new Date(scheduledTime);
  const dhakaMinute = (now.getUTCHours() * 60 + now.getUTCMinutes() + 6 * 60) % (24 * 60);
  if (dhakaMinute >= 5) return;
  const today = blogToday(now);
  const fresh = livePosts(today).filter((p) => p.updated === today);
  if (!fresh.length) return;
  const urlList = [`${origin}/blog/`, ...fresh.map((p) => `${origin}/blog/${p.slug}/`)];
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).host, key: INDEXNOW_KEY, keyLocation: `${origin}/${INDEXNOW_KEY}.txt`, urlList }),
  });
  console.log(`IndexNow ${today}: ${res.status} for ${fresh.length} new article(s)`);
}

type Env = {
  EMAIL?: Mail;
  CONTACT_FROM?: string;
  /** Where the letter's links point. Set in wrangler.jsonc. */
  SITE_ORIGIN?: string;
};

/**
 * One address per page. `www.posora.com` and `/blog` both served a full page,
 * and `/blog` even declared itself canonical, so search engines saw duplicates
 * of what the sitemap lists as `posora.com/blog/`. Only page reads redirect:
 * /api and files keep their paths, and a form post must not lose its body.
 */
function canonicalRedirect(request: Request): Response | null {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  const isPage = !url.pathname.startsWith('/api/') && !url.pathname.split('/').pop()?.includes('.');
  const needsHost = url.hostname === 'www.posora.com';
  const needsSlash = isPage && !url.pathname.endsWith('/');
  if (!needsHost && !needsSlash) return null;
  if (needsHost) url.hostname = 'posora.com';
  if (needsSlash) url.pathname += '/';
  return new Response(null, { status: 301, headers: { location: url.href } });
}

export default {
  fetch(request: Request, env: Parameters<typeof handle>[1], ctx: ExecutionContext) {
    return canonicalRedirect(request) ?? handle(request, env, ctx);
  },

  /**
   * Fired by the cron trigger in wrangler.jsonc.
   *
   * The run is idempotent by week (see src/lib/weekly.ts), so a trigger that
   * fires twice, or a retry after a half-finished run, cannot put two letters
   * in one inbox. That matters more than usual here: cron triggers are
   * at-least-once, and the failure mode is a parent's inbox.
   *
   * `waitUntil` keeps the worker alive for the sends. Nothing is awaited by the
   * platform otherwise, and a letter half sent is worse than one not sent.
   *
   * The every-five-minutes trigger settles bKash orders whose buyer paid but
   * never made it back to the callback (see reconcileBkash).
   */
  async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const origin = env.SITE_ORIGIN ?? 'https://posora.com';
    if (event.cron === RECONCILE_CRON) {
      ctx.waitUntil(reconcileBkash(origin)
        .then((r) => { if (r.checked) console.log(`bKash reconcile: checked ${r.checked}, paid ${r.paid}, closed ${r.failed}`); })
        .catch((err) => console.error('bKash reconcile failed', err)));
      ctx.waitUntil(announceTodaysArticles(event.scheduledTime, origin)
        .catch((err) => console.error('IndexNow announce failed', err)));
      return;
    }
    ctx.waitUntil((async () => {
      try {
        const r = await runWeekly({
          origin,
          mail: env.EMAIL,
          from: env.CONTACT_FROM,
        });
        // Goes to the Workers log, which `wrangler tail` shows. There is no
        // dashboard for this and one line a week is the right amount of noise.
        console.log(`weekly letters ${r.week}: sent ${r.sent}, quiet ${r.quiet}, already ${r.already}, failed ${r.failed}, of ${r.members} members`);
      } catch (err) {
        console.error('weekly letters failed', err);
      }
    })());
  },
};
