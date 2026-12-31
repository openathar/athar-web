/**
 * Drei Stimmen, bewusst getrennt:
 *   Offenbartes  — Quran-Text (Amiri Quran, eigens dafuer entworfen)
 *   Menschliches — Überschriften, Prosa (Plus Jakarta Sans; auf /ar Amiri und IBM Plex Sans Arabic)
 *   Maschinelles — Berechnung, Daten, Meta (JetBrains Mono)
 *
 * Amiri statt einer geometrischen Kufi: Die Texte sind vollvokalisiert, und Kufi-Schnitte setzen Tashkil eng und
 * unsauber.
 *
 * Die Schriften selbst stehen in app/fonts.css, die Dateien in public/fonts. Hier steht nur, was JEDE Seite sofort
 * braucht und deshalb vorgeladen wird. latin-ext (Polnisch, Tuerkisch) und die arabischen Schnitte gehoeren nicht
 * hinein: Sie wuerden sonst jedem Besucher vorab geschickt.
 */
export const PRELOAD_FONTS = [
  "/fonts/plus-jakarta-sans-latin.cd8db90c.woff2",
  "/fonts/plus-jakarta-sans-latin-italic.f7f3c763.woff2",
  "/fonts/jetbrains-mono-latin.2c32b9b3.woff2",
  "/fonts/amiri-quran-arabic.9b208435.woff2",
] as const;
