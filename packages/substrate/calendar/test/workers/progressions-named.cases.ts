// The list of the progressions declared: by key, a page at a time, each by its latest version, of one kind or of all.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareProgression, progressions } from "../../contract.ts";
import { act, document, onPage, refusedWith, value, type World, world, wrote } from "./support.ts";

const STAGE = { key: "filed", name: "Filed", after: [], holds: "one", timing: null, required: "always" };

/** Declares a version of a progression by that name, which follows the kinds given. */
const declare = (
  w: World,
  key: string,
  follows: readonly string[],
  name: string,
  basis: unknown = null,
  revises: number | null = null,
) => wrote(w, declareProgression, { key, name, follows, stages: [STAGE], basis, revises });

const page = async (w: World, asked: { kind?: string; after?: string; limit?: number } = {}, ctx = w.ctx.ann) =>
  value(await act(w, progressions, { kind: null, after: null, limit: 200, ...asked }, ctx));
const keys = async (w: World, asked: { kind?: string; after?: string; limit?: number } = {}) => {
  const { items, next } = await page(w, asked);
  return [items.map(({ key }) => key), next];
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "each is listed once, as its latest version has it, and nothing is told of its basis": async (s) => {
    const w = await world(s);
    assert.deepEqual(await page(w), { items: [], next: null });
    await declare(w, "suit", ["proceeding"], "A suit");
    const basis = { statement: "The court's rules.", cites: onPage(document(w, true), 1) };
    await declare(w, "suit", ["contract"], "A suit in the county court", basis, 1);
    const listed = {
      items: [{ key: "suit", name: "A suit in the county court", follows: ["contract"], version: 2 }],
      next: null,
    };
    assert.deepEqual(await page(w), listed);
    assert.deepEqual(await page(w, {}, w.ctx.bo), listed);
    assert.deepEqual(await keys(w, { kind: "proceeding" }), [[], null]);
    assert.deepEqual(await keys(w, { kind: "contract" }), [["suit"], null]);
  },

  "a kind's are those that follow it, and those that name no kind, which follow any": async (s) => {
    const w = await world(s);
    await declare(w, "minutes", ["body", "contract"], "Minutes");
    await declare(w, "award", ["contract"], "Award");
    await declare(w, "letter", [], "A letter and its answer");
    assert.deepEqual(await keys(w), [["award", "letter", "minutes"], null]);
    assert.deepEqual(await keys(w, { kind: "body" }), [["letter", "minutes"], null]);
    assert.deepEqual(await keys(w, { kind: "person" }), [["letter"], null]);
  },

  "a page goes on after any key, one that no progression has too": async (s) => {
    const w = await world(s);
    for (const key of ["c", "a", "b"]) await declare(w, key, ["body"], `Flow ${key}`);
    assert.deepEqual(await keys(w, { limit: 2 }), [["a", "b"], "b"]);
    assert.deepEqual(await keys(w, { limit: 2, after: "b" }), [["c"], null]);
    assert.deepEqual(await keys(w, { limit: 3 }), [["a", "b", "c"], null]);
    assert.deepEqual(await keys(w, { after: "a-gone" }), [["b", "c"], null]);
  },

  "a position, a kind and a limit that can't be are refused, and the assistant isn't admitted": async (s) => {
    const w = await world(s);
    const all = { kind: null, after: null, limit: 200 };
    refusedWith(await act(w, progressions, { ...all, after: "Not a key" }), "position_malformed");
    refusedWith(await act(w, progressions, { ...all, kind: "suit" }), "arguments_malformed");
    for (const limit of [0, 1.5, 201])
      refusedWith(await act(w, progressions, { ...all, limit }), "arguments_malformed", String(limit));
    refusedWith(await act(w, progressions, all, w.ctx.assistant), "class_refused");
  },
});
