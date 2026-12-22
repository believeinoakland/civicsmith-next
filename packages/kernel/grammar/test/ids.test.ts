import assert from "node:assert/strict";
import { test } from "node:test";
import {
  composeAnnotationId,
  composeId,
  declareIdKind,
  type IdForm,
  type IdKind,
  parseAnnotationId,
  parseId,
  parseInstant,
  parseReadSlug,
  parseSlug,
} from "../contract.ts";
import { refusedWith, value } from "./support.ts";

const kind = <P extends string>(prefix: P, form: IdForm, legacy: IdForm | null, slugged: boolean): IdKind<P> =>
  value(declareIdKind(prefix, form, legacy, slugged));

const INFO = kind("INFO", "sequential", null, true);
const ENT = kind("ENT", "sequential", null, false);
const EVT = kind("EVT", "opaque", null, false);
const CALC = kind("CALC", "opaque", "sequential", false);
const TAIL = "a1b2c3d4e5f6g7h8";
const SLUGS_READ = ["a", "a1", "abc-def", "a-b-c", "0-9", "x2-y3-z4", "a-b-c-d-e-f-g-h"];
const SLUGS_BAD = ["", "-a", "a-", "a--b", "A", "a_b", "a.b", "a b", "é"];

test("a kind keeps its prefix, form, earlier form and whether it carries a slug", () => {
  assert.deepEqual(
    { ...CALC },
    {
      prefix: "CALC",
      form: "opaque",
      legacyForm: "sequential",
      slugged: false,
      legacySlugged: false,
    },
  );
  assert.equal(value(declareIdKind("ENT", "opaque", null, false, true)).legacySlugged, false, "no earlier form");
  assert.ok(Object.isFrozen(CALC));
});

test("a prefix that is not two or more upper-case letters is prefix_malformed", () => {
  for (const bad of ["", "I", "info", "In", "INF0", "IN-FO", "INFO ", "ÉTÉ"]) {
    refusedWith(declareIdKind(bad, "sequential", null, true), "prefix_malformed", bad);
  }
});

// canon:a7ncz0 — The id grammar
test("a new slug is two to six lower-case words of letters and digits joined by hyphens", () => {
  for (const ok of ["a-b", "abc-def", "0-9", "x2-y3-z4", "a-b-c-d-e-f"]) assert.equal(value(parseSlug(ok)), ok);
  for (const bad of ["a", "abc", "a-b-c-d-e-f-g", ...SLUGS_BAD, null, 1]) {
    refusedWith(parseSlug(bad), "slug_malformed", String(bad));
  }
});

// canon:a7ncz0 — The id grammar
// canon:y3v11t — A canonical id is assigned at creation and never changes
test("a slug already written is read whatever its number of words", () => {
  for (const ok of SLUGS_READ) assert.equal(value(parseReadSlug(ok)), ok);
  for (const bad of [...SLUGS_BAD, null, ["a"]]) refusedWith(parseReadSlug(bad), "read_slug_malformed", String(bad));
});

// canon:a7ncz0 — The id grammar
// canon:y3v11t — A canonical id is assigned at creation and never changes
test("a sequential id is read with a core of four or more digits, so every id written before stays valid", () => {
  for (const core of ["0000", "0001", "0420", "9999", "10000", "00011", "123456789"]) {
    assert.equal(value(parseId(ENT, `ENT-2026-${core}`)), `ENT-2026-${core}`);
    for (const slug of SLUGS_READ) assert.equal(parseId(INFO, `INFO-2026-${core}-${slug}`).ok, true, `${core} ${slug}`);
  }
  assert.equal(parseId(ENT, "ENT-1999-123456").ok, true);
  for (const bad of [
    "ENT-2026-999",
    "ENT-2026-",
    "ENT-26-0001",
    "ENT-20266-0001",
    "ENT-2026-0001-a",
    `ENT-2026-${TAIL}`,
    "ENT-2026-0a01",
    "ENT-2026-１２３４",
    "ent-2026-0001",
    " ENT-2026-0001",
    "ENT-2026-0001\n",
    "ENT",
    "",
    null,
    20260001,
  ]) {
    refusedWith(parseId(ENT, bad), "id_malformed", String(bad));
  }
  for (const slug of SLUGS_BAD) refusedWith(parseId(INFO, `INFO-2026-0001-${slug}`), "id_malformed", slug);
  refusedWith(parseId(INFO, "INFO-2026-0001"), "id_malformed");
});

// canon:a7ncz0 — The id grammar
test("an opaque id is read with a core of sixteen lower-case letters and digits", () => {
  for (const core of [TAIL, "0000000000000000", "zzzzzzzzzzzzzzzz"])
    assert.equal(parseId(EVT, `EVT-2026-${core}`).ok, true);
  for (const bad of [
    `EVT-2026-${TAIL.slice(1)}`,
    `EVT-2026-${TAIL}x`,
    "EVT-2026-A1b2c3d4e5f6g7h8",
    "EVT-2026-a1b2c3d4e5f6g7_8",
    `EVT-26-${TAIL}`,
    `EVT-2026-${TAIL}-a`,
    "EVT-2026-0001",
    "EVT-2026-10000",
  ]) {
    refusedWith(parseId(EVT, bad), "id_malformed", bad);
  }
});

// canon:a7ncz0 — The id grammar
// canon:y3v11t — A canonical id is assigned at creation and never changes
test("a kind with an earlier form reads ids in either form", () => {
  for (const ok of [
    `CALC-2026-${TAIL}`,
    "CALC-2026-0001",
    "CALC-2026-9999",
    "CALC-2026-10000",
    "CALC-2026-0000000000000000",
  ]) {
    assert.equal(parseId(CALC, ok).ok, true, ok);
  }
  for (const bad of ["CALC-2026-999", `CALC-2026-${TAIL.slice(1)}`, "CALC-2026-0001-a", "CALC-2026-12345abc"]) {
    refusedWith(parseId(CALC, bad), "id_malformed", bad);
  }
});

// canon:a7ncz0 — The id grammar
// canon:y3v11t — A canonical id is assigned at creation and never changes
test("a kind now opaque with no slug still reads the ids it was given with a sequence and a slug", () => {
  const now = value(declareIdKind("INFO", "opaque", "sequential", false, true));
  for (const ok of [`INFO-2026-${TAIL}`, ...SLUGS_READ.map((slug) => `INFO-2025-0420-${slug}`)]) {
    assert.equal(value(parseId(now, ok)), ok);
  }
  // Sixteen digits are a core of either form.
  for (const ok of ["INFO-2026-0000000000000000", "INFO-2026-0000000000000000-a"]) {
    assert.equal(parseId(now, ok).ok, true, ok);
  }
  for (const bad of ["INFO-2025-0420", `INFO-2026-${TAIL}-open-data`])
    refusedWith(parseId(now, bad), "id_malformed", bad);
  assert.equal(value(composeId(now, 2026, TAIL, null)), `INFO-2026-${TAIL}`);
  refusedWith(composeId(now, 2026, "0421", null), "core_malformed");
  refusedWith(composeId(now, 2026, TAIL, value(parseSlug("open-data"))), "slug_mismatch");
});

test("a well-formed id carrying another kind's prefix is id_other_kind", () => {
  refusedWith(parseId(ENT, "REL-2026-0001"), "id_other_kind");
  refusedWith(parseId(ENT, "INFO-2026-0001-a-b"), "id_other_kind");
  refusedWith(parseId(INFO, `EVT-2026-${TAIL}`), "id_other_kind");
  refusedWith(parseId(ENT, "ENTX-2026-0001"), "id_other_kind");
  refusedWith(parseId(ENT, "Ent-2026-0001"), "id_malformed");
});

// canon:a7ncz0 — The id grammar
test("composeId writes an id in its kind's current form that parseId reads back", () => {
  const slug = value(parseSlug("open-data-portal"));
  const id = value(composeId(INFO, 2026, "0001", slug));
  assert.equal(id, "INFO-2026-0001-open-data-portal");
  assert.equal(value(parseId(INFO, id)), id);
  assert.equal(value(composeId(ENT, 2026, "10000", null)), "ENT-2026-10000");
  assert.equal(value(composeId(CALC, 1999, TAIL, null)), `CALC-1999-${TAIL}`);
});

test("composeId refuses a year that is not four digits as year_malformed", () => {
  for (const year of [999, 10000, -2026, 2026.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    refusedWith(composeId(ENT, year, "0001", null), "year_malformed", String(year));
  }
});

// canon:a7ncz0 — The id grammar
test("composeId refuses a core not in the kind's current form as core_malformed, an earlier form included", () => {
  for (const core of ["001", "0a01", TAIL, "", "0001-a"])
    refusedWith(composeId(ENT, 2026, core, null), "core_malformed", core);
  for (const core of ["0001", TAIL.slice(1), TAIL.toUpperCase()]) {
    refusedWith(composeId(CALC, 2026, core, null), "core_malformed", core);
  }
});

test("composeId refuses a slug for a kind with none, and none for a kind that ends in one, as slug_mismatch", () => {
  refusedWith(composeId(INFO, 2026, "0001", null), "slug_mismatch");
  refusedWith(composeId(ENT, 2026, "0001", value(parseSlug("a-b"))), "slug_mismatch");
});

const BUNDLE = value(parseId(INFO, "INFO-2026-0001-open-data"));

// canon:04ms2j — An annotation is identified by its instant and its author
test("an annotation id is made from the bundle, the instant to the second and the author, and read back to its parts", () => {
  const at = value(parseInstant("2026-09-30T12:00:00.789Z"));
  const id = composeAnnotationId({ target: BUNDLE, at, author: value(parseSlug("ana-lopez")) });
  assert.equal(id, "INFO-2026-0001-open-data.ann-20260930T120000Z-ana-lopez");
  assert.deepEqual(value(parseAnnotationId(id)), {
    id,
    parts: { target: BUNDLE, at: "2026-09-30T12:00:00Z", author: "ana-lopez" },
  });
});

// canon:04ms2j — An annotation is identified by its instant and its author
test("two authors annotating at the same instant get two ids", () => {
  const at = value(parseInstant("2026-09-30T12:00:00Z"));
  const a = composeAnnotationId({ target: BUNDLE, at, author: value(parseSlug("ana-lopez")) });
  const b = composeAnnotationId({ target: BUNDLE, at, author: value(parseSlug("bo-chen")) });
  assert.notEqual(a, b);
});

// canon:04ms2j — An annotation is identified by its instant and its author
// canon:y3v11t — A canonical id is assigned at creation and never changes
test("an annotation's author already written as one word is read", () => {
  const at = value(parseInstant("2026-09-30T12:00:00Z"));
  const author = value(parseReadSlug("note"));
  const id = composeAnnotationId({ target: BUNDLE, at, author });
  assert.equal(value(parseAnnotationId(id)).parts.author, "note");
  for (const slug of SLUGS_READ)
    assert.equal(parseAnnotationId(`${BUNDLE}.ann-20260930T120000Z-${slug}`).ok, true, slug);
  assert.equal(parseAnnotationId(`ENT-2026-0001.ann-20260930T120000Z-a`).ok, true);
});

test("a value that is not a bundle id, an instant and an author in the grammar is annotation_id_malformed", () => {
  const ANN = ".ann-20260930T120000Z-note";
  for (const bad of [
    `${BUNDLE}.ann-20260930T120000Z`,
    `${BUNDLE}.ann-20260930T120000Z-`,
    `${BUNDLE}.ann-20260930T120000-note`,
    `${BUNDLE}.ann-2026-09-30T12:00:00Z-note`,
    `${BUNDLE}.ann-20260230T120000Z-note`,
    `${BUNDLE}.ann-20260930T240000Z-note`,
    `${BUNDLE}.ann-20260930T120000Z-Note`,
    `${BUNDLE}.ann-20260930T120000Z-a--b`,
    `${BUNDLE}.ANN-20260930T120000Z-note`,
    `${BUNDLE}${ANN}\n`,
    `INFO-2026-001-a${ANN}`,
    `info-2026-0001-a${ANN}`,
    `INFO-2026-0001-a_b${ANN}`,
    ANN,
    BUNDLE,
    "",
    null,
    7,
  ]) {
    refusedWith(parseAnnotationId(bad), "annotation_id_malformed", String(bad));
  }
});
