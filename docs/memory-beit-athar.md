# Startseite „Baum unter dem Mond“ (Stand 22.10.2026)

Die frühere Beit-Athar-/COMPUTE-Startseite wurde durch „Baum unter dem Mond“
ersetzt; `/[locale]/beit-athar` leitet auf `/` um, die Varianten `/1 /2 /3`
leiten ebenfalls auf `/`. Live auf openathar.org.

- Seite: `app/[locale]/page.tsx`. Komponenten: `components/lp/`
  (`shell`, `tree-grow`, `olive-tree`, `moon-stage`, `moon-faces`,
  `feelings`). Styles: `components/lp/lp.css` (Palette `.lp-v2`, eine
  Akzentvariable `--lp-accent`).
- Texte von Hand je Sprache: `lib/landing-copy.ts` (Inhalte), `lib/lp-copy.ts`
  (Kapitel, Gefühle). Kapitelnamen sachlich halten (Rechnen,
  Funktionen, Idee, Kalender, API, Mitmachen).
- Baum-Bühne (25.12.2026): `components/lp/tree-stage.tsx`, Holz und Blüten in
  `components/light/tree-pass.ts`, auch für den Baum der Gefühle.
- Baum und Kapitelbilder: eigener Lichterschwarm (`components/light/`, Formen in
  `lib/light-forms.ts`), Standbilder aus `scripts/render-light.mjs`. Die
  Template-Medien mit ungeklärter Lizenz sind entfernt.
- Datum ausprobieren: `?ramadan=JJJJ-MM-TT`, nur im Entwicklungs-Build.
- Gefühle: 133 nach Amin Sabry (`lib/emotion-map.ts`), Baum an der Wasserlinie
  (`components/lp/feelings.tsx`), Bewegung je Familie (`feeling-motion.ts`).
- Laterne: eigene Geometrie und eigener Shader der Website (`lantern-pass.ts`),
  nicht mehr die Kopie aus der App.
- Developer-Portal: gleiche Optik (`.dev-lp`), Link im Header der Startseite;
  Referenz aus `lib/api-reference.ts`.
- Falle: Server-Konstanten nie in eine `"use client"`-Datei (RSC).
