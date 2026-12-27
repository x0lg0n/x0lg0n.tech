/**
 * The footer crew: cut-out sticker art living on the giant X0LG0N wordmark
 * at the very bottom of every page, over the flickering-grid band.
 *
 * `src` points at the trimmed WebP exports in `public/images/stickers/cut/`.
 * The multi-megabyte originals in `public/images/stickers/` are source art
 * and are never shipped — re-run the flood-fill cut pass if the set changes.
 *
 * Index parity drives placement (see `footer-wordmark.tsx`): odd indices make
 * up the front crowd standing on the baseline, even 0–10 take the cap line of
 * each letter, and even 12–18 peek from behind the glyphs — every sticker
 * appears exactly once.
 */
export interface Sticker {
  /** Display name; the art itself is decorative (alt=""). */
  name: string;
  /** Public path to the cut-out file. */
  src: string;
}

export const STICKERS: Sticker[] = [
  { name: "Akaza", src: "/images/stickers/cut/akaza.webp" },
  {
    name: "Armored Manga Warrior",
    src: "/images/stickers/cut/armored-manga-warrior-sticker.webp",
  },
  { name: "Baki Hanma", src: "/images/stickers/cut/baki-hanma.webp" },
  { name: "Beauty", src: "/images/stickers/cut/beauty.webp" },
  { name: "Berserk", src: "/images/stickers/cut/berserk.webp" },
  {
    name: "Defiant Ink Wing",
    src: "/images/stickers/cut/defiant-ink-wing-manga-sticker.webp",
  },
  { name: "Eren", src: "/images/stickers/cut/eren.webp" },
  { name: "Esdeath", src: "/images/stickers/cut/esdeath.webp" },
  { name: "Gojo Satoru", src: "/images/stickers/cut/gojo-satoru.webp" },
  { name: "Levi", src: "/images/stickers/cut/levi.webp" },
  { name: "Madara Uchiha", src: "/images/stickers/cut/madara-uchiha.webp" },
  { name: "Maki", src: "/images/stickers/cut/maki.webp" },
  {
    name: "Pain with Rinnegan",
    src: "/images/stickers/cut/manga-pain-sticker-with-rinnegan.webp",
  },
  {
    name: "Confident Portrait",
    src: "/images/stickers/cut/manga-style-confident-portrait-sticker.webp",
  },
  { name: "Muzan", src: "/images/stickers/cut/muzan.webp" },
  { name: "Pain", src: "/images/stickers/cut/pain.webp" },
  { name: "Serene Windblown", src: "/images/stickers/cut/serene-windblown.webp" },
  {
    name: "Smiling Scarred Portrait",
    src: "/images/stickers/cut/smiling-scarred-manga-portrait.webp",
  },
  { name: "Toji Fushiguro", src: "/images/stickers/cut/toji-fushiguro.webp" },
  { name: "Yujiro Hanma", src: "/images/stickers/cut/yujiro-hanma.webp" },
];
