// Some lines of a PDF's page, chosen on it in place of the page whole.
import assert from "node:assert/strict";
import test from "node:test";
import { linesIn, meant } from "../src/lines.ts";
import { BROUGHT, drawn, yes } from "./drawing.ts";

const UNIT = {
  unit: 1,
  kind: "body",
  says: "document",
  place: { kind: "pdf-page", ref: "page 1", page: 0 },
  text: "Seal\n \nThe price is 72 pounds.\nleft side\nThe price holds.",
  lead: "",
  hidden: false,
  producers: [],
  machineRead: false,
};
const PRICE = [72, 680, 250, 692] as const;
/** The seal stands between the last two lines, before which the file has it. */
const PLACES = [
  ["Seal", [150, 650, 200, 662]],
  ["The price is 72 pounds.", PRICE],
  ["left side", [300, 660, 400, 672]],
  ["The price holds.", [72, 640, 200, 652]],
] as const;
const items = PLACES.map(([text, rect]) => ({
  text,
  confidence: "none",
  source: { kind: "pdf-page", page: 0, rect, space: "user" },
}));
const read = (all: readonly object[]) => ({ given: { items: all, next: null }, each: [] });
const PAGE = linesIn(UNIT as never, read(items) as never) ?? assert.fail("its lines stand where they stand");

// canon:a91wgz — Document
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
test("words selected on a page mark the line or the lines that hold them, and the page where these can't be told or cited", () => {
  const one = meant(PAGE, "is 72");
  assert.deepEqual(one.lines?.at, [1, 1]);
  const place = { kind: "pdf-page", ref: "page 1", page: 0, rect: PRICE, space: "user" };
  assert.deepEqual([one.passage.place, one.passage.own], [place, "The price is 72 pounds."]);
  const two = meant(PAGE, "72 pounds.\n\nleft");
  assert.deepEqual(
    [two.lines?.at, two.passage.place.rect],
    [
      [1, 2],
      [72, 660, 400, 692],
    ],
  );
  assert.equal(two.passage.own, "The price is 72 pounds.\nleft side");
  for (const [words, why, among] of [
    [
      "The price",
      "which",
      [
        [1, 1],
        [3, 3],
      ],
    ],
    ["left side\nThe price holds.", "apart", []],
  ] as const) {
    const { lines, passage } = meant(PAGE, words);
    assert.deepEqual(
      [lines, passage.key, passage.place],
      [{ on: "unit-1", at: null, among, why }, "unit-1", UNIT.place],
    );
  }
  // Another reading's lines are none of this page's.
  assert.equal(linesIn(UNIT as never, read(items.slice(1)) as never)?.lines.length, 3);
  assert.equal(linesIn(UNIT as never, read([items[1], items[1]] as never) as never), null);
});

// canon:zngj89 — Anything explained on hover is also reachable by keyboard and by touch
test("the lines marked stand apart on the page with the ways to others, and of a page without places that is said", () => {
  const state = { text: "read", complete: "whole", picturesUnread: false, onlyPictures: false, overLimit: false };
  const page = { items: [UNIT], next: null, stillReading: false, releases: [] };
  const at = (memory: object, lines: readonly object[]) =>
    drawn(BROUGHT, {
      memory,
      readings: {
        text: yes({ document: "INFO-1", state, releases: [], better: [], again: null, reading: null }),
        words: yes(page),
        lines: yes({ given: page, each: [yes(read(lines))] }),
      },
    });
  const marked = at(meant(PAGE, "is 72"), items);
  for (const key of ["before-1", "lines-1-1-1", "after-1"]) assert.ok(marked.text.includes(`"${key}"`), key);
  const ways = ["some", "before", "after", "more", "less", "untold"];
  const said = (keys: readonly string[]) => ways.filter((way) => keys.includes(`screen.document.lines-${way}`));
  assert.deepEqual(said(marked.keys), ["before", "after", "more"]);
  const passage = { key: "unit-1", place: UNIT.place, text: UNIT.text, own: UNIT.text };
  assert.deepEqual(said(at({ passage }, items).keys), ["some"]);
  // Only where the reading gave no lines is reading again a way to them, and not where an engine read them on its picture.
  const pixels = items.map((one) => ({ ...one, source: { ...one.source, space: "image-px" } }));
  const again = "screen.document.lines-read-again";
  for (const [lines, isAgain] of [
    [[], true],
    [pixels, false],
  ] as const) {
    const { keys } = at({ passage }, lines);
    assert.deepEqual([said(keys), keys.includes(again)], [["untold"], isAgain]);
  }
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that no connection was found is told with that nobody looked for names, where nobody did", () => {
  const none = yes({ given: { items: [], next: null, truncated: false, removed: [] }, each: [] });
  const looked = {
    part: { kind: "document", ref: "the document" },
    kinds: [{ kind: "names", state: { stands: "done" } }],
  };
  const unasked = (parts: readonly object[]) =>
    drawn(BROUGHT, { readings: { drawn: none, interpreted: yes({ items: parts, next: null }) } }).keys.includes(
      "screen.document.connections-unasked",
    );
  assert.deepEqual([unasked([]), unasked([looked])], [true, false]);
});

// canon:a91wgz — Document
test("the amounts read in a document lead to their pages, and a theme is offered with its test", () => {
  const label = { figure: "£72,000", currency: "GBP", kind: "expenditure", phase: "actual", stage: null };
  const figures = yes({
    given: { facts: ["MNY-1"], more: true },
    each: [yes([{ id: "MNY-1", label }])],
  });
  const themes = yes({ items: [{ id: "THEME-1", name: "Piers", test: "Let without a vote." }], next: null });
  const finds = { for: "theme", words: "pier", chosen: null };
  const { text, keys } = drawn(BROUGHT, { memory: { finds }, readings: { figures, themes } });
  assert.ok(text.includes("/app/money/MNY-1") && text.includes("£72,000 GBP"));
  assert.ok(keys.includes("screen.document.figures-read-more") && !keys.includes("screen.document.figures-read-none"));
  assert.ok(text.includes("Piers: Let without a vote."));
});
