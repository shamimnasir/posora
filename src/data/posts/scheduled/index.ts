import type { Post } from '../../blog-types';
import { guidePost, type Guide } from './kit';
import physics from './physics';
import spaceNature from './space-nature';
import chemistryDiscovery from './chemistry-discovery';
import lifeFood from './life-food';
import math from './math';
import moneySocial from './money-social';
import language from './language';

/**
 * The publishing calendar for the articles written from the 2026-12-16 gap
 * audit (world items no article covered, plus questions Search Console showed
 * people asking). Every blog route is rendered per request, so an article
 * appears on its day (Asia/Dhaka) without a deploy: before that it is not
 * listed, linked, put in the sitemap or served. See `isPublished` in blog.ts.
 *
 * To move an article, change its date here. Sunday, Tuesday and Thursday
 * follow the Bangladesh school week; 21 February is মাতৃভাষা দিবস.
 */
export const SCHEDULE: Record<string, string> = {
  'roman-songkha-lekhar-niyom': '2026-12-16',
  'bayumondoler-stor-koyti-o-ki-ki': '2026-12-16',
  'somarthok-shobdo-kake-bole': '2026-12-16',
  'pluto-ki-groho': '2026-12-17',
  'bakko-kake-bole-koto-prokar': '2026-12-20',
  'alor-protifolon-kake-bole': '2026-12-22',
  'jor-bijor-moulik-songkha': '2026-12-24',
  'bank-kake-bole-banker-kaj': '2026-12-27',
  'bangladesher-jatiyo-protik': '2026-12-29',
  'drobon-drob-drabok-kake-bole': '2026-12-31',
  'galaxy-koyti-o-ki-ki': '2027-01-03',
  'tap-sonchalon-koy-prokar': '2027-01-05',
  'manusher-shorire-koyti-har': '2027-01-07',
  'kritrim-buddhimotta-ki': '2027-01-10',
  'sorol-onker-niyom-bodmas': '2027-01-12',
  'bhouto-o-rasayonik-poriborton': '2027-01-14',
  'poripak-tontro-khabar-hojom': '2027-01-17',
  'bijer-suptaboshtha-o-bistar': '2027-01-19',
  'lens-kake-bole-chokh-kibhabe-dekhe': '2027-01-21',
  'input-output-device-kake-bole': '2027-01-24',
  'bhumikompo-keno-hoy': '2027-01-26',
  'ghonbostu-ghonok-golok-silinder': '2027-01-28',
  'dohon-kake-bole': '2027-01-31',
  'poribahi-o-oporibahi-kake-bole': '2027-02-02',
  'bhaiboner-irsha-samlano': '2027-02-04',
  'kor-o-vat-ki': '2027-02-07',
  'nobhochari-mohakashe-kibhabe-thake': '2027-02-09',
  'shishur-dine-koto-pani': '2027-02-11',
  'panite-doba-protirodh': '2027-02-14',
  'lebur-battery-banano': '2027-02-16',
  'rin-ki-khudro-rin-jamanot': '2027-02-18',
  'bangla-chhora-o-chhondo': '2027-02-21',
  'sukumar-ray-abol-tabol': '2027-02-23',
  'panta-bhat-o-gajon': '2027-02-25',
  'rastar-khabar-nirapod-kina': '2027-02-28',
  'shishur-doinik-rutin': '2027-03-02',
  'bojropat-keno-hoy-koroniyo': '2027-03-04',
};

const guides: Guide[] = [...physics, ...spaceNature, ...chemistryDiscovery, ...lifeFood, ...math, ...moneySocial, ...language];

for (const guide of guides) {
  if (!SCHEDULE[guide.slug]) throw new Error(`scheduled article without a date: ${guide.slug}`);
}

export default guides.map((guide) => guidePost(guide, SCHEDULE[guide.slug]!)) satisfies Post[];
