-- Mercury's fun line said its day is not longer than its year. It is: one
-- sunrise to the next takes about 176 Earth days, two Mercury years. The 59 days
-- in the rest of the text is one spin against the stars, and stays.
-- Guarded on the exact seed value, so an admin edit is left alone (see 0011).
-- Apply with:  npx wrangler d1 migrations apply posora --remote

UPDATE datasets
SET json = replace(json, 'বুধে একটি দিন তার একটি বছরের চেয়ে লম্বা নয়, কিন্তু প্রায় কাছাকাছি!', 'বুধে এক সূর্যোদয় থেকে পরের সূর্যোদয় আসতে লাগে প্রায় ১৭৬ পৃথিবী-দিন। ততদিনে বুধের পুরো দুই বছর পার!'), updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE key = 'space' AND instr(json, 'বুধে একটি দিন তার একটি বছরের চেয়ে লম্বা নয়, কিন্তু প্রায় কাছাকাছি!') > 0;
