# Dixon Marino

A bilingual (English and Spanish) personal site with no build step and no dependencies. Live at `https://dixon07marino.github.io/`.

## Structure

```
/
├── index.html                  Markup, static English copy, templates, inline boot script
├── README.md
├── package.json                Only holds the `check` script
├── .github/workflows/pages.yml Check, stage, deploy
├── scripts/check.mjs           Content and consistency check
├── scripts/make-favicon.mjs    Favicons and the header logo, drawn from the mascot's pixels
└── assets/
    ├── fonts/                  JetBrains Mono 2.304 subset (woff2) and its OFL.txt
    ├── favicon/                SVG plus the two PNGs, all written by scripts/make-favicon.mjs
    ├── img/                    Portrait webp, 640 by 800, sampled into the hero canvas
    ├── css/
    │   ├── tokens.css          Font faces, every custom property, both themes
    │   ├── base.css            Reset, type, links, focus, selection, skip link, i18n pending
    │   ├── layout.css          Container, header rows, module grid and label, footer
    │   ├── components/         One file per block: button, tag, code, header, neko, portrait,
    │   │                       scenery, timeline, log, list, card, palette, toast
    │   └── sections.css        Per-module layout: hero, about, stack, music, japan, contact
    └── js/
        ├── main.js             Boot order and palette actions
        ├── lang.js             Detect result, persist, apply, switch; t() and localize()
        ├── theme.js            Toggle, persist, follow system
        ├── modules.js          Registry from section[data-module], nav, active module
        ├── content.js          Renders data files into templates
        ├── palette.js          Dialog, keyboard, rendering
        ├── search.js           normalize() and rank(), pure
        ├── sampling.js         samplePortrait(): image pixels to characters on a whole-pixel grid, pure
        ├── motion.js           Particle intro, spring and pointer repulsion, no DOM
        ├── portrait.js         Hero canvas: draws, sizes, themes, sleeps when settled
        ├── mascot.js           The cat: frames, colors from tokens, drawFrame(), the hero perch
        ├── cat.js              The cat: perch animations, boards the boat, flies, lands
        ├── flight.js           Side-margin geometry and the smooth follow spring
        ├── ship.js             Draws the cat inside the boat
        ├── game/               The tour game: launch.js is eager, the rest loads when it opens
        ├── toast.js            showToast()
        └── data/               Content that changes often, plus i18n/en.js and es.js
```

## Run locally

ES modules do not load from `file://`. From the repo root:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Add `?lang=es` to see Spanish.

## Edit content

| Content | File | Changes |
| --- | --- | --- |
| Header, hero, About prose and languages, the Work timeline, every module heading and intro, the Lab empty state, footer, palette markup | `index.html` (English) plus `en.js` and `es.js` | Rarely |
| Strings that exist only in JavaScript: palette labels, toasts, theme labels, flags, date words | `en.js` and `es.js` | Rarely |
| Top goals, learning now, using today | `data/stack.js` | Often |
| Learning journal | `data/learning.js` | Often |
| Lab projects | `data/projects.js` | Often |
| Playlists and the "now brewing" line | `data/music.js` | Often |
| Japan and anime lists | `data/japan.js` | Often |
| Links (GitHub) | `data/contact.js` | Rarely |
| Module id, keywords, order | `section[data-module]` in `index.html` | When a module is added |

Each data file starts with a comment that shows one example item. A translatable field is an `{ en, es }` pair. A name that reads the same in every language is a plain string. A placeholder link is `null`, never `"#"`.

Keep employer-internal details off the site. That means no internal product or client names, no internal numbers or metrics, and no details of internal processes or budgets. Naming the employer and public tools is fine.

## Add a module

`section[data-module]` in `index.html` is the only registry. Nav links, palette entries, numbers, and labels all come from it.

1. Copy a `section.module` block and paste it where the module belongs. Replace the old id in its five places. Write `data-keywords` in both languages, and write the content.
2. Add the new keys to `en.js` and `es.js`: `module.<id>.title`, `module.<id>.desc`, `<id>.heading`, and one key per text element.
3. Optional: add a room for the tour in `assets/js/data/world.js` (see Tour game). Without one the tour shows a sign.
4. Run `npm run check`. It names every missing piece.

If the module needs a list that changes often, also add `data/<id>.js`, a `<template>` in `index.html`, and one render function in `content.js`.

## Add a string, add a language

Add a string: write the English in `index.html` with `data-i18n="key"`, then add `key` to both dictionaries. A string used only in JavaScript goes in both dictionaries and is read with `t("key")`. An element with `data-i18n` holds plain text only. A sentence with a link needs a separate key for the link.

Add a language, for example French:

1. Create `assets/js/data/i18n/fr.js` with every key.
2. Add `fr` to `data-langs` on `<html>`.
3. Add an `fr` field to every `{ en, es }` pair in the data files. The check lists each missing one.

Steps 1 and 2 cover the whole interface. Step 3 covers the content, which needs translating either way.

## Keyboard

- `/` opens the command palette.
- `Ctrl+K` toggles it.
- Arrow keys move, `Enter` opens, `Shift+Enter` copies a link to the section, `Esc` closes.
- In the tour, `Esc` closes it and `N` walks to the next room.

## Mascot

The mascot is a hachiware cat: an indigo cap split by a white V, a matcha scarf, and headphones when it sits. Its frames live in `assets/js/data/mascot.js` as 24 strings of 24 characters per frame. `.` is transparent. Every other character is a key in `PALETTE_KEYS`, which names a `--neko-*` token in `tokens.css`, so the cat follows the theme. Poses: `idle` (2 frames), `walk` (4, facing right), `jump`, `fall`, `sit` (2, headphones).

`assets/js/mascot.js` re-exports the frames and adds `readColors()` and `drawFrame()`. Draw at a whole-number scale, or draw at 1x on a small canvas and scale it with `image-rendering: pixelated`.

`assets/js/cat.js` runs the cat. It sits on a perch in the hero, nods, and hops now and then. Click it and it climbs into a boat (`data/ship.js`, same palette keys as the cat) that follows the mouse smoothly. The boat only flies in the empty margins left and right of the content column (`flight.js` measures them), so it never covers text or images. Click the boat or the perch to bring the cat home. With `prefers-reduced-motion`, on touch screens, or when the margins are too narrow, the cat just hops.

After you change a frame or a `--neko-*` color, run this from the repo root. It rewrites the three favicons and the logo between `<!-- neko:start -->` and `<!-- neko:end -->` in `index.html`. It needs only Node.

```sh
node scripts/make-favicon.mjs
```

## Tour game

An optional game: a cat walks down a building with one room per module, and entering a room scrolls to its section. The site works the same without it. Open it from the header, the hero button, the palette ("Play the tour") or `#play`.

- `assets/js/game/launch.js` is the only eager file. It imports `session.js` the first time the game opens, so nothing loads or runs before that.
- `assets/js/game/` holds the world, player physics, input, loop, renderer, scene, HUD and sprites. `sprites.js` draws the cat with `drawFrame()` and `readColors()` from `mascot.js`, so there is one cat and it follows the theme.
- `assets/js/data/world.js` holds the layout, colors (CSS tokens), props and `PLACES`, which maps a module id to a prop.
- A new module needs no game code: its room appears at the next open. To give it a prop, add a `PLACES` row in `world.js`, and a `PROPS` entry if it is new. The check errors on an unknown id, prop or color and warns for a module with no room.
- Strings are `game.*` keys in `en.js` and `es.js`. Run `npm run check` (or `node scripts/check.mjs`) after any change.

## Check

```sh
npm run check
```

Errors fail the check: broken ids, missing translations, email addresses, placeholder links, missing files. Warnings do not fail it. They list every flagged draft or suggestion, every playlist without a link, and any logic file over 150 lines. The deploy runs the check first.

## Font

`assets/fonts/jetbrains-mono.woff2` is JetBrains Mono 2.304 from the official release, under the SIL Open Font License 1.1 (`assets/fonts/OFL.txt`). It is the variable font cut to weights 400 to 700 and to Latin plus Latin Extended, without code ligatures. To rebuild it, run this from the repo root. It works in a temporary folder and copies back only the two files.

```sh
REPO=$PWD WORK=$(mktemp -d)
python3 -m venv "$WORK/venv" && "$WORK/venv/bin/pip" install -q fonttools brotli
cd "$WORK"
curl -LO https://github.com/JetBrains/JetBrainsMono/releases/download/v2.304/JetBrainsMono-2.304.zip
echo "6f6376c6ed2960ea8a963cd7387ec9d76e3f629125bc33d1fdcd7eb7012f7bbf  JetBrainsMono-2.304.zip" | sha256sum -c
unzip -q JetBrainsMono-2.304.zip -d jbm
venv/bin/fonttools varLib.instancer "jbm/fonts/variable/JetBrainsMono[wght].ttf" wght=400:700 -o jbm-400-700.ttf
venv/bin/pyftsubset jbm-400-700.ttf --flavor=woff2 --layout-features=ccmp,locl,mark,mkmk --output-file=jetbrains-mono.woff2 \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD,U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF,U+2190-2199,U+21E7,U+23CE,U+25B6"
mkdir -p "$REPO/assets/fonts"
cp jetbrains-mono.woff2 jbm/OFL.txt "$REPO/assets/fonts/"
cd "$REPO" && rm -rf "$WORK"
```

A glyph outside that list falls back to the system monospace font. Check a new symbol against the font before using it.

## Deploy

In the repo settings, set Pages to Source: GitHub Actions. Then push to `main`. The workflow checks, stages `index.html` and `assets/`, and deploys. Nothing else is served.

## Storage keys

`theme` and `lang` in `localStorage`. The inline boot script in `index.html` and the JS modules both read them. `?lang=` in the URL overrides `lang` and is never stored.
