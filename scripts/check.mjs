import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(import.meta.dirname, "..");
const MAX_LOGIC_LINES = 150;
const PLACEHOLDER = /^#$|todo|example\.com|placeholder/i;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|mailto:/;
const MODULE_ID = /^[a-z][a-z0-9-]*$/;

const errors = [];
const warnings = [];
const error = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

const read = (path) => readFileSync(join(ROOT, path), "utf8");
const collapse = (text) => text.replace(/\s+/g, " ").trim();

function listFiles(dir, extensions) {
  return readdirSync(join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && extensions.some((extension) => entry.name.endsWith(extension)))
    .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)));
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, name, value]) => [name, value ?? ""]));
}

async function importDefault(path) {
  return (await import(pathToFileURL(join(ROOT, path)))).default;
}

function* walk(value, path = "") {
  if (value === null || typeof value !== "object") return;
  yield [value, path];
  for (const [key, child] of Object.entries(value)) yield* walk(child, `${path}.${key}`);
}

const itemName = (item) => {
  const name = item.name ?? item.title ?? item.text ?? "(unnamed)";
  return typeof name === "string" ? name : name.en;
};

function checkModules(html) {
  const ids = new Set();
  for (const [tag] of html.matchAll(/<section\b[^>]*\bdata-module\b[^>]*>/g)) {
    const attr = attributes(tag);
    const id = attr.id ?? "";
    const where = `section "${id || tag.slice(0, 40)}"`;
    if (!MODULE_ID.test(id)) error(`${where}: id must match ${MODULE_ID}`);
    if (ids.has(id)) error(`${where}: duplicate module id`);
    ids.add(id);
    if (!attr["data-keywords"]) error(`${where}: data-keywords is empty`);
    if (!attr["data-desc"]) error(`${where}: data-desc is empty`);
    if (attr["data-i18n-attr"] !== `data-desc:module.${id}.desc`) error(`${where}: data-i18n-attr must be "data-desc:module.${id}.desc"`);
    if (attr["aria-labelledby"] !== `${id}-heading`) error(`${where}: aria-labelledby must be "${id}-heading"`);
    if (!html.includes(`id="${id}-heading"`)) error(`${where}: missing id="${id}-heading"`);
    if (!html.includes(`data-i18n="module.${id}.title"`)) error(`${where}: missing data-i18n="module.${id}.title"`);
  }
  return [...ids];
}

function checkDictionaries(langs, dictionaries) {
  const [first, ...rest] = langs;
  const reference = Object.keys(dictionaries[first] ?? {});
  for (const code of langs) {
    for (const [key, value] of Object.entries(dictionaries[code] ?? {})) {
      if (!value) error(`i18n/${code}.js: "${key}" is empty`);
    }
  }
  for (const code of rest) {
    const keys = Object.keys(dictionaries[code] ?? {});
    for (const key of reference.filter((item) => !keys.includes(item))) error(`i18n/${code}.js: missing key "${key}"`);
    for (const key of keys.filter((item) => !reference.includes(item))) error(`i18n/${code}.js: extra key "${key}"`);
  }
}

function checkI18nUsage(html, ids, langs, dictionaries) {
  const used = new Set(ids.flatMap((id) => [`module.${id}.title`, `module.${id}.desc`]));
  for (const [, tag, name, inner] of html.matchAll(/<(\w+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
    used.add(name);
    if (inner.includes("<")) error(`data-i18n="${name}": element must hold plain text only`);
    else if (dictionaries[langs[0]]?.[name] !== undefined && collapse(inner) !== dictionaries[langs[0]][name]) {
      error(`data-i18n="${name}": index.html text differs from ${langs[0]}.js`);
    }
  }
  for (const [, pairs] of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of pairs.split(" ")) used.add(pair.split(":")[1]);
  }
  for (const code of langs) {
    for (const key of used) {
      if (!(key in (dictionaries[code] ?? {}))) error(`i18n/${code}.js: missing key "${key}" used in index.html`);
    }
  }
}

function checkData(data, langs) {
  for (const [file, constants] of Object.entries(data)) {
    for (const [name, value] of Object.entries(constants)) {
      for (const [object, path] of walk(value, name)) {
        const isPair = Object.keys(object).some((key) => langs.includes(key));
        for (const code of isPair ? langs : []) {
          if (typeof object[code] !== "string" || !object[code]) error(`${file}: ${path} is missing a non-empty "${code}"`);
        }
        if (object.flag) warn(`${file}: ${itemName(object)} is flagged "${object.flag}"`);
        if ("url" in object && object.url === null && file.endsWith("music.js")) warn(`${file}: playlist "${itemName(object)}" has no url`);
        if (typeof object.url === "string" && PLACEHOLDER.test(object.url)) error(`${file}: ${path}.url is a placeholder`);
      }
    }
  }
}

function checkReferences(html) {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, attribute, value] of html.matchAll(/\s(href|src|srcset)="([^"]*)"/g)) {
    const targets = attribute === "srcset" ? value.split(",").map((part) => part.trim().split(/\s+/)[0]) : [value];
    for (const target of targets) {
      if (PLACEHOLDER.test(target)) error(`${attribute}="${target}" is a placeholder`);
      else if (target.startsWith("#")) {
        if (!ids.has(target.slice(1))) error(`${attribute}="${target}" points to a missing id`);
      } else if (target.startsWith("/")) error(`${attribute}="${target}" must be relative`);
      else if (!/^(https?:|data:)/.test(target) && !existsSync(join(ROOT, target.split(/[?#]/)[0]))) {
        error(`${attribute}="${target}" does not exist on disk`);
      }
    }
  }
}

function checkGithubLink(html, data) {
  const expected = data["contact.js"].LINKS.find((link) => link.id === "github")?.url;
  const urls = [...html.matchAll(/href="(https:\/\/github\.com\/[^"]*)"/g)].map((match) => match[1]);
  if (!expected) error("data/contact.js: missing the github link");
  for (const url of urls) if (url !== expected) error(`index.html: GitHub link "${url}" differs from contact.js`);
}

function checkEmails() {
  const files = ["index.html", ...listFiles("assets", [".html", ".css", ".js", ".svg"])];
  for (const file of files) if (EMAIL.test(read(file))) error(`${file}: contains an email address or mailto:`);
}

async function checkMascot() {
  const { FRAMES, PALETTE_KEYS } = await import(pathToFileURL(join(ROOT, "assets/js/data/mascot.js")));
  const tokens = read("assets/css/tokens.css");
  for (const name of Object.values(PALETTE_KEYS)) if (!tokens.includes(`${name}:`)) error(`mascot: ${name} is not defined in tokens.css`);
  for (const [pose, frames] of Object.entries(FRAMES)) {
    frames.forEach((frame, index) => {
      const where = `mascot: ${pose}[${index}]`;
      if (frame.length !== 24) error(`${where} has ${frame.length} rows, needs 24`);
      frame.forEach((row, y) => {
        if (row.length !== 24) error(`${where} row ${y} has ${row.length} pixels, needs 24`);
        for (const key of row) if (key !== "." && !(key in PALETTE_KEYS)) error(`${where} row ${y} uses unknown key "${key}"`);
      });
    });
  }
}

// The tour builds one room per module, so its data must name real module ids, props and colors.
function checkWorld(ids, world) {
  if (!world) return error("assets/js/data/world.js does not exist");
  for (const [id, prop] of Object.entries(world.PLACES)) {
    if (!ids.includes(id)) error(`data/world.js: PLACES.${id} is not a module id in index.html`);
    if (!world.PROPS[prop]) error(`data/world.js: PLACES.${id} names a missing prop "${prop}"`);
  }
  for (const id of ids.filter((item) => !(item in world.PLACES))) warn(`data/world.js: module "${id}" has no room, so the tour shows a sign`);
  for (const [name, prop] of Object.entries(world.PROPS)) {
    for (const rect of prop.rects) if (!(rect[4] in world.COLORS)) error(`data/world.js: prop "${name}" uses unknown color "${rect[4]}"`);
  }
  if (world.CUP && !(world.CUP.place in world.PLACES)) error(`data/world.js: CUP.place "${world.CUP.place}" is not in PLACES`);
}

// Keys passed to t() as a string literal must exist in every dictionary. Keys built at runtime are not checked.
function checkScriptKeys(langs, dictionaries) {
  for (const file of listFiles("assets/js", [".js"]).filter((item) => !item.includes("/data/"))) {
    for (const [, key] of read(file).matchAll(/\bt\("([^"]+)"/g)) {
      for (const code of langs) if (!(key in (dictionaries[code] ?? {}))) error(`${file}: t("${key}") is missing from i18n/${code}.js`);
    }
  }
}

function checkLogicFileSize() {
  const logicFiles = [...listFiles("assets/css", [".css"]), ...listFiles("assets/js", [".js"])].filter((file) => !file.includes("/data/"));
  for (const file of logicFiles) {
    const lines = read(file).split("\n").length - 1;
    if (lines > MAX_LOGIC_LINES) warn(`${file}: ${lines} lines, aim for ${MAX_LOGIC_LINES} or fewer`);
  }
}

async function main() {
  const html = read("index.html");
  const langs = html.match(/data-langs="([^"]+)"/)[1].split(" ");
  const dictionaries = {};
  for (const code of langs) {
    const path = `assets/js/data/i18n/${code}.js`;
    if (existsSync(join(ROOT, path))) dictionaries[code] = await importDefault(path);
    else error(`${path} does not exist`);
  }
  const data = {};
  for (const path of listFiles("assets/js/data", [".js"]).filter((file) => !file.includes("/i18n/"))) {
    data[path.split("/").pop()] = await import(pathToFileURL(join(ROOT, path)));
  }

  const ids = checkModules(html);
  checkDictionaries(langs, dictionaries);
  checkI18nUsage(html, ids, langs, dictionaries);
  checkScriptKeys(langs, dictionaries);
  checkData(data, langs);
  checkWorld(ids, data["world.js"]);
  checkReferences(html);
  checkGithubLink(html, data);
  checkEmails();
  await checkMascot();
  checkLogicFileSize();

  for (const message of errors) console.log(`error: ${message}`);
  for (const message of warnings) console.log(`warn: ${message}`);
  console.log(`${errors.length} errors, ${warnings.length} warnings`);
  process.exit(errors.length > 0 ? 1 : 0);
}

await main();
