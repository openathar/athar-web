# AGENTS.md — athar-web

Next.js frontend of the Athar platform (openathar).

## Links

- Architecture/roadmap: superproject `openathar/athar` (`AGENTS.md`)
- Repo conventions: `~/Development/harness/agents/business-repo.md`

## Binding rules

- **Think RTL-first**: only logical CSS properties
  (`padding-inline`, `border-inline-start`, Tailwind `ps-/pe-/ms-/me-/border-s`).
  Never `left`/`right`. Arabic is a first-class language here, not an
  afterthought.
- **Arabic script is never an image**: always real webfont typography
  (Amiri), so shaping/ligatures stay correct. No generated letterforms.
- **No figurative imagery** (people, animals, prophets, mosque photos).
  Visual language is geometry (Khatam/Girih as SVG).
- **No tracking, no ads, no third-party scripts** — that's the site's
  product promise, and it applies to its own implementation too. If
  analytics are ever added: self-hosted Umami only, cookieless, clearly
  disclosed.
- Accessibility is part of the definition of done: skip link,
  `:focus-visible`, `prefers-reduced-motion`, WCAG AA contrast.

## Current honest state

Prayer times are computed locally in `lib/athan-core.ts` — a TypeScript
port of `athan-core-java` (the single source of truth), kept in sync by
reference tests against the Java values (`npm test`, Node's built-in test
runner, no extra dependency). Hijri conversion is computed locally in JS
(`lib/hijri.ts`). Both mirror the Java core; no external prayer-time API is
called anywhere.

The crescent map on `/[locale]/ramadan` is computed locally too:
`lib/crescent.ts` (Meeus sun/moon, Yallop q-test, Odeh criterion; runs in a
Web Worker, `lib/crescent-worker.ts`), tested against Yallop's NAO TN 69
Table 4 and Meeus' worked examples. It is a prediction — copy must never
call it a sighting.

The head of that page is the month as an arc of lights, one per fasting day
(`components/ramadan/month-of-lights.tsx`, state in `lib/ramadan-days.ts`); its
times come from the timetable, its moons from `moonPhaseAt`.

## Start page and developer portal

The start page `/` (formerly the Beit Athar / COMPUTE prototype, which now
only redirects) is the "tree under the moon" page: `app/[locale]/page.tsx`,
components in `components/lp/`, styles in `components/lp/lp.css`
(`.lp-v2` palette, one `--lp-accent`), texts in `lib/landing-copy.ts` and
`lib/lp-copy.ts` (handwritten per language, no machine translation; keep
chapter names plain — no poetic metaphors). Server constants (locales,
`isRtl`) must never live in a `"use client"` file. Session notes:
`docs/memory-beit-athar.md`.

- **The lights** (`components/light/`): one WebGL 2 canvas per page. The swarm
  gathers to the Ramadan lantern, goes on to the moon, grows into the olive
  tree, gathers into the chapters' pictures and the eight-fold pattern, and
  ends as the tree at the waterline. The forms are pure geometry
  (`lib/light-kit.ts`, `light-forms.ts`, `light-lantern.ts`, `light-water.ts`),
  grown in `forms-worker.ts`; after changing them run
  `node scripts/render-light.mjs` (stills for reduced motion, no WebGL, no JS).
  In the same context: `lantern-pass.ts` (the solid lantern; its sparks write the days to Ramadan and fly on to the moon, `Mode.Count` in `light-engine.ts`, digits in `lib/lantern-number.ts`), `tree-pass.ts` (wood
  and blossoms of both trees in the app's colours, tonight's moon behind the first;
  its shape comes from the same functions, `lib/light-tree-body.ts`) and
  `backdrop-pass.ts` (the pattern it throws, the water of the feelings). The
  web's lantern is its own; the app's lives in `mobile/`.
  Where it gathers is marked with `data-light` in the markup. Limits:
  no letterforms, no figures; text blocks are quiet zones, and Qur'an, du'a
  and the names of Allah (`DARK` in `swarm-home.ts`) stay free of lights.
- **The tree's stage** (`components/lp/tree-stage.tsx`): the tree grows there, then
  moves beside the chapters; the part of the chapter being read glows, a tap sends
  light through it. No counting: tasbih belongs to the app. Its still images come
  from the live page: `scripts/capture-trees.js`.
- **Trees together** (`components/light/grove.ts`): "Take part" shows two trees whose
  light meets in the roots until a third grows between them; the three ways to help
  answer in the picture. The page closes with a grove under tonight's moon. All are the
  one tree of `tree-pass.ts`, drawn again; the lights between them are `Mode.Bond`.
- **Preview a build:** stop the local server before `npm run build`. A running one
  writes old pages into the new build (missing scripts, empty "two books").
- **Chapter scenes** (`components/lp/scenes/`, texts in `lib/scene-copy.ts`): every
  chapter has one, and it shows something true: the globe with the cities' own time
  and the great circle to Makkah from each (`components/globe-cities.tsx`; the Earth
  stands to the sun, only the camera moves), the sun's day with the shadow that
  sets the prayer times, the moon's orbit, windows on the site's features, two
  olive branches that grow together, the words "Read. Pray. Pass it on." whose letters open onto a picture, the Hijri year
  around the sphere, an API answer worked out in the browser. The visitor's own moon
  (a birthday) is part of the orbit, not a section. The wheel must not sit in a `Reveal` (a quiet
  zone for the lights).
- **The prayer's moment** (`components/lp/prayer-moment.tsx`, start page): ten seconds of light when the countdown
  reaches a prayer and at its iqama (the usual minutes, said as such). Picture and times: `lib/prayer-moment.ts`, the same
  file as in the app (`mobile/src/lib`) — change both. Preview: `?ramadan=2027-02-20T17:31`, development builds only.
- **No position without a tap:** the page never asks for the location by itself; times
  start from the time zone (`lib/timezones.ts`), only "use my location" asks.
- **Safari on the iPhone:** check it in the simulator before a release. `mix-blend-mode`
  on a canvas inside a transformed box fails there; use a mask instead.
- **Painted pictures** (`components/lp/scenes/painter.ts`, `scene.tsx`): one WebGL 2
  context for all windows, words and verses, copied onto 2D canvases; the scenes are
  GLSL in `window-scenes.ts` and share the app's helpers. The places of the feelings in
  that window come from `lib/emotion-map.ts` (tall). Their stills
  (`public/light/window-*.webp`, `act-*.webp`) are frames of those canvases.
- **Two books** (`components/lp/signs/`): the app's deck of cards; the seed and the
  approved database rows come with the page (`signs.ts`), the picture of each verse
  comes from the app (`scenes.ts`, generated by `scripts/sync-day-duas.mjs`; stills:
  `node scripts/day-duas-scenes.mjs stills 36:38 …`). A verse moves only when the
  reader turns or swipes the card.
- **Site or app:** what works on the site is listed in `lib/landing-copy.ts`
  (`what`), what needs the phone in `lib/app-copy.ts` (`band.only`). Never list a
  feature that neither has.
- **Preview a date:** `?ramadan=2027-02-20` (or `…T17:31`) on `/` and
  `/ramadan`, development builds only (`lib/visitor-now.ts`).
- **Media:** record the licence of every image in `public/light/CREDITS.md`;
  do not add third-party media without one.
- **Developer portal** (`app/[locale]/developers`): English-only reference
  driven by `lib/api-reference.ts` — add an endpoint there and the index,
  panel, code samples and (for GET endpoints) the playground tab follow
  (`components/api-playground.tsx`). When the API (`../api`) changes, update
  the spec in the same change.
- **Feelings:** `lib/emotion-map.ts` (names, order, sides after Amin Sabry; a
  motion family per feeling, which is our own reading and labelled as such),
  `components/lp/feelings.tsx`, `components/light/feeling-motion.ts` (what
  light and water do per family). After changing the lists:
  `node scripts/place-feelings.mjs`. `DEEPER_URL` is the link under the
  tree to emotion.zoubicloud.com (own repo `emotionen`; English only).
- **Du'as through the day** (`components/lp/day-duas/`): texts, times and the 73
  drawn scenes come from the app and are never edited here. After a change in
  `../mobile` run `node scripts/sync-day-duas.mjs`, then
  `node scripts/day-duas-scenes.mjs check` and `… stills`. `?day=night` shows
  another time (development builds only).
- **App page** (`app/[locale]/app`, `components/app/`): one phone, five real
  screenshots; what leaves the screen is drawn at its position in the
  screenshot (`components/app/stage/screens.ts`). New screenshots:
  `components/app/tools/shots.mjs`, then new positions and
  `components/app/tools/stills.mjs`. When Apple releases a version, set
  `APP_VERSION_LIVE` in `lib/app-copy.ts`; the "from version …" notes go away.

## Languages

EN / DE / AR / PL / TR (`lib/i18n.ts`) — copy lives in `lib/dictionaries.ts` and the
`lib/*-copy.ts` files, locale routing via `app/[locale]`. Polish and Turkish follow the app's
wording (`mobile/src/lib/i18n.ts`): Hijri months in `lib/hijri-names.ts`, numbers and percent in
`lib/format.ts`; Qur'an verses only as the app carries them (`data/quran/app-editions.json`,
from `scripts/sync-day-duas.mjs`), and the app page shows the English captures.

## APM (Agent Package Manager)

Project-local skills/agents/commands are managed via `apm.yaml`
(registry source: `~/Development/harness/registry/`).
- `apm install --local` — installs the packages listed in `apm.yaml`
- `apm status --local` — checks install state against the registry
