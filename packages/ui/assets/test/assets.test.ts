// The design's files, read from this package as the program that bundles the interface reads them.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { ASSETS, addressOf, assetFile, COLORS, type ColorName, ICONS, PAIRS } from "../contract.ts";

/** A file's text on one line, so that no test turns on how it is laid out. */
const text = (name: Parameters<typeof assetFile>[0]): string =>
  readFileSync(assetFile(name), "utf8").replace(/\s+/g, " ");
const sheets = ASSETS.filter(({ type }) => type === "text/css").map(({ name }) => text(name));

test("every file listed is in the package, and every file in the package is listed", () => {
  const held = readdirSync(fileURLToPath(new URL("../src/files", import.meta.url)), {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile())
    .map(({ parentPath, name }) => `${parentPath}/${name}`.split("/src/files/")[1]);
  assert.deepEqual(held.sort(), ASSETS.map(({ name }) => name).sort());
});

test("a typeface is one, and the licenses are the open one", () => {
  for (const { name, type } of ASSETS) {
    if (type === "font/woff2") assert.equal(readFileSync(assetFile(name)).subarray(0, 4).toString("latin1"), "wOF2");
    if (type === "text/plain") assert.match(text(name), /SIL OPEN FONT LICENSE/i);
  }
});

// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
test("no file names anything but another of these files", () => {
  const known = new Set(ASSETS.map(({ address }) => address));
  for (const { name, type } of ASSETS) {
    if (type !== "text/css" && type !== "image/svg+xml") continue;
    const named = [...text(name).matchAll(/url\(\s*["']?([^"')]+)|@import\s*["']([^"']+)|\bhref\s*=\s*["']([^"']+)/g)];
    for (const one of named) {
      const at = one[1] ?? one[2] ?? one[3] ?? "";
      assert.ok(known.has(at) || at.startsWith("#"), `${name} names ${at}`);
    }
  }
});

// canon:8r8kdv — The shipped faces cover Latin, extended Latin and Vietnamese; other scripts use the device's own faces
test("each typeface is declared for Latin, extended Latin and Vietnamese, and no file of one is left undeclared", () => {
  const faces = text("faces.css");
  for (const { type, address } of ASSETS) if (type === "font/woff2") assert.ok(faces.includes(address), address);
  for (const family of ["Civicsmith Serif", "Civicsmith Sans", "Civicsmith Mono"]) {
    const own = faces.split("@font-face").filter((face) => face.includes(`"${family}"`));
    for (const range of ["latin-ext-", "vietnamese-", /-(?:4|3|pro)-latin-(?!ext)/])
      assert.ok(own.some((face) => (typeof range === "string" ? face.includes(range) : range.test(face))));
    assert.ok(text("look.css").includes(`"${family}"`));
  }
});

// canon:p3tjv1 — One icon set, drawn for Civicsmith, each icon with one meaning and always beside its word
test("each icon listed is drawn once, and no other", () => {
  const drawn = [...text("icons.svg").matchAll(/<symbol id="i-([^"]+)"/g)].map((one) => one[1]);
  assert.deepEqual(drawn, [...ICONS]);
  assert.equal(new Set(drawn).size, drawn.length);
});

const channel = (value: number): number => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const light = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((at) => channel(Number.parseInt(hex.slice(at, at + 2), 16) / 255)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (one: string, other: string): number => {
  const [dim, bright] = [light(one), light(other)].sort((a, b) => a - b) as [number, number];
  return (bright + 0.05) / (dim + 0.05);
};

// canon:j9rt82 — Every color pairing reaches 4.5 to 1 for text and 3 to 1 for lines and marks, in light and dark, checked whenever the colors change
test("every pair of colors can be read, in both themes", () => {
  for (const theme of ["light", "dark"] as const)
    for (const [kind, least] of [["text", 4.5] as const, ["graphic", 3] as const])
      for (const [front, back] of PAIRS[kind]) {
        const measured = contrast(COLORS[theme][front], COLORS[theme][back]);
        assert.ok(measured >= least, `${theme}: ${front} on ${back} is ${measured.toFixed(2)}`);
      }
});

// canon:yy0dj5 — The dark theme is drawn, not inverted
// canon:va8h7j — Member screens follow the device's light or dark setting, with a choice in settings; the public case follows the reader's
// canon:4vfy8a — Member screens come in light and dark; print and the complete edition are always light
test("the stylesheet holds the colors stated, wherever it sets a theme", () => {
  const look = text("look.css");
  const blocks: readonly (readonly [string, "light" | "dark"])[] = [
    [":root {", "light"],
    ['@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {', "dark"],
    [':root[data-theme="dark"], .cs[data-theme="dark"] {', "dark"],
    ['.cs[data-theme="light"] {', "light"],
    [":root:root, :root:root[data-theme] {", "light"],
  ];
  for (const [opens, theme] of blocks) {
    const from = look.indexOf(opens);
    assert.notEqual(from, -1, opens);
    const block = look.slice(from + opens.length, look.indexOf("}", from));
    const set = Object.fromEntries(
      [...block.matchAll(/--c-([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((c) => [c[1], c[2]?.toLowerCase()]),
    );
    const stated = Object.entries(COLORS[theme]).map(([name, value]) => [name, value.toLowerCase()]);
    assert.deepEqual(set, Object.fromEntries(stated), opens);
  }
  assert.ok(look.lastIndexOf("@media print") < look.indexOf(":root:root, :root:root[data-theme] {"));
});

// canon:nwyr3e — The color roles
test("no sheet uses a color that is not stated, or writes one of its own", () => {
  for (const sheet of sheets) {
    for (const [, name] of sheet.matchAll(/var\(--c-([\w-]+)/g)) assert.ok((name as ColorName) in COLORS.light, name);
    const rules = sheet.replace(/--c-[\w-]+:\s*#[0-9A-Fa-f]{6};/g, "");
    assert.doesNotMatch(rules, /#[0-9A-Fa-f]{3,8}\b(?![\w-]*\s*\{)/);
  }
});

// canon:xf3h5z — The type scale, from 44 pixels at the head of a published case to 13 for marks and labels
test("nothing is set smaller than 13 pixels", () => {
  for (const sheet of sheets)
    for (const [whole, size] of sheet.matchAll(/font(?:-size)?:[^;}]*?\b(\d+(?:\.\d+)?)px/g))
      assert.ok(Number(size) >= 13, whole);
});

// canon:q9xejs — Corners are near-square, and there are no rounded pills
// canon:vqx3nz — Lines before shadows: only a dialog, a menu and the hold strip cast a shadow
test("corners are near-square, and only what is lifted above the work casts a shadow", () => {
  for (const sheet of sheets) {
    for (const [, corner] of sheet.matchAll(/border-radius:\s*([^;}]+)/g))
      assert.match(corner ?? "", /^(?:var\(--r-[01]\)|0|[12]px(?: [012](?:px)?)*|50%)\s*$/);
    for (const [, selector, body] of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (body?.includes("var(--shadow-float)")) assert.match(selector ?? "", /cs-dialog|mk-menu|cs-hold/);
      else assert.doesNotMatch(body ?? "", /box-shadow:(?!\s*(?:inset|none|0 0 0))/, selector);
  }
});

// canon:q5wym0 — Changes of state take a tenth to a fifth of a second; only the wizard's ring moves, and nothing moves when reduced motion is set
test("with reduced motion set, nothing moves", () => {
  const look = text("look.css");
  assert.match(look, /prefers-reduced-motion: reduce\) \{ :root \{ --d-1: 0ms; --d-2: 0ms; \} \}/);
  const still = look.split("prefers-reduced-motion: reduce").slice(1).join("");
  assert.match(still, /aria-busy="true"\]::before \{ animation: none; \}/);
  for (const at of look.matchAll(/animation: cs-ring/g))
    assert.ok(
      look.lastIndexOf("prefers-reduced-motion: no-preference", at.index) > look.lastIndexOf("\n}\n", at.index),
    );
});

// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
test("no sheet writes a word", () => {
  for (const sheet of sheets)
    for (const [, drawn] of sheet.matchAll(/content:\s*"([^"]*)"/g)) assert.doesNotMatch(drawn ?? "", /[a-z]{2}/i);
});

test("a file's address is under one folder, by its name", () => {
  for (const { name, address } of ASSETS) assert.equal(addressOf(name), address);
  assert.equal(new Set(ASSETS.map(({ address }) => address)).size, ASSETS.length);
});
