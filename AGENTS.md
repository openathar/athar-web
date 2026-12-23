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

- **The lights** (`components/light/`): one swarm (one WebGL 2 canvas per
  page) goes from the Ramadan lantern to the moon, grows into the olive tree
  and gathers into the chapters' pictures. The forms are pure geometry in
  `lib/light-forms.ts`; after changing them run
  `node scripts/render-light.mjs` (stills for reduced motion, no WebGL, no JS).
  Where it gathers is marked with `data-light` in the markup. Limits:
  no letterforms, no figures; text blocks are quiet zones, and Qur'an, du'a
  and the names of Allah (`DARK` in `swarm-home.ts`) stay free of lights.
- **Preview a date:** `?ramadan=2027-02-20` (or `…T17:31`) on `/` and
  `/ramadan`, development builds only (`lib/visitor-now.ts`).
- **Media:** record the licence of every image in `public/light/CREDITS.md`;
  do not add third-party media without one.
- **Developer portal** (`app/[locale]/developers`): English-only reference
  driven by `lib/api-reference.ts` — add an endpoint there and the index,
  panel, code samples and (for GET endpoints) the playground tab follow
  (`components/api-playground.tsx`). When the API (`../api`) changes, update
  the spec in the same change.
- Emotion map: `lib/emotion-map.ts` (data, handwritten names) +
  `components/lp/emotion-tree.tsx`.

## Languages

DE / EN / AR — copy lives in `lib/dictionaries.ts`, locale routing via
`app/[locale]`.

## APM (Agent Package Manager)

Project-local skills/agents/commands are managed via `apm.yaml`
(registry source: `~/Development/harness/registry/`).
- `apm install --local` — installs the packages listed in `apm.yaml`
- `apm status --local` — checks install state against the registry
