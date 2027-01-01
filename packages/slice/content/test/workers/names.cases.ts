// A place whose element is none of its document's, at each door by which a place comes in; and what is said of a place to
// a package that keeps one itself.
import assert from "node:assert/strict";
import type { Extent } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { readPassage } from "@civicsmith/kernel-passages";
import { casesObject } from "@civicsmith/workers-test/cases";
import { markCitable, placeBounds, placeInDocument, recordObservation } from "../../contract.ts";
import { docx } from "./made.ts";
import { id, value, world } from "./support.ts";

const HEADER = "word/header1.xml";
const at = (element: string) => ({ kind: "doc-part", ref: "x", part: HEADER, element });
const para = (n: number) => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });

export const Cases = casesObject({
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "an element that a letter read whole doesn't have is refused wherever a place is given, and its own is not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = id(await w.bring("ann", docx(["Intro"], [], null, "png", "Fees are due")));
    const bounds = (extent: object, of = document) => placeBounds(w.contents, of, extent as unknown as Extent);
    assert.equal(bounds(para(9)), null, "it is not read yet");
    await w.settle();

    const own = at("she confessed");
    // An op's answer tells it without its `ok`.
    const told = { code: "extent_outside", field: "element", value: "she confessed", figure: null };
    const outside = { ok: false, ...told };
    const unchecked = { ok: true, within: "undetermined", level: "part_elements", why: "not_held" };
    const ctx = await w.as("ann");
    const marked = await w.ask("ann", markCitable, { document, place: own, quote: null });
    assert.ok(!marked.ok && marked.code === "place_outside");
    assert.deepEqual((marked as { readonly outside?: unknown }).outside, told);
    const placed = placeInDocument(w.contents, ctx, document, own);
    assert.ok(!placed.ok && placed.code === "place_outside");
    const judged = async (extent: JsonValue) =>
      value(await readPassage(w.aboveRecord, ctx, { document, extent }, null));
    assert.deepEqual((await judged(own)).bounds, outside);
    assert.deepEqual(bounds(own), outside);

    const { place } = await w.done("ann", markCitable, { document, place: at(HEADER), quote: null });
    assert.equal(place.ref, HEADER, "one piece of the letter is that place, and named as its reader named it");
    assert.deepEqual((await judged(at(HEADER))).bounds, unchecked);
    assert.deepEqual(bounds(at(HEADER)), unchecked);

    const { observation } = await w.done("ann", recordObservation, {
      ...{ words: "The gate was chained.", observedAt: "2026-12-20", where: null, basis: "I stood there" },
      ...{ relays: null, project: null, draft: null },
    });
    assert.deepEqual(
      [bounds(para(0), id(observation))?.ok, bounds(para(9), id(observation))?.ok, bounds(para(0), id("INFO-nothing"))],
      [true, false, null],
    );
  },
});
