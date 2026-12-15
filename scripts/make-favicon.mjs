// Builds the favicons and the header logo from the mascot's pixel data. No dependencies.
// Run from the repo root after editing assets/js/data/mascot.js or the --neko-* tokens: node scripts/make-favicon.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { crc32, deflateSync } from "node:zlib";

const ROOT = join(import.meta.dirname, "..");
const { FRAMES, PALETTE_KEYS } = await import(pathToFileURL(join(ROOT, "assets/js/data/mascot.js")));
const HEAD = { x: 9, y: 1, width: 13, height: 12 };
const CUP = 2;
const LOGO = { ...HEAD, x: HEAD.x - CUP, width: HEAD.width + 2 * CUP };
const SIT_DROP = 2;
const ICON_GRID = 16;
const MARKERS = { start: "<!-- neko:start -->", end: "<!-- neko:end -->" };

function themeColors(theme) {
  const css = readFileSync(join(ROOT, "assets/css/tokens.css"), "utf8");
  const block = theme === "dark" ? css.match(/:root\[data-theme="dark"\]\s*{([^}]*)}/)[1] : css.match(/:root\s*{([^}]*)}/)[1];
  const read = (name) => block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))[1].toLowerCase();
  return { bg: read("--bg"), ...Object.fromEntries(Object.entries(PALETTE_KEYS).map(([key, name]) => [key, read(name)])) };
}

const crop = (frame, { x, y, width, height }) => frame.slice(y, y + height).map((row) => row.slice(x, x + width));
const pad = (grid) => grid.map((row) => ".".repeat(CUP) + row + ".".repeat(CUP));

// The headphones are every pixel where the sit frame's head, lifted back up, differs from the idle head.
function phonesLayer() {
  const idle = pad(crop(FRAMES.idle[0], HEAD));
  const sit = crop(FRAMES.sit[0], { ...LOGO, y: LOGO.y + SIT_DROP });
  return sit.map((row, r) => [...row].map((ch, c) => (ch !== idle[r][c] && ch !== "." ? ch : ".")).join(""));
}

// One path per palette key, built from horizontal runs, so each color is one element.
function paths(grid, offsetX = 0, offsetY = 0, classOf = (key) => key) {
  const runs = {};
  grid.forEach((row, y) => {
    for (const match of row.matchAll(/([^.])\1*/g)) {
      const width = match[0].length;
      (runs[match[1]] ??= []).push(`M${match.index + offsetX} ${y + offsetY}h${width}v1h-${width}z`);
    }
  });
  return Object.entries(runs).map(([key, d]) => `<path class="${classOf(key)}" d="${d.join("")}"/>`);
}

function faviconSvg() {
  const [light, dark] = [themeColors("light"), themeColors("dark")];
  const rules = (colors) => Object.keys(PALETTE_KEYS).map((key) => `.${key}{fill:${colors[key]}}`).join("");
  const offsetX = Math.floor((ICON_GRID - HEAD.width + 1) / 2);
  const offsetY = Math.floor((ICON_GRID - HEAD.height) / 2);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ICON_GRID} ${ICON_GRID}" shape-rendering="crispEdges">`,
    `<style>${rules(light)}@media (prefers-color-scheme: dark){${rules(dark)}}</style>`,
    ...paths(crop(FRAMES.idle[0], HEAD), offsetX, offsetY),
    "</svg>",
    "",
  ].join("\n");
}

function logoSvg() {
  const classOf = (key) => `neko__${key}`;
  const head = paths(pad(crop(FRAMES.idle[0], HEAD)), 0, 0, classOf).join("");
  const phones = paths(phonesLayer(), 0, 0, classOf).join("");
  return `<svg class="neko" viewBox="0 0 ${LOGO.width} ${LOGO.height}" width="${LOGO.width * 2}" height="${LOGO.height * 2}" shape-rendering="crispEdges" aria-hidden="true"><g id="neko-head">${head}</g><g class="neko__phones">${phones}</g></svg>`;
}

function png(size, scale, grid, colors, offset, background) {
  const pixels = Buffer.alloc(size * size * 4);
  const fill = (x0, y0, width, height, hex, alpha = 255) => {
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    for (let y = y0; y < y0 + height; y++) for (let x = x0; x < x0 + width; x++) pixels.set([...rgb, alpha], (y * size + x) * 4);
  };
  if (background) fill(0, 0, size, size, background);
  grid.forEach((row, y) => [...row].forEach((key, x) => key !== "." && fill(offset.x + x * scale, offset.y + y * scale, scale, scale, colors[key])));
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const frame = Buffer.alloc(8 + data.length + 4);
    frame.writeUInt32BE(data.length, 0);
    body.copy(frame, 4);
    frame.writeUInt32BE(crc32(body), 8 + data.length);
    return frame;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6], 8);
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++) pixels.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([signature, chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

function writeLogo(markup) {
  const path = join(ROOT, "index.html");
  const html = readFileSync(path, "utf8");
  const pattern = new RegExp(`${MARKERS.start}[\\s\\S]*?${MARKERS.end}`);
  if (!pattern.test(html)) throw new Error(`index.html needs ${MARKERS.start} and ${MARKERS.end} inside .brand`);
  writeFileSync(path, html.replace(pattern, `${MARKERS.start}${markup}${MARKERS.end}`));
}

const head = crop(FRAMES.idle[0], HEAD);
const light = themeColors("light");
const centered = (scale, size) => ({ x: Math.floor((size - HEAD.width * scale) / 2), y: Math.floor((size - HEAD.height * scale) / 2) });
writeFileSync(join(ROOT, "assets/favicon/favicon.svg"), faviconSvg());
writeFileSync(join(ROOT, "assets/favicon/favicon-32.png"), png(32, 2, head, light, centered(2, 32)));
writeFileSync(join(ROOT, "assets/favicon/apple-touch-icon.png"), png(180, 10, head, light, centered(10, 180), light.bg));
writeLogo(logoSvg());
console.log("wrote favicon.svg, favicon-32.png, apple-touch-icon.png and the header logo");
