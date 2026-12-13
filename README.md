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
└── assets/
    ├── favicon/                SVG plus the two PNGs rasterized from it
    ├── img/                    Portrait webp, 640 by 800, sampled into the hero canvas
    ├── css/
    │   ├── tokens.css          Every custom property, both themes
    │   ├── base.css            Reset, type, links, focus, selection, skip link, i18n pending
    │   ├── layout.css          Container, header rows, module grid and label, footer
    │   ├── components/         One file per block: button, tag, code, header, portrait,
    │   │                       timeline, log, list, card, palette, toast
    │   └── sections.css        Per-module layout: hero, about, stack, music, japan, contact
    └── js/
        ├── main.js             Boot order and palette actions
        ├── lang.js             Detect result, persist, apply, switch; t() and localize()
        ├── theme.js            Toggle, persist, follow system
        ├── modules.js          Registry from section[data-module], nav, active module
        ├── content.js          Renders data files into templates
        ├── palette.js          Dialog, keyboard, rendering
        ├── search.js           normalize() and rank(), pure
        ├── sampling.js         samplePortrait(): image pixels to ink-density characters, pure
        ├── motion.js           Particle intro, spring and pointer repulsion, no DOM
        ├── portrait.js         Hero canvas: draws, sizes, themes, sleeps when settled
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
3. Run `npm run check`. It names every missing piece.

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

## Check

```sh
npm run check
```

Errors fail the check: broken ids, missing translations, email addresses, placeholder links, missing files. Warnings do not fail it. They list every flagged draft or suggestion, every playlist without a link, and any logic file over 150 lines. The deploy runs the check first.

## Deploy

In the repo settings, set Pages to Source: GitHub Actions. Then push to `main`. The workflow checks, stages `index.html` and `assets/`, and deploys. Nothing else is served.

## Storage keys

`theme` and `lang` in `localStorage`. The inline boot script in `index.html` and the JS modules both read them. `?lang=` in the URL overrides `lang` and is never stored.
