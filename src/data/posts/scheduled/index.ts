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
import b3PhysicsSpace from './b3-physics-space';
import b3ChemistryDiscovery from './b3-chemistry-discovery';
import b3LifeFood from './b3-life-food';
import b3NatureMath from './b3-nature-math';
import b3Money from './b3-money';
import b3Language from './b3-language';
import b3Social from './b3-social';
import b4PhysicsSpace from './b4-physics-space';
import b4ChemistryDiscovery from './b4-chemistry-discovery';
import b4Life from './b4-life';
import b4FoodSocial from './b4-food-social';
import b4NatureMoney from './b4-nature-money';
import b4Math from './b4-math';
import b4Language from './b4-language';
import b5Grammar from './b5-grammar';
import b5Writing from './b5-writing';
import b5Math from './b5-math';
import b5Science from './b5-science';
import b5Life from './b5-life';
import b5Earth from './b5-earth';
import b5Health from './b5-health';
import b6Grammar from './b6-grammar';
import b6Writing from './b6-writing';
import b6Math from './b6-math';
import b6Science from './b6-science';
import b6Life from './b6-life';
import b6Earth from './b6-earth';
import b6Health from './b6-health';
import b7Grammar from './b7-grammar';
import b7Writing from './b7-writing';
import b7Math from './b7-math';
import b7Science from './b7-science';
import b7Life from './b7-life';
import b7Earth from './b7-earth';
import b7Health from './b7-health';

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
  'ovidhan-dekhar-niyom': '2028-05-11',
  'bhab-somprosaron-lekhar-niyom': '2028-05-14',
  'porisonkhyan-gonosonkhya-sarani': '2028-05-16',
  'tap-e-podarther-proshoron': '2028-05-18',
  'moumachi-o-modhu': '2028-05-21',
  'manchitro-porar-niyom': '2028-05-23',
  'krimi-protirodh': '2028-05-25',
  'biram-chihno-koyti': '2028-05-28',
  'active-passive-voice-bangla': '2028-05-30',
  'sthanangko-kake-bole': '2028-06-01',
  'lobon-o-proshomon-bikria': '2028-06-04',
  'pipra-somaj-jibon': '2028-06-06',
  'haor-baor-beel-parthokko': '2028-06-08',
  'shishur-jor-hole-koronio': '2028-06-11',
  'somuchcharito-bhinnarthok-shobdo': '2028-06-13',
  'direct-indirect-narration-bangla': '2028-06-15',
  'logarithm-kake-bole': '2028-06-18',
  'isotope-kake-bole': '2028-06-20',
  'moshar-jiboncokro': '2028-06-22',
  'prakritik-gas-bangladesh': '2028-06-25',
  'kata-o-nak-diye-rokto': '2028-06-27',
  'dirukto-shobdo-kake-bole': '2028-06-29',
  'rabindranath-thakur-jiboni': '2028-07-02',
  'somantor-dhara-kake-bole': '2028-07-04',
  'khor-pani-mridu-pani': '2028-07-06',
  'pat-sonali-ansh': '2028-07-09',
  'chokher-jotno-o-myopia': '2028-07-11',
  'protibedon-lekhar-niyom': '2028-07-13',
  'begum-rokeya-jiboni': '2028-07-16',
  'sorbosomo-o-sodrish-tribhuj': '2028-07-18',
  'hormone-o-ontokkhora-gronthi': '2028-07-20',
  'cha-kibhabe-toiri-hoy': '2028-07-23',
  'bullying-protirodh': '2028-07-25',
  'somoy-kaj-doratto-onko': '2028-07-27',
  'peshi-tontro-kake-bole': '2028-07-30',
  'ghore-agun-lagle-koronio': '2028-08-01',
  'password-nirapotta': '2028-08-03',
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
  // Third batch, written the same day, continuing after 30 May 2027.
  'bangla-borno-koyti-sorborno-byanjonborno': '2027-06-01',
  'bol-kake-bole-prokarbhed': '2027-06-03',
  'megher-dhoron-koto-prokar': '2027-06-06',
  'budget-kibhabe-korben-khoroch-khata': '2027-06-08',
  'krishnochura-hijol-bangladesher-gach': '2027-06-10',
  'saban-kibhabe-moyla-tole': '2027-06-13',
  'chande-prothom-manush-apollo-artemis': '2027-06-15',
  'magic-square-jadu-borgo': '2027-06-17',
  'shishur-rag-niyontron-koushol': '2027-06-20',
  'telephone-ke-abishkar-koren': '2027-06-22',
  'dine-koybar-khabe-shishu': '2027-06-24',
  'uddokta-kake-bole-byabsa-shuru': '2027-06-27',
  'alo-sorolrekhay-chole-chaya': '2027-06-29',
  'tornado-o-ghurnijhor-parthokko': '2027-07-01',
  'moricha-keno-dhore-protirodh': '2027-07-04',
  'hater-lekha-sundor-korar-upay': '2027-07-06',
  'bij-kibhabe-chorae': '2027-07-08',
  'kritrim-upogroho-ki': '2027-07-11',
  'pie-chart-lekhochitro-akar-niyom': '2027-07-13',
  'online-protarona-pin-otp': '2027-07-15',
  'adab-kayda-shishuke-shekhano': '2027-07-18',
  'bashpiyo-engine-shilpobiplob': '2027-07-20',
  'dhan-theke-chal-bhat': '2027-07-22',
  'modhupur-shalbon': '2027-07-25',
  'bishuddho-podartho-o-mishron': '2027-07-27',
  'nazrul-shishutosh-kobita': '2027-07-29',
  'mecho-bagh-bangladesher-buno-biral': '2027-08-01',
  'grahanu-bolay-ulka-parthokko': '2027-08-03',
  'sorol-somikoron-somadhan': '2027-08-05',
  'takar-note-ke-chape-jal-note': '2027-08-08',
  'bondhur-sathe-jhogra-mitano': '2027-08-10',
  'borof-jug-ki': '2027-08-12',
  'gorom-mosla-elach-darchini': '2027-08-15',
  'parbotto-chottogram-prokriti': '2027-08-17',
  'zakat-ki-dan-o-sahajjo': '2027-08-19',
  'protibondhi-bondhu-ontorbhukti': '2027-08-22',
  'thankuni-tulsi-nim-oushodhi-gach': '2027-08-24',
  // Fourth batch: textbook staples and Search Console questions, continuing after 24 August 2027.
  'sondhi-kake-bole-prokarbhed': '2027-08-26',
  'jolobayur-upadan-o-niyamok': '2027-08-29',
  'losagu-gosagu-nirnoy': '2027-08-31',
  'rasayonik-bikriya-kake-bole': '2027-09-02',
  'fuler-ongsho-o-poragayon': '2027-09-05',
  'tapmatrar-skel-celsius-fahrenheit': '2027-09-07',
  'khaddyer-choy-upadan-vitamin': '2027-09-09',
  'joar-bhata-keno-hoy': '2027-09-12',
  'somas-kake-bole-koto-prokar': '2027-09-14',
  'sonchoy-o-bilombito-tripti': '2027-09-16',
  'shwason-tontro-o-fusfus': '2027-09-19',
  'oikik-niyom-onko': '2027-09-21',
  'jagadish-chandra-bose-biggani': '2027-09-23',
  'okkhangsho-o-draghimangsho': '2027-09-26',
  'shishur-screen-time-nirapod-internet': '2027-09-28',
  'karok-o-bibhokti': '2027-09-30',
  'mostishko-o-snayutontro': '2027-10-03',
  'golio-dorpon-otol-uttol': '2027-10-05',
  'tika-kibhabe-kaj-kore': '2027-10-07',
  'bima-ki-kibhabe-kaj-kore': '2027-10-10',
  'onupat-o-somanupat': '2027-10-12',
  'shila-koto-prokar': '2027-10-14',
  'bagdhara-ortho-o-bakko-gothon': '2027-10-17',
  'pani-bishuddhokoron-arsenic': '2027-10-19',
  'ponchoindriyo-kibhabe-kaj-kore': '2027-10-21',
  'surjo-ki-diye-toiri': '2027-10-24',
  'bibhajjotar-niyom': '2027-10-26',
  'shishu-mittha-bolle-koronio': '2027-10-28',
  'ek-kothay-prokash': '2027-10-31',
  'bangladesher-bibhag-o-jela': '2027-11-02',
  'virus-o-bacteria-parthokko': '2027-11-04',
  'rannay-pushti-nosto-hoy-keno': '2027-11-07',
  'bidyut-balb-ke-abishkar-koren': '2027-11-09',
  'biporit-shobdo-talika': '2027-11-11',
  'nokkhotrer-jibonchokro': '2027-11-14',
  'poshak-shilpo-bangladesh': '2027-11-16',
  'likhoner-itihas-lipi': '2027-11-18',
  'upasorga-kake-bole': '2027-11-21',
  'kon-kake-bole-koto-prokar': '2027-11-23',
  'kaj-khomota-shokti': '2027-11-25',
  'rokter-upadan-o-group': '2027-11-28',
  'mohadesh-o-mohasagor': '2027-11-30',
  'dengue-jor-protirodh': '2027-12-02',
  'prottoy-kake-bole': '2027-12-05',
  'tribhuj-koto-prokar': '2027-12-07',
  'chap-kake-bole': '2027-12-09',
  'kidney-o-rechon-tontro': '2027-12-12',
  'agneyogiri-keno-ogni-utpat': '2027-12-14',
  'sap-e-katle-koronio': '2027-12-16',
  'lingo-porivorton': '2027-12-19',
  'britto-kake-bole-porimap': '2027-12-21',
  'torit-probah-ohm-sutro': '2027-12-23',
  'banger-jiboncokro': '2027-12-26',
  'sunami-ki-kibhabe-hoy': '2027-12-28',
  'agune-pora-prathomik-chikitsa': '2027-12-30',
  'bochon-kake-bole': '2028-01-02',
  'pythagoras-upapadyo': '2028-01-04',
  'goti-beg-toron': '2028-01-06',
  'udbhider-shrenibibhag': '2028-01-09',
  'bangladesher-prodhan-nodi': '2028-01-11',
  'shishur-ghum-koto-ghonta': '2028-01-13',
  'kriyar-kal-koto-prokar': '2028-01-16',
  'suchok-o-suchoker-niyom': '2028-01-18',
  'torongo-kake-bole': '2028-01-20',
  'jojoni-o-rasayonik-songket': '2028-01-23',
  'mahasthangarh-paharpur': '2028-01-25',
  'porikkhar-voy-komano': '2028-01-27',
  'sadhu-o-cholito-vasha': '2028-01-30',
  'sombhabona-onko': '2028-02-01',
  'polymer-o-plastic': '2028-02-03',
  'probad-bakko-ortho': '2028-02-06',
  'abedonpotro-lekhar-niyom': '2028-02-08',
  'english-tense-bangla': '2028-02-10',
  'ekushey-vasha-andolon': '2028-02-13',
  'dhoni-o-borno-kake-bole': '2028-02-15',
  'onucched-o-rochona-lekhar-niyom': '2028-02-17',
  'choturbhuj-koto-prokar': '2028-02-20',
  'alor-protisoron-kake-bole': '2028-02-22',
  'kosh-bibhajon-kake-bole': '2028-02-24',
  'mousumi-bayu-kake-bole': '2028-02-27',
  'diarrhea-o-khabar-saline': '2028-02-29',
  'shobder-shrenibibhag-utso': '2028-03-02',
  'saransho-o-sarmormo': '2028-03-05',
  'set-kake-bole': '2028-03-07',
  'gotishokti-o-bibhobshokti': '2028-03-09',
  'vitamin-er-obhabjonito-rog': '2028-03-12',
  'kuasha-o-shishir': '2028-03-14',
  'kukurer-kamor-jolatonko': '2028-03-16',
  'dhatu-kake-bole': '2028-03-19',
  'english-parts-of-speech': '2028-03-21',
  'bijgoniter-borger-sutro': '2028-03-23',
  'shadhinota-o-bijoy-dibosh': '2028-03-26',
  'chumbok-kake-bole-dhormo': '2028-03-28',
  'pakhir-boishishtyo': '2028-03-30',
  'bidyutsprishto-hole-koronio': '2028-04-02',
  'bachyo-kake-bole': '2028-04-04',
  'a-an-the-er-niyom': '2028-04-06',
  'utpadok-bishleshon': '2028-04-09',
  'pohela-boishakh-itihas': '2028-04-11',
  'moulik-podartho-o-protik': '2028-04-13',
  'chhotrak-o-shoibal': '2028-04-16',
  'heat-stroke-protirodh': '2028-04-18',
  'golay-khabar-atke-gele': '2028-04-20',
  'ukti-poriborton': '2028-04-23',
  'in-on-at-preposition': '2028-04-25',
  'somantoral-rekha-o-kon': '2028-04-27',
  'byapon-o-obhisrobon': '2028-04-30',
  'ilish-macher-jiboncokro': '2028-05-02',
  'royal-bengal-tiger': '2028-05-04',
  'ayoton-o-prishthotol-sutro': '2028-05-07',
  'rasta-par-howar-niyom': '2028-05-09',
};

const guides: Guide[] = [...physics, ...spaceNature, ...chemistryDiscovery, ...lifeFood, ...math, ...moneySocial, ...language,
  ...b2Physics, ...b2SpaceNature, ...b2ChemistryDiscovery, ...b2LifeFood, ...b2Math, ...b2MoneySocial, ...b2Language,
  ...b3PhysicsSpace, ...b3ChemistryDiscovery, ...b3LifeFood, ...b3NatureMath, ...b3Money, ...b3Language, ...b3Social,
  ...b4PhysicsSpace, ...b4ChemistryDiscovery, ...b4Life, ...b4FoodSocial, ...b4NatureMoney, ...b4Math, ...b4Language, ...b5Grammar, ...b5Writing, ...b5Math, ...b5Science, ...b5Life, ...b5Earth, ...b5Health, ...b6Grammar, ...b6Writing, ...b6Math, ...b6Science, ...b6Life, ...b6Earth, ...b6Health, ...b7Grammar, ...b7Writing, ...b7Math, ...b7Science, ...b7Life, ...b7Earth, ...b7Health];

for (const guide of guides) {
  if (!SCHEDULE[guide.slug]) throw new Error(`scheduled article without a date: ${guide.slug}`);
}

export default guides.map((guide) => guidePost(guide, SCHEDULE[guide.slug]!)) satisfies Post[];
