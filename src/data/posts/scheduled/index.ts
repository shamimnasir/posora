import type { Post } from '../../blog-types';
import { guidePost, type Guide } from './kit';
import physics from './physics';
import spaceNature from './space-nature';
import chemistryDiscovery from './chemistry-discovery';
import lifeFood from './life-food';
import math from './math';
import moneySocial from './money-social';
import language from './language';
import b2Physics from './b2-physics';
import b2SpaceNature from './b2-space-nature';
import b2ChemistryDiscovery from './b2-chemistry-discovery';
import b2LifeFood from './b2-life-food';
import b2Math from './b2-math';
import b2MoneySocial from './b2-money-social';
import b2Language from './b2-language';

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
  // Second batch, written the same day, continuing the rhythm after 4 March.
  'dhatu-o-odhatu-kake-bole': '2027-03-07',
  'koshh-kake-bole-udbhid-o-prani-kosh': '2027-03-09',
  'ghori-dekhe-somoy-bola': '2027-03-11',
  'protidhwoni-kake-bole-shobder-boishishto': '2027-03-14',
  'notto-o-shotto-bidhan': '2027-03-16',
  'james-webb-o-hubble-telescope': '2027-03-18',
  'mati-kake-bole-matir-stor': '2027-03-21',
  'binimoy-har-dollarer-dam-keno-bodlay': '2027-03-23',
  'rinatmok-songkha-o-songkha-rekha': '2027-03-25',
  'prossedon-o-gacher-pani-tana': '2027-03-28',
  'baking-soda-o-vinegar-bikriya': '2027-03-30',
  'harle-mon-kharap-shishuke-shekhano': '2027-04-01',
  'tarit-chumbok-o-motor': '2027-04-04',
  'penicillin-abishkar-o-antibiotic': '2027-04-06',
  'banglar-ancholik-bhasha': '2027-04-08',
  'barga-o-borgomul': '2027-04-11',
  'daater-jotno-chini-o-shishu': '2027-04-13',
  'mongol-grohe-rover-o-pran': '2027-04-15',
  'remittance-o-rotani-bangladesh': '2027-04-18',
  'potongo-kake-bole-boishishto': '2027-04-20',
  'bostu-bhashe-keno-arkimidis': '2027-04-22',
  'thakurmar-jhuli-o-rupkotha': '2027-04-25',
  'udojahaj-kibhabe-ore': '2027-04-27',
  'shishuke-bishkriya-theke-rokkha': '2027-04-29',
  'akh-theke-chini-o-gur': '2027-05-02',
  'recycling-o-3r': '2027-05-04',
  'namta-mone-rakhar-koushol': '2027-05-06',
  'kelas-kibhabe-toiri-hoy': '2027-05-09',
  'freelancing-ki-pesha-porichiti': '2027-05-11',
  'rashichokrer-taramondol-jyotirbidya': '2027-05-13',
  'souro-shokti-solar-panel': '2027-05-16',
  'english-phonics-bangla-shishu': '2027-05-18',
  'koyla-tel-gas-kibhabe-toiri': '2027-05-20',
  'shishuke-shobar-samne-kotha-bola': '2027-05-23',
  'fridge-e-khabar-rakhar-niyom': '2027-05-25',
  'saint-martin-probal-dwip': '2027-05-27',
  'abdullah-al-muti-biggan-lekhok': '2027-05-30',
};

const guides: Guide[] = [...physics, ...spaceNature, ...chemistryDiscovery, ...lifeFood, ...math, ...moneySocial, ...language,
  ...b2Physics, ...b2SpaceNature, ...b2ChemistryDiscovery, ...b2LifeFood, ...b2Math, ...b2MoneySocial, ...b2Language];

for (const guide of guides) {
  if (!SCHEDULE[guide.slug]) throw new Error(`scheduled article without a date: ${guide.slug}`);
}

export default guides.map((guide) => guidePost(guide, SCHEDULE[guide.slug]!)) satisfies Post[];
