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
 * To move an article, change its date here. From 2026-12-18 there is one a day.
 * Seasonal pieces sit just before people need them (গুড় in winter, Zakat before
 * Ramadan, ভাষা আন্দোলন before 21 February, dengue and snakebite before the
 * rains), so swap dates rather than shifting the whole list.
 */
export const SCHEDULE: Record<string, string> = {
  'roman-songkha-lekhar-niyom': '2026-12-16',
  'bayumondoler-stor-koyti-o-ki-ki': '2026-12-16',
  'somarthok-shobdo-kake-bole': '2026-12-16',
  'pluto-ki-groho': '2026-12-17',
  'akh-theke-chini-o-gur': '2026-12-18',
  'bakko-kake-bole-koto-prokar': '2026-12-19',
  'alor-protifolon-kake-bole': '2026-12-20',
  'jor-bijor-moulik-songkha': '2026-12-21',
  'bank-kake-bole-banker-kaj': '2026-12-22',
  'bangladesher-jatiyo-protik': '2026-12-23',
  'drobon-drob-drabok-kake-bole': '2026-12-24',
  'galaxy-koyti-o-ki-ki': '2026-12-25',
  'tap-sonchalon-koy-prokar': '2026-12-26',
  'manusher-shorire-koyti-har': '2026-12-27',
  'kritrim-buddhimotta-ki': '2026-12-28',
  'sorol-onker-niyom-bodmas': '2026-12-29',
  'bhouto-o-rasayonik-poriborton': '2026-12-30',
  'poripak-tontro-khabar-hojom': '2026-12-31',
  'bijer-suptaboshtha-o-bistar': '2027-01-01',
  'lens-kake-bole-chokh-kibhabe-dekhe': '2027-01-02',
  'input-output-device-kake-bole': '2027-01-03',
  'bhumikompo-keno-hoy': '2027-01-04',
  'ghonbostu-ghonok-golok-silinder': '2027-01-05',
  'kuasha-o-shishir': '2027-01-06',
  'dohon-kake-bole': '2027-01-07',
  'poribahi-o-oporibahi-kake-bole': '2027-01-08',
  'bhaiboner-irsha-samlano': '2027-01-09',
  'agune-pora-prathomik-chikitsa': '2027-01-10',
  'kor-o-vat-ki': '2027-01-11',
  'nobhochari-mohakashe-kibhabe-thake': '2027-01-12',
  'shishur-dine-koto-pani': '2027-01-13',
  'panite-doba-protirodh': '2027-01-14',
  'lebur-battery-banano': '2027-01-15',
  'rin-ki-khudro-rin-jamanot': '2027-01-16',
  'sukumar-ray-abol-tabol': '2027-01-17',
  'rastar-khabar-nirapod-kina': '2027-01-18',
  'shishur-doinik-rutin': '2027-01-19',
  'bojropat-keno-hoy-koroniyo': '2027-01-20',
  'dhatu-o-odhatu-kake-bole': '2027-01-21',
  'koshh-kake-bole-udbhid-o-prani-kosh': '2027-01-22',
  'ghori-dekhe-somoy-bola': '2027-01-23',
  'protidhwoni-kake-bole-shobder-boishishto': '2027-01-24',
  'notto-o-shotto-bidhan': '2027-01-25',
  'james-webb-o-hubble-telescope': '2027-01-26',
  'mati-kake-bole-matir-stor': '2027-01-27',
  'binimoy-har-dollarer-dam-keno-bodlay': '2027-01-28',
  'rinatmok-songkha-o-songkha-rekha': '2027-01-29',
  'prossedon-o-gacher-pani-tana': '2027-01-30',
  'baking-soda-o-vinegar-bikriya': '2027-01-31',
  'harle-mon-kharap-shishuke-shekhano': '2027-02-01',
  'tarit-chumbok-o-motor': '2027-02-02',
  'zakat-ki-dan-o-sahajjo': '2027-02-03',
  'penicillin-abishkar-o-antibiotic': '2027-02-04',
  'banglar-ancholik-bhasha': '2027-02-05',
  'barga-o-borgomul': '2027-02-06',
  'daater-jotno-chini-o-shishu': '2027-02-07',
  'mongol-grohe-rover-o-pran': '2027-02-08',
  'remittance-o-rotani-bangladesh': '2027-02-09',
  'potongo-kake-bole-boishishto': '2027-02-10',
  'bostu-bhashe-keno-arkimidis': '2027-02-11',
  'thakurmar-jhuli-o-rupkotha': '2027-02-12',
  'udojahaj-kibhabe-ore': '2027-02-13',
  'shishuke-bishkriya-theke-rokkha': '2027-02-14',
  'recycling-o-3r': '2027-02-15',
  'namta-mone-rakhar-koushol': '2027-02-16',
  'ekushey-vasha-andolon': '2027-02-17',
  'kelas-kibhabe-toiri-hoy': '2027-02-18',
  'freelancing-ki-pesha-porichiti': '2027-02-19',
  'rashichokrer-taramondol-jyotirbidya': '2027-02-20',
  'bangla-chhora-o-chhondo': '2027-02-21',
  'souro-shokti-solar-panel': '2027-02-22',
  'english-phonics-bangla-shishu': '2027-02-23',
  'koyla-tel-gas-kibhabe-toiri': '2027-02-24',
  'shishuke-shobar-samne-kotha-bola': '2027-02-25',
  'fridge-e-khabar-rakhar-niyom': '2027-02-26',
  'saint-martin-probal-dwip': '2027-02-27',
  'abdullah-al-muti-biggan-lekhok': '2027-02-28',
  'bangla-borno-koyti-sorborno-byanjonborno': '2027-03-01',
  'bol-kake-bole-prokarbhed': '2027-03-02',
  'megher-dhoron-koto-prokar': '2027-03-03',
  'budget-kibhabe-korben-khoroch-khata': '2027-03-04',
  'krishnochura-hijol-bangladesher-gach': '2027-03-05',
  'saban-kibhabe-moyla-tole': '2027-03-06',
  'chande-prothom-manush-apollo-artemis': '2027-03-07',
  'magic-square-jadu-borgo': '2027-03-08',
  'shishur-rag-niyontron-koushol': '2027-03-09',
  'telephone-ke-abishkar-koren': '2027-03-10',
  'dine-koybar-khabe-shishu': '2027-03-11',
  'uddokta-kake-bole-byabsa-shuru': '2027-03-12',
  'alo-sorolrekhay-chole-chaya': '2027-03-13',
  'tornado-o-ghurnijhor-parthokko': '2027-03-14',
  'moricha-keno-dhore-protirodh': '2027-03-15',
  'hater-lekha-sundor-korar-upay': '2027-03-16',
  'bij-kibhabe-chorae': '2027-03-17',
  'kritrim-upogroho-ki': '2027-03-18',
  'pie-chart-lekhochitro-akar-niyom': '2027-03-19',
  'online-protarona-pin-otp': '2027-03-20',
  'adab-kayda-shishuke-shekhano': '2027-03-21',
  'shadhinota-o-bijoy-dibosh': '2027-03-22',
  'bashpiyo-engine-shilpobiplob': '2027-03-23',
  'dhan-theke-chal-bhat': '2027-03-24',
  'modhupur-shalbon': '2027-03-25',
  'bishuddho-podartho-o-mishron': '2027-03-26',
  'mecho-bagh-bangladesher-buno-biral': '2027-03-27',
  'grahanu-bolay-ulka-parthokko': '2027-03-28',
  'sorol-somikoron-somadhan': '2027-03-29',
  'takar-note-ke-chape-jal-note': '2027-03-30',
  'bondhur-sathe-jhogra-mitano': '2027-03-31',
  'borof-jug-ki': '2027-04-01',
  'gorom-mosla-elach-darchini': '2027-04-02',
  'parbotto-chottogram-prokriti': '2027-04-03',
  'protibondhi-bondhu-ontorbhukti': '2027-04-04',
  'heat-stroke-protirodh': '2027-04-05',
  'thankuni-tulsi-nim-oushodhi-gach': '2027-04-06',
  'sondhi-kake-bole-prokarbhed': '2027-04-07',
  'jolobayur-upadan-o-niyamok': '2027-04-08',
  'pohela-boishakh-itihas': '2027-04-09',
  'losagu-gosagu-nirnoy': '2027-04-10',
  'rasayonik-bikriya-kake-bole': '2027-04-11',
  'panta-bhat-o-gajon': '2027-04-12',
  'fuler-ongsho-o-poragayon': '2027-04-13',
  'tapmatrar-skel-celsius-fahrenheit': '2027-04-14',
  'khaddyer-choy-upadan-vitamin': '2027-04-15',
  'joar-bhata-keno-hoy': '2027-04-16',
  'somas-kake-bole-koto-prokar': '2027-04-17',
  'sonchoy-o-bilombito-tripti': '2027-04-18',
  'shwason-tontro-o-fusfus': '2027-04-19',
  'oikik-niyom-onko': '2027-04-20',
  'jagadish-chandra-bose-biggani': '2027-04-21',
  'okkhangsho-o-draghimangsho': '2027-04-22',
  'shishur-screen-time-nirapod-internet': '2027-04-23',
  'karok-o-bibhokti': '2027-04-24',
  'mostishko-o-snayutontro': '2027-04-25',
  'golio-dorpon-otol-uttol': '2027-04-26',
  'tika-kibhabe-kaj-kore': '2027-04-27',
  'bima-ki-kibhabe-kaj-kore': '2027-04-28',
  'onupat-o-somanupat': '2027-04-29',
  'shila-koto-prokar': '2027-04-30',
  'bagdhara-ortho-o-bakko-gothon': '2027-05-01',
  'pani-bishuddhokoron-arsenic': '2027-05-02',
  'ponchoindriyo-kibhabe-kaj-kore': '2027-05-03',
  'surjo-ki-diye-toiri': '2027-05-04',
  'bibhajjotar-niyom': '2027-05-05',
  'rabindranath-thakur-jiboni': '2027-05-06',
  'shishu-mittha-bolle-koronio': '2027-05-07',
  'ek-kothay-prokash': '2027-05-08',
  'bangladesher-bibhag-o-jela': '2027-05-09',
  'virus-o-bacteria-parthokko': '2027-05-10',
  'rannay-pushti-nosto-hoy-keno': '2027-05-11',
  'bidyut-balb-ke-abishkar-koren': '2027-05-12',
  'biporit-shobdo-talika': '2027-05-13',
  'nokkhotrer-jibonchokro': '2027-05-14',
  'poshak-shilpo-bangladesh': '2027-05-15',
  'likhoner-itihas-lipi': '2027-05-16',
  'upasorga-kake-bole': '2027-05-17',
  'dengue-jor-protirodh': '2027-05-18',
  'kon-kake-bole-koto-prokar': '2027-05-19',
  'kaj-khomota-shokti': '2027-05-20',
  'rokter-upadan-o-group': '2027-05-21',
  'mohadesh-o-mohasagor': '2027-05-22',
  'nazrul-shishutosh-kobita': '2027-05-23',
  'prottoy-kake-bole': '2027-05-24',
  'tribhuj-koto-prokar': '2027-05-25',
  'chap-kake-bole': '2027-05-26',
  'sap-e-katle-koronio': '2027-05-27',
  'kidney-o-rechon-tontro': '2027-05-28',
  'agneyogiri-keno-ogni-utpat': '2027-05-29',
  'moshar-jiboncokro': '2027-05-30',
  'lingo-porivorton': '2027-05-31',
  'britto-kake-bole-porimap': '2027-06-01',
  'mousumi-bayu-kake-bole': '2027-06-02',
  'torit-probah-ohm-sutro': '2027-06-03',
  'banger-jiboncokro': '2027-06-04',
  'sunami-ki-kibhabe-hoy': '2027-06-05',
  'bochon-kake-bole': '2027-06-06',
  'pythagoras-upapadyo': '2027-06-07',
  'goti-beg-toron': '2027-06-08',
  'udbhider-shrenibibhag': '2027-06-09',
  'bangladesher-prodhan-nodi': '2027-06-10',
  'shishur-ghum-koto-ghonta': '2027-06-11',
  'kriyar-kal-koto-prokar': '2027-06-12',
  'suchok-o-suchoker-niyom': '2027-06-13',
  'torongo-kake-bole': '2027-06-14',
  'jojoni-o-rasayonik-songket': '2027-06-15',
  'mahasthangarh-paharpur': '2027-06-16',
  'porikkhar-voy-komano': '2027-06-17',
  'sadhu-o-cholito-vasha': '2027-06-18',
  'sombhabona-onko': '2027-06-19',
  'polymer-o-plastic': '2027-06-20',
  'probad-bakko-ortho': '2027-06-21',
  'abedonpotro-lekhar-niyom': '2027-06-22',
  'english-tense-bangla': '2027-06-23',
  'dhoni-o-borno-kake-bole': '2027-06-24',
  'onucched-o-rochona-lekhar-niyom': '2027-06-25',
  'choturbhuj-koto-prokar': '2027-06-26',
  'alor-protisoron-kake-bole': '2027-06-27',
  'kosh-bibhajon-kake-bole': '2027-06-28',
  'diarrhea-o-khabar-saline': '2027-06-29',
  'shobder-shrenibibhag-utso': '2027-06-30',
  'saransho-o-sarmormo': '2027-07-01',
  'set-kake-bole': '2027-07-02',
  'gotishokti-o-bibhobshokti': '2027-07-03',
  'vitamin-er-obhabjonito-rog': '2027-07-04',
  'kukurer-kamor-jolatonko': '2027-07-05',
  'dhatu-kake-bole': '2027-07-06',
  'english-parts-of-speech': '2027-07-07',
  'bijgoniter-borger-sutro': '2027-07-08',
  'chumbok-kake-bole-dhormo': '2027-07-09',
  'pakhir-boishishtyo': '2027-07-10',
  'bidyutsprishto-hole-koronio': '2027-07-11',
  'bachyo-kake-bole': '2027-07-12',
  'a-an-the-er-niyom': '2027-07-13',
  'utpadok-bishleshon': '2027-07-14',
  'moulik-podartho-o-protik': '2027-07-15',
  'chhotrak-o-shoibal': '2027-07-16',
  'golay-khabar-atke-gele': '2027-07-17',
  'ukti-poriborton': '2027-07-18',
  'in-on-at-preposition': '2027-07-19',
  'somantoral-rekha-o-kon': '2027-07-20',
  'byapon-o-obhisrobon': '2027-07-21',
  'ayoton-o-prishthotol-sutro': '2027-07-22',
  'rasta-par-howar-niyom': '2027-07-23',
  'ovidhan-dekhar-niyom': '2027-07-24',
  'bhab-somprosaron-lekhar-niyom': '2027-07-25',
  'porisonkhyan-gonosonkhya-sarani': '2027-07-26',
  'tap-e-podarther-proshoron': '2027-07-27',
  'royal-bengal-tiger': '2027-07-28',
  'moumachi-o-modhu': '2027-07-29',
  'manchitro-porar-niyom': '2027-07-30',
  'krimi-protirodh': '2027-07-31',
  'biram-chihno-koyti': '2027-08-01',
  'active-passive-voice-bangla': '2027-08-02',
  'sthanangko-kake-bole': '2027-08-03',
  'lobon-o-proshomon-bikria': '2027-08-04',
  'pipra-somaj-jibon': '2027-08-05',
  'haor-baor-beel-parthokko': '2027-08-06',
  'shishur-jor-hole-koronio': '2027-08-07',
  'somuchcharito-bhinnarthok-shobdo': '2027-08-08',
  'direct-indirect-narration-bangla': '2027-08-09',
  'logarithm-kake-bole': '2027-08-10',
  'isotope-kake-bole': '2027-08-11',
  'prakritik-gas-bangladesh': '2027-08-12',
  'kata-o-nak-diye-rokto': '2027-08-13',
  'dirukto-shobdo-kake-bole': '2027-08-14',
  'somantor-dhara-kake-bole': '2027-08-15',
  'khor-pani-mridu-pani': '2027-08-16',
  'pat-sonali-ansh': '2027-08-17',
  'chokher-jotno-o-myopia': '2027-08-18',
  'protibedon-lekhar-niyom': '2027-08-19',
  'begum-rokeya-jiboni': '2027-08-20',
  'sorbosomo-o-sodrish-tribhuj': '2027-08-21',
  'hormone-o-ontokkhora-gronthi': '2027-08-22',
  'cha-kibhabe-toiri-hoy': '2027-08-23',
  'bullying-protirodh': '2027-08-24',
  'ilish-macher-jiboncokro': '2027-08-25',
  'somoy-kaj-doratto-onko': '2027-08-26',
  'peshi-tontro-kake-bole': '2027-08-27',
  'ghore-agun-lagle-koronio': '2027-08-28',
  'password-nirapotta': '2027-08-29',
};

const guides: Guide[] = [...physics, ...spaceNature, ...chemistryDiscovery, ...lifeFood, ...math, ...moneySocial, ...language,
  ...b2Physics, ...b2SpaceNature, ...b2ChemistryDiscovery, ...b2LifeFood, ...b2Math, ...b2MoneySocial, ...b2Language,
  ...b3PhysicsSpace, ...b3ChemistryDiscovery, ...b3LifeFood, ...b3NatureMath, ...b3Money, ...b3Language, ...b3Social,
  ...b4PhysicsSpace, ...b4ChemistryDiscovery, ...b4Life, ...b4FoodSocial, ...b4NatureMoney, ...b4Math, ...b4Language, ...b5Grammar, ...b5Writing, ...b5Math, ...b5Science, ...b5Life, ...b5Earth, ...b5Health, ...b6Grammar, ...b6Writing, ...b6Math, ...b6Science, ...b6Life, ...b6Earth, ...b6Health, ...b7Grammar, ...b7Writing, ...b7Math, ...b7Science, ...b7Life, ...b7Earth, ...b7Health];

for (const guide of guides) {
  if (!SCHEDULE[guide.slug]) throw new Error(`scheduled article without a date: ${guide.slug}`);
}

export default guides.map((guide) => guidePost(guide, SCHEDULE[guide.slug]!)) satisfies Post[];
