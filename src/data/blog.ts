/**
 * The written side of পসরা.
 *
 * Every piece lives in its cluster's module so the index can list them without
 * anyone maintaining a second list, and so a cluster can be added by adding one
 * file. Slugs are checked at load: two pieces with the same slug would make one
 * of them unreachable, and that is the kind of thing nobody notices for months.
 */
import type { Post, Cluster } from './blog-types';
import { worlds } from './worlds';
import physics from './posts/physics';
import nature from './posts/nature';
import language from './posts/language';
import money from './posts/money';
import space from './posts/space';
import chemistry from './posts/chemistry';
import life from './posts/life';
import food from './posts/food';
import math from './posts/math';
import social from './posts/social';
import discovery from './posts/discovery';
import searchQuestions from './posts/search-questions';
import topicGapGuides from './posts/topic-gaps';
import chapterGapGuides from './posts/chapter-gaps';
import scheduledGuides from './posts/scheduled';
import legacyFeaturedAnswers from './posts/legacy-featured-answers';
import { EDITORIAL_SOURCES } from './posts/editorial-sources';
import { REWRITES } from './posts/geo';

export * from './blog-types';

export const CLUSTERS: Cluster[] = [
  {
    id: 'physics',
    world: 'physics',
    n: 'বল, যন্ত্র ও শক্তি',
    blurb: 'সরল যন্ত্র, যান্ত্রিক সুবিধা আর শক্তির রূপান্তর - সংজ্ঞা, সূত্র আর হাতে-কলমে দেখার জায়গা।',
  },
  {
    id: 'nature',
    world: 'nature',
    n: 'ঋতু, নদী ও দুর্যোগ',
    blurb: 'ছয় ঋতু আর বারো মাস, পানিচক্র, বাংলাদেশের নদী, আর ঝড়-বন্যার আগে কী গুছিয়ে রাখতে হয়।',
  },
  {
    id: 'language',
    world: 'language',
    n: 'বর্ণ, যুক্তবর্ণ ও হাতের লেখা',
    blurb: 'বাংলা বর্ণমালা কোন ক্রমে শেখালে দ্রুত কাজ হয়, যুক্তবর্ণ কীভাবে ভাঙে, আর হাতের লেখার তিনটি ভিত্তি।',
  },
  {
    id: 'money',
    world: 'money',
    n: 'টাকা, বাজেট ও সুদ',
    blurb: 'কোন বয়সে টাকার কোন ধারণা, পরিবারের বাজেট, আর সরল ও চক্রবৃদ্ধি সুদের পার্থক্য সংখ্যাসহ।',
  },
  {
    id: 'space',
    world: 'space',
    n: 'গ্রহ, চাঁদ ও তারা',
    blurb: 'সৌরজগতের আটটি গ্রহ, চাঁদের কলা আর গ্রহণ, আলোকবর্ষ কাকে বলে আর তারারা কীভাবে জন্মায় ও মরে।',
  },
  {
    id: 'chemistry',
    world: 'chemistry',
    n: 'পদার্থ, পরমাণু ও বিক্রিয়া',
    blurb: 'কঠিন-তরল-গ্যাসের পার্থক্য অণুর সাজানোয়, পরমাণুর ভেতরের তিন কণা, আর pH স্কেল ঘরে বসে পরীক্ষা করার উপায়।',
  },
  {
    id: 'life',
    world: 'life',
    n: 'গাছ, প্রাণী ও শরীর',
    blurb: 'সালোকসংশ্লেষণ কীভাবে হয়, গাছের কোন অংশের কী কাজ, আর প্রাণীর শ্রেণিবিভাগে শুশুক কেন মাছ নয়।',
  },
  {
    id: 'food',
    world: 'food',
    n: 'খাদ্য, থালা ও নিরাপত্তা',
    blurb: 'খাদ্যের ছয় উপাদান, সুষম থালা কীভাবে সাজাবেন, আর নিরাপদ খাবারের কয়েকটা ঘরোয়া অভ্যাস।',
  },
  {
    id: 'math',
    world: 'math',
    n: 'ভগ্নাংশ, ক্ষেত্রফল ও একক',
    blurb: 'ভগ্নাংশ-দশমিক-শতকরার যাতায়াত, ক্ষেত্রফল আর পরিসীমার পার্থক্য, আর মেট্রিক ও দেশি এককের হিসাব।',
  },
  {
    id: 'social',
    world: 'social',
    n: 'আবেগ, নিরাপত্তা ও অনলাইন',
    blurb: 'শিশুর রাগ সামলানোর কী কাজে দেয়, ভালো ও খারাপ স্পর্শ কীভাবে শেখাবেন, আর অনলাইনের পাঁচটা বিপদ।',
  },
  {
    id: 'discovery',
    world: 'discovery',
    n: 'পরীক্ষা, পদ্ধতি ও যন্ত্র',
    blurb: 'রান্নাঘরের জিনিসে ছয়টা পরীক্ষা, বিজ্ঞানের পদ্ধতির সাত ধাপ, আর পরিমাপের যন্ত্রগুলোর চেনা ভুল।',
  },
];

const articleDrafts: Post[] = [
  ...physics, ...nature, ...language, ...money,
  ...space, ...chemistry, ...life, ...food, ...math, ...social, ...discovery,
  ...searchQuestions, ...topicGapGuides, ...chapterGapGuides, ...scheduledGuides,
];

/** Every article, including those scheduled for a later day. Visitors only ever see `livePosts()`. */
export const ALL_POSTS: Post[] = articleDrafts.map((draft) => {
  // A later full rewrite replaces the draft's text; its new sources are added to the old refs.
  const rewrite = REWRITES[draft.slug];
  const post = rewrite
    ? { ...draft, ...rewrite, refs: [...draft.refs, ...(rewrite.refs ?? []).filter((r) => !draft.refs.some((old) => old.href === r.href))] }
    : draft;
  const featuredAnswer = post.featuredAnswer ?? legacyFeaturedAnswers[post.slug];
  if (!featuredAnswer) throw new Error(`missing direct answer for blog article: ${post.slug}`);
  const source = EDITORIAL_SOURCES[post.cluster];
  const refs = !source || post.refs.some((ref) => ref.href === source.href)
    ? post.refs
    : [...post.refs, source];
  return { ...post, featuredAnswer, refs };
});

{
  const seen = new Set<string>();
  for (const p of ALL_POSTS) {
    if (seen.has(p.slug)) throw new Error(`duplicate blog slug: ${p.slug}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.updated)) throw new Error(`blog article ${p.slug} has a malformed date: ${p.updated}`);
    seen.add(p.slug);
  }
  for (const cluster of CLUSTERS) {
    const count = ALL_POSTS.filter((post) => post.cluster === cluster.id).length;
    if (count < 10) throw new Error(`blog coverage incomplete for ${cluster.id}: ${count} posts`);
  }
}

/*
 * Scheduled publishing. An article whose `updated` date is still in the
 * future (Asia/Dhaka, the site's day everywhere) does not exist yet for
 * visitors: it is not listed, linked, put in the sitemap or feed, and its URL
 * is a 404. Every blog route renders per request, so the article appears at
 * Dhaka midnight on its day with no deploy. The calendar is in
 * ./posts/scheduled/index.ts.
 */
const DHAKA_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' });
/** Today in Dhaka as YYYY-MM-DD. */
export const blogToday = (now: Date = new Date()): string => DHAKA_DAY.format(now);
export const isPublished = (p: Post, today: string = blogToday()): boolean => p.updated <= today;
/** The articles visitors can see today. */
export const livePosts = (today: string = blogToday()): Post[] => ALL_POSTS.filter((p) => isPublished(p, today));

export const postBySlug = (slug: string): Post | undefined => livePosts().find((p) => p.slug === slug);
export const postsIn = (cluster: string): Post[] =>
  livePosts().filter((p) => p.cluster === cluster).sort((a, b) => Number(!!b.pillar) - Number(!!a.pillar));
export const clusterOf = (id: string): Cluster | undefined => CLUSTERS.find((c) => c.id === id);
/** The accent colour of the world a cluster belongs to, so the two match. */
export const clusterHue = (c: Cluster): string => worlds.find((w) => w.slug === c.world)?.hue ?? '#2E7EA8';
export const postImage = (p: Post): string => p.generatedCover
  ? `/blog/cover/${p.slug}.svg`
  : `/images/blog/${p.slug}.jpg`;
export const postImageAlt = (p: Post): string => p.generatedCover
  ? `${p.title} বিষয়ের রঙিন ধারণাচিত্র`
  : `${p.title} বিষয়ের বাস্তবধর্মী শিক্ষামূলক ছবি`;

/**
 * Match a real article to a world category, preferring articles that name the
 * category or its actual items. If the library has no sufficiently specific
 * article yet, return the world's pillar explicitly as a broad introduction
 * rather than pretending an unrelated article is an exact match.
 */
/**
 * Chapters whose right article is worded too differently for the scorer to
 * find (the 2026-11-02 audit had these falling back to the pillar). Each slug
 * was read and checked against the chapter's items.
 */
const CHAPTER_ARTICLES: Record<string, string[]> = {
  'physics:বল ও গতি': ['newton-er-tin-sutro-sohoj-udaharone', 'maddhakorshon-ki-jinis-niche-pore-ken'],
  'life:বাংলাদেশের গাছপালা': ['bangladesh-native-plants-guide'],
  'food:রান্নার বিজ্ঞান': ['ranna-korle-khabarer-ki-bodle', 'khabar-songrokkhon-kibhabe-kaj-kore'],
  'money:খরচ ও বাজেট': ['shishur-jonno-sohoj-budget-kibhabe', 'proyojon-ar-icchar-parthokko'],
  'money:সঞ্চয় ও লক্ষ্য': ['taka-jomano-lokkho-thik-korbo-kibhabe', 'bank-e-joma-taka-kibhabe-thake'],
  'money:টাকার নিরাপত্তা ও নীতি': ['money-safety-scam-guide'],
  'social:আবেগ সামলানো': ['shishur-rag-samlano', 'rag-hole-shorir-mone-ki-hoy'],
  'social:ভদ্রতা ও শিষ্টাচার': ['social-manners-responsibility-guide'],
  'social:সমস্যা ও দ্বন্দ্ব': ['bondhur-sathe-jhogra-mitabo-kibhabe'],
  'social:দায়িত্ব ও অভ্যাস': ['social-manners-responsibility-guide'],
};

export function relatedPostsForTopic(worldSlug: string, categoryName: string, items: string[], limit = 2) {
  const curated = CHAPTER_ARTICLES[`${worldSlug}:${categoryName}`] ?? [];
  const topic = normalizeTopic(categoryName);
  const topicWords = meaningfulWords(topic);
  const ranked = livePosts()
    .filter((post) => post.cluster === worldSlug)
    .map((post) => {
      const title = normalizeTopic(post.title);
      const body = normalizeTopic([
        post.featuredAnswer ?? '', ...post.intro,
        ...post.sections.flatMap((section) => [section.h, ...section.p, ...(section.bullets ?? []), ...(section.steps ?? [])]),
      ].join(' '));
      let score = title.includes(topic) ? 18 : body.includes(topic) ? 5 : 0;
      if (curated.includes(post.slug)) score += 20 - curated.indexOf(post.slug);
      for (const rawItem of items) {
        const item = normalizeTopic(rawItem);
        if (item.length < 3) continue;
        if (title.includes(item)) score += 7;
        else if (body.includes(item)) score += 1.5;
      }
      for (const word of topicWords) {
        if (word.length > 2 && title.includes(word)) score += 1.5;
      }
      return { post, score };
    })
    .sort((a, b) => b.score - a.score || Number(!!b.post.pillar) - Number(!!a.post.pillar));

  const specific = ranked.filter((entry) => entry.score >= 4).slice(0, limit)
    .map((entry) => ({ ...entry, isOverview: false }));
  if (specific.length) return specific;
  const overview = ranked.find((entry) => entry.post.pillar) ?? ranked[0];
  return overview ? [{ ...overview, isOverview: true }] : [];
}

/*
 * Related articles, by shared vocabulary. A word counts for more the fewer
 * articles use it, so "ভগ্নাংশ" ties two pieces together and "কাকে" does not.
 * Weights are worked out once per isolate, over every article.
 */
type Terms = { weights: Map<string, number>; norm: number };
let termIndex: Map<string, Terms> | null = null;

/** Enough stemming for matching: ভগ্নাংশের, ভগ্নাংশটি and ভগ্নাংশ are one word. */
const stem = (word: string): string => {
  const cut = word.replace(/(গুলোর|গুলো|গুলি|টির|টিকে|টি|টার|টা|দের|ের|কে|তে|র)$/u, '');
  return cut.length >= 3 ? cut : word;
};

/** Words of the question form, not of the topic: "X কত প্রকার" must not match every other "কত প্রকার". */
const FORM_WORDS = new Set(['কত', 'কয়', 'কয়টি', 'কোন', 'কোনটা', 'কোনটি', 'কেন', 'কেমন', 'হয়', 'করে', 'করা', 'করব', 'করবেন', 'প্রকার', 'প্রকারভেদ',
  'পার্থক্য', 'সংজ্ঞা', 'উদাহরণ', 'উদাহরণসহ', 'নিয়ম', 'সহজ', 'কৌশল', 'তালিকা', 'ব্যবহার', 'হিসাব', 'উপায়', 'ছক', 'কাজ', 'একটি', 'দুটি', 'তিনটি',
  'অনুশীলন', 'অনুশীলনী', 'উত্তর', 'উত্তরসহ', 'নিজে', 'দেখো', 'শেখা', 'শেখার', 'শেখাবেন', 'বের', 'সঙ্গে', 'একই', 'আলাদা', 'সাধারণ', 'ভুল', 'বলা', 'যেমন', 'যে', 'এই', 'তার',
  // Once here, the shared "simple" of সরল যন্ত্র and সরল সুদ stops tying levers to loans.
  'সরল'].map((word) => stem(word.normalize('NFC'))));

function buildTermIndex(): Map<string, Terms> {
  const counted = ALL_POSTS.map((post) => {
    const weights = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const raw of meaningfulWords(normalizeTopic(text.replace(/["“”‘’'=+×÷%/·]/g, ' ')))) {
        if (raw.length < 3) continue;
        const word = stem(raw.normalize('NFC'));
        if (FORM_WORDS.has(word)) continue;
        weights.set(word, Math.max(weights.get(word) ?? 0, weight));
      }
    };
    add(post.title, 3);
    for (const section of post.sections) add(section.h, 1.5);
    add(post.description, 1);
    add(post.featuredAnswer ?? '', 1);
    return { slug: post.slug, weights };
  });
  const usedIn = new Map<string, number>();
  for (const { weights } of counted) for (const word of weights.keys()) usedIn.set(word, (usedIn.get(word) ?? 0) + 1);
  return new Map(counted.map(({ slug, weights }) => {
    let sum = 0;
    for (const [word, weight] of weights) {
      const value = weight * Math.log(counted.length / usedIn.get(word)!);
      weights.set(word, value);
      sum += value * value;
    }
    return [slug, { weights, norm: Math.sqrt(sum) || 1 }];
  }));
}

/**
 * The articles to offer next to this one, closest first. Articles the writer
 * linked by hand lead, and the next article in the same world always makes the
 * list, so no article is left without a link to it.
 */
export function relatedPosts(post: Post, limit = 9): Post[] {
  termIndex ??= buildTermIndex();
  const own = termIndex.get(post.slug)!;
  const linked = new Set(post.refs.map((ref) => /^\/blog\/([a-z0-9-]+)\/$/.exec(ref.href)?.[1]).filter(Boolean));
  const ranked = livePosts()
    .filter((other) => other.slug !== post.slug)
    .map((other) => {
      const theirs = termIndex!.get(other.slug)!;
      let dot = 0;
      for (const [word, value] of own.weights) dot += value * (theirs.weights.get(word) ?? 0);
      const score = dot / (own.norm * theirs.norm)
        + (other.cluster === post.cluster ? 0.07 : 0)
        + (linked.has(other.slug) ? (other.pillar ? 0.03 : 0.2) : 0);
      return { other, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.other);
  const ring = postsIn(post.cluster);
  const next = ring[(ring.findIndex((other) => other.slug === post.slug) + 1) % ring.length];
  const picked = ranked.slice(0, limit);
  if (next && next.slug !== post.slug && !picked.includes(next)) picked[picked.length - 1] = next;
  return picked;
}

/** Find the best category deep-link for a given article. */
export function topicForPost(post: Post) {
  const world = worlds.find((entry) => entry.slug === post.cluster);
  if (!world) return null;
  const best = world.cats
    .map((category, index) => ({
      category,
      index,
      match: relatedPostsForTopic(world.slug, category.n, category.items, ALL_POSTS.length)
        .find((entry) => entry.post.slug === post.slug),
    }))
    .filter((entry) => !!entry.match && !entry.match.isOverview)
    .sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0))[0];
  return best ?? null;
}

function normalizeTopic(value: string): string {
  return value.toLocaleLowerCase('bn').replace(/[।,:;!?()[\]{}\-–/\\]/g, ' ').replace(/\s+/g, ' ').trim();
}

function meaningfulWords(value: string): string[] {
  const ignored = new Set(['এবং', 'অথবা', 'করে', 'কীভাবে', 'কাকে', 'বলে', 'নিয়ে', 'থেকে', 'জন্য', 'ও', 'আর', 'the', 'and']);
  return value.split(' ').filter((word) => word.length > 1 && !ignored.has(word));
}
