-- BepiColombo entered orbit around Mercury on 21 November 2026 (ESA), so the
-- line that still called it an expected arrival is now in the past tense. The
-- second step turns range dashes in the space table into plain hyphens, as in
-- the source file. Guarded like 0013: an edited line is left alone.
-- Apply with:  npx wrangler d1 migrations apply posora --remote

UPDATE datasets
SET json = replace(json, 'বেপিকলম্বো ২০২৬-এর নভেম্বরে বুধের কক্ষপথে পৌঁছানোর কথা।', 'বেপিকলম্বো ২০২৬-এর ২১ নভেম্বর বুধের কক্ষপথে পৌঁছেছে।'), updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE key = 'space' AND instr(json, 'বেপিকলম্বো ২০২৬-এর নভেম্বরে বুধের কক্ষপথে পৌঁছানোর কথা।') > 0;

UPDATE datasets
SET json = replace(json, char(8211), '-'), updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE key = 'space' AND instr(json, char(8211)) > 0;

-- Two primer words move to the Bangla Academy spelling's side: যাদু is written
-- জাদু and ক্ষেত is written খেত, so neither can teach its letter.
UPDATE datasets
SET json = json_set(json, '$.consonants[25].word', 'যব', '$.consonants[25].emoji', '🌾'), updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE key = 'language'
  AND json_extract(json, '$.consonants[25].ch') = 'য'
  AND json_extract(json, '$.consonants[25].word') = 'যাদু';

UPDATE datasets
SET json = json_set(json, '$.conjuncts[0].word', 'ক্ষীর', '$.conjuncts[0].emoji', '🍮'), updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE key = 'language'
  AND json_extract(json, '$.conjuncts[0].ch') = 'ক্ষ'
  AND json_extract(json, '$.conjuncts[0].word') = 'ক্ষেত';
