// The content types whose readers are `found/readers-civic`'s, each over a file captured from its source: it knows the
// kind, reads its rows with the keys the source gave, and judges a change of them by that reader's own comparison.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { combine } from "@civicsmith/found-jurisdictions";
import type { Assessment, ContentType, Reading } from "@civicsmith/found-recognisers";
import { civicTypes, isSourceKey, WHOLE } from "../src/civic-types.ts";

const fixture = (path: string): string =>
  readFileSync(new URL(`../../../found/readers-civic/test/fixtures/${path}`, import.meta.url), "utf8");
const view = (id: string) => {
  const made = combine([id as never]);
  if (!made.ok) throw new Error("the profile does not combine");
  return made.view;
};
const HERE = view("oakland-alameda");
type Whole = Required<Pick<ContentType, "detect" | "parse" | "assess">>;
const whole = (type: ContentType | undefined): Whole => {
  const { detect, parse, assess } = type ?? {};
  if (detect === undefined || parse === undefined || assess === undefined)
    throw new Error("no such type, or not whole");
  return { detect, parse, assess };
};
const typed = (key: string): Whole => whole(civicTypes.find((one) => one.key === key));
const given = (text: string, more: object = {}) =>
  ({ text, view: HERE, locator: null, supplied: null, at: null, locate: () => null, ...more }) as never;
/** Reads a text by a type that must know it, and by that type alone. */
const readBy = (key: string, text: string, more: object = {}): Reading => {
  const ctx = given(text, more);
  assert.deepEqual(
    civicTypes.filter((type) => whole(type).detect(ctx).match).map((type) => type.key),
    [key],
  );
  return typed(key).parse(ctx) as Reading;
};

// canon:mjz0md — An entity in a reading carries a key stable across fetches, a kind, a label and named facts
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
test("a court's register gives its rows by the court's own numbers, and its parties by none", () => {
  const html = fixture("court/ecourt-roa-FICTIONAL.html");
  const locator = "https://eportal.alameda.courts.ca.gov/?q=node/410&case=24CV000123";
  const type = typed("ecourt_roa");
  const read = type.parse(given(html, { locator, memberCapture: true })) as Reading;
  const rows = read.entities.filter(({ kind }) => kind === "register_row");
  assert.ok(rows.length > 0 && rows.every(({ key }) => isSourceKey(key)), JSON.stringify(read).slice(0, 400));
  assert.ok(read.entities.filter(({ kind }) => kind === "party").every(({ key }) => !isSourceKey(key)));
  // One no member fetched in their own browser is not read as one.
  assert.equal(type.detect(given(html, { locator })).match, false);
  // The same page again: every row still there, and nothing changed.
  const same = type.assess(read, type.parse(given(html, { locator, memberCapture: true })) as Reading, {} as never);
  assert.deepEqual([same.meaningful, same.why, same.changes], [false, "rows_unchanged", []]);
  // A page that is a sign-in is no register, and gives none.
  const refused = type.parse(given(fixture("court/ecourt-login.html"), { locator, memberCapture: true })) as Reading;
  assert.deepEqual(refused.entities, []);
  assert.equal(typeof (refused as { why?: unknown }).why, "string");
});

// canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
test("a legislative system's answer is read by its own ids, and a row that left it is told among those that stayed", () => {
  const { locator, body } = JSON.parse(fixture("legistar/bodies.json")) as { locator: string; body: object[] };
  const read = readBy("legislative_records", JSON.stringify(body), { locator });
  assert.equal(read.entities.length, body.length);
  const type = typed("legislative_records");
  const after = type.parse(given(JSON.stringify(body.slice(1)), { locator, memberCapture: true })) as Reading;
  const judged = type.assess(read, after, {} as never);
  assert.equal(judged.why, "rows_changes");
  assert.deepEqual(judged.changes.length, 1);
  assert.deepEqual((judged.confirmed as { intact: number }).intact, body.length - 1);
});

// canon:r41vrc — A budget and a financial report are two types of content, each with its reader
test("a financial report's tables are read, and known from a budget's lines", () => {
  const { pages } = JSON.parse(fixture("budget/a24.json")) as { pages: readonly { page: number; text: string }[] };
  const text = pages.map((one) => one.text).join("\n");
  const read = readBy("financial_report", text, { contentType: "application/pdf" });
  assert.ok(read.entities.some(({ kind }) => kind === "financial_table"));
  assert.ok(WHOLE in read);
  const csv = fixture("budget/fy2019-21-adopted.csv").split("\n").slice(0, 60).join("\n");
  assert.equal(typed("financial_report").detect(given(csv)).match, false);
});

test("a reading whose reader's answer is not held is judged by nothing", () => {
  const none = { entities: [] } as unknown as Reading;
  for (const type of civicTypes) {
    const judged: Assessment = whole(type).assess(none, none, {} as never);
    assert.deepEqual([judged.meaningful, judged.why], [null, "rows_unread"], type.key);
  }
});

test("an ordinary text is none of these kinds", () => {
  const ctx = given("The council met. Ada Marsh spoke for ten minutes about the budget, and then everyone left.\n");
  assert.deepEqual(
    civicTypes.filter((type) => whole(type).detect(ctx).match).map((type) => type.key),
    [],
  );
});
