# Item scenes

Every item on the site opens its own small experiment: one slider that changes
one real thing, a sentence that says what just happened, something to tap, and
challenges that can only be met by understanding the cause.

`<world>-<category index>.ts` holds one category. The default export is a
`CategoryScenes` record whose keys are the item names exactly as they appear in
`src/data/worlds.ts`. The file is found by name (`load.ts`), nothing registers
it. Shared parts for a world go in `<world>-parts.ts`. Read `kit.ts` (the whole
toolbox) and `physics-0.ts` (the worked example) before writing one.

## What makes a scene good

1. **It is this item, not its category.** Cover the title and a child should
   still guess the item. Never reuse one scene for two items with a different
   label on it. Neighbours must look different at a glance.
2. **The slider is the cause, the model is the effect.** Not "rotate", not
   "explode", not "zoom", not "1 to 10". Temperature, length, how many, how
   fast, which year, which choice. Moving it must change the model visibly
   everywhere along its travel.
3. **True.** Read the item's `l1`, `l2`, `l3` and `fun` in
   `src/data/<world>-explorer.ts` first. The scene must agree with them and
   with the facts. If you are not sure of a number, leave it out. If a reading
   itself looks wrong, do not edit it; report it.
4. **Where 3D makes no sense, build a thing to do.** Grammar, money, manners
   and feelings: word tiles that slide into order, coins that pile up, two
   people whose faces change with what you choose. Never a decorative shape
   with a label.
5. **Show, then say.** At most three or four floating words in a scene. The
   sentence below the picture does the explaining.
6. **Seen on a phone.** The picture is about 375 wide and 330 tall. Compose
   about 3.6 wide by 2.6 tall, fill it, and keep the important thing big. Long
   flat tracks come out tiny. Text smaller than size 0.22 cannot be read.

## Rules

- `ctl`: what the slider changes, under about 24 characters. `ends`: one to
  three words each. `tap`: an imperative (`ঘণ্টা বাজাও`), only when there is a
  `poke`. `poke` must do something visible.
- `say(p)`: one or two short sentences, under 130 characters, that really
  changes along the slider (three or more versions unless `steps` is 2).
- `goals`: two is right for most, one or three if the idea wants it. Ask a
  question that needs the idea (`গ্লাস না ফেলে কাপড় সরাতে কত দ্রুত টানবে?`),
  never "move to the right". The first must not be met at the start, and each
  must need a different position from the one before. `yes` says why. At least
  0.08 wide, unless `steps` is set.
- `steps`: for kinds and choices, not amounts. Positions are i / (steps - 1).
- Bangla a nine year old reads easily. Address the child as তুমি. Bangla
  digits only: use `num()` or `bn()`. No em dash or en dash anywhere, comments
  included; use a comma, a colon, or a plain hyphen.
- Nothing scary, gory, romantic, political or sectarian. Religion is described
  with respect and without picturing prophets or deities. No brand names that
  are not already in the reading. Nothing that sells. No hearts, gems, lives,
  countdowns or leaderboards.
- Build everything in `build`, only move it in `update`. Do not create
  geometry, materials or textures per frame (`k.bend` on one or two tubes and
  `.set()` on words are fine). `update(p, t, dt)` must not depend on being
  called regularly: `dt` can be 0, and `p` can jump.
- Animations run by themselves. Never make the child tap before the slider
  shows anything.
- Keep the scene under about 150 meshes; use `k.swarm` for many small things.
  Cheap phones run this.
- `k.model()` is for the exact thing it is a scan of. Read the comment beside
  the key in `licensed-figures.ts`. Its attribution appears by itself. Never
  present a stand-in as the real species or object: if you draw one yourself
  and it is simplified, that is fine, but do not call it exact.
  `k.figure()` gives the older drawn figures; look at what you get, many are
  crude, and a purpose-built one is usually better.
- `k.nofit(o)` keeps rays, skies and things that fly away out of the framing.

## Checking

    node scripts/item-scene-audit.mjs --world=physics --cat=0 --sheets=/tmp/sheets

drives the real page (the dev server must be running on 4321), fails on
anything broken, and writes one contact sheet per category: each row is an item
at its start, slider 0, 0.5 and 1. **Look at the sheet.** The audit cannot see
that a person has sunk into the floor, that two things overlap, or that a
picture means nothing. Fix and look again until each row would make sense to a
child with the sound off.
