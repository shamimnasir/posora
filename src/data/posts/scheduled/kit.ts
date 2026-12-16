import type { Post, Ref } from '../../blog-types';
import { worlds } from '../../worlds';
import { EDITORIAL_SOURCES } from '../editorial-sources';

/**
 * One article as its writer hands it over: everything except the date, the
 * cover switch and the standard links, which the schedule adds. The date
 * lives in ./index.ts so the whole publishing calendar is one list.
 */
export type Guide = Omit<Post, 'cluster' | 'updated' | 'generatedCover' | 'refs'> & {
  cluster: string;
  /** Sources and site pages specific to this article, shown before the standard ones. */
  extraRefs?: Ref[];
};

const PILLAR: Record<string, string> = {
  space: 'sourojogoter-groho', physics: 'sorol-jontro-kake-bole', chemistry: 'podarther-obostha',
  life: 'salokshongshleshon-kake-bole', nature: 'chhoy-ritu-baro-mash', food: 'khaddyer-upadan',
  math: 'bhognangsho-doshomik-shotokra', money: 'shishuke-takar-hisab-shekhano', language: 'bangla-bornomala-shekhano',
  social: 'shishur-rag-samlano', discovery: 'ghore-boshe-biggan-porikkha',
};

export function guidePost({ extraRefs = [], ...seed }: Guide, updated: string): Post {
  const world = worlds.find((item) => item.slug === seed.cluster);
  if (!world) throw new Error(`unknown world for scheduled article ${seed.slug}: ${seed.cluster}`);
  return {
    ...seed,
    updated,
    generatedCover: true,
    refs: [
      { label: `${world.bn} ভুবনে বিষয়টি খুঁজে দেখো`, href: `/${world.slug}/#all`, note: 'এই ভুবনের বিভাগ ও হাতে-কলমে শেখার মডেল দেখো।' },
      ...extraRefs,
      { label: `${world.bn} ভুবনের মূল পরিচিতি`, href: `/blog/${PILLAR[seed.cluster]}/`, note: 'ভুবনের কেন্দ্রীয় ধারণাগুলো দিয়ে শুরু করো।' },
      EDITORIAL_SOURCES[seed.cluster],
    ],
  };
}
