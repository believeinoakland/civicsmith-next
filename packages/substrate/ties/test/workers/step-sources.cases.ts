// The sources of declared steps, asked by the relation or by a source of it.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareRelation, withdrawRelation } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { attachStepSource, STEPS_ASKED_MAX, stepSources, withdrawStepSource } from "../../contract.ts";
import { act, capture, entity, onPage, refusedWith, value, type World, world } from "./support.ts";

/** Two things, with a relation declared between them for each kind given. */
async function between(w: World, ...kinds: readonly string[]) {
  const [from, to] = [await entity(w, "Pat Lee"), await entity(w, "Harbor Council", "body")];
  const relations: string[] = [];
  for (const kind of kinds)
    relations.push(
      value(await act(w, declareRelation, { from, to, kind, justification: "sits", cites: null })).written.relation,
    );
  const attach = async (relation: string, document: string, page: number): Promise<string> =>
    value(await act(w, attachStepSource, { relation, entity: from, passage: onPage(document, page) })).written.id;
  return { relations, attach };
}
/** What is told of the ids given: each relation with its kind, its sources and whether there are more. */
const told = async (w: World, of: readonly string[], ctx: CallContext = w.ctx.ann) =>
  value(await act(w, stepSources, { of }, ctx)).steps.map(({ relation, kind, sources, more }) => [
    relation,
    kind,
    sources.map(({ id }) => id),
    more,
  ]);

export const Cases = casesObject({
  // canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
  "two relations between the same two are each told once with their own kind and source, by either id": async (
    state,
  ) => {
    const w = await world(state);
    const {
      relations: [member = "", overlap = "", bare = ""],
      attach,
    } = await between(w, "member_of", "overlaps", "proxy_for");
    const document = capture(w);
    const [one, other] = [await attach(member, document, 1), await attach(overlap, document, 2)];
    const both = [
      [member, "member_of", [one], false],
      [overlap, "overlaps", [other], false],
    ];
    assert.deepEqual(await told(w, [member, other, bare]), both);
    assert.deepEqual(await told(w, [one, member, overlap]), both);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a source that the call may not see is told like none, and moves no count": async (state) => {
    const w = await world(state);
    const {
      relations: [relation = ""],
      attach,
    } = await between(w, "member_of");
    const hidden = await attach(relation, capture(w, { hidden: true }), 0);
    const unknown = await told(w, ["REL-2026-9999", "tie-99"], w.ctx.bo);
    assert.deepEqual(unknown, []);
    assert.deepEqual([await told(w, [relation], w.ctx.bo), await told(w, [hidden], w.ctx.bo)], [unknown, unknown]);
    const open = capture(w);
    const seen: string[] = [];
    for (let page = 0; page < 10; page += 1) seen.push(await attach(relation, open, page));
    assert.deepEqual(await told(w, [relation], w.ctx.bo), [[relation, "member_of", seen, false]]);
    assert.deepEqual(await told(w, [hidden], w.ctx.bo), unknown);
    const last = seen.at(-1) ?? "";
    assert.deepEqual(await told(w, [relation]), [[relation, "member_of", [hidden, ...seen.slice(0, 9)], true]]);
    assert.deepEqual(await told(w, [last]), [[relation, "member_of", [hidden, ...seen], false]]);
  },

  "a relation taken back is told to stand no longer, a source taken back is left out, and too many ids are refused":
    async (state) => {
      const w = await world(state);
      const {
        relations: [relation = ""],
        attach,
      } = await between(w, "member_of");
      const source = await attach(relation, capture(w), 1);
      value(await act(w, withdrawRelation, { relation, reason: "They left." }));
      assert.deepEqual(await told(w, [source]), [[relation, null, [source], false]]);
      value(await act(w, withdrawStepSource, { connection: source, reason: "Misread." }));
      assert.deepEqual(await told(w, [source, relation]), []);
      const many = Array.from({ length: STEPS_ASKED_MAX + 1 }, () => relation);
      refusedWith(await act(w, stepSources, { of: many }), "arguments_malformed");
      refusedWith(await act(w, stepSources, { of: [7] }), "arguments_malformed");
    },
});
