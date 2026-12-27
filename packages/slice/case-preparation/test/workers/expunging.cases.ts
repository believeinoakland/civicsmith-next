// What is removed for good, under a litigation hold and without; and what becomes of prepared cases in a copy put back.
import assert from "node:assert/strict";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { commentOnDraft, expungeFromDraft } from "@civicsmith/slice-review-copies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, SECOND, TIPS, value } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { draftReady, filesOf, finding, type Id, pause, prepare, publish, readBack, ready, write } from "./support.ts";
import { preparationOf, world } from "./world.ts";

const project = TIPS as Id<string>;
const PACKAGE = C.CASE_PREPARATION_PACKAGE;
const WORDS = "Somebody told us in confidence that it was wrong.";

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "why a hold was ended is removed for good by an owner, and one that a litigation hold doesn't stop is told of":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      const first = (await prepare(w, draft)).preparation;
      const act = {
        ...{ project: TIPS, preparations: [first] as readonly string[], ground: { ground: "confidential" } as const },
        reason: "It was given in confidence.",
      };
      const refused = (over: object, who = "ann", also?: object) =>
        w.refused(who, C.expungeFromPreparation, { ...act, ...over } as typeof act, also);
      assert.equal(await refused({}), "nothing_there");
      await w.done("ann", C.endHold, { project: TIPS, preparation: first, reason: WORDS });
      const second = (await prepare(w, draft)).preparation;
      await w.done("ann", C.endHold, { project: TIPS, preparation: second, reason: WORDS });
      await w.pass(SECOND);

      assert.deepEqual([await refused({}, "bo"), await refused({}, "cy")], ["not_an_owner", "project_unknown"]);
      assert.notEqual(await refused({}, "ann", { password: null }), "nothing_there");
      assert.equal(await refused({ preparations: [] }), "arguments_malformed");
      assert.equal(await refused({ reason: "https://example.org/found?q=somebody" }), "text_malformed");
      const demand = { ground: "lawful_demand", demandKind: "no_such_kind", demand: "No. 4" };
      assert.equal(await refused({ ground: demand }), "demand_kind_unlisted");
      assert.equal(await refused({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
      w.here.hold = TIPS;
      assert.equal(await refused({}), "hold_in_place");
      w.here.hold = null;
      assert.equal(await refused({}), "hold_unknown");

      w.here.hold = TIPS;
      const unlawful = { ...act, ground: { ground: "unlawful_to_hold" } as const };
      assert.deepEqual(await w.done("ann", C.expungeFromPreparation, unlawful), { expunged: 1 });
      w.here.hold = false;
      // One that is there and one that is gone: nothing is removed unless all of it is.
      assert.equal(await refused({ preparations: [second, first] }), "nothing_there");
      assert.equal(w.keeps(PACKAGE, WORDS).length > 0, true);
      assert.deepEqual(await w.done("ann", C.expungeFromPreparation, { ...act, preparations: [second, second] }), {
        expunged: 1,
      });
      assert.deepEqual(w.keeps(PACKAGE, WORDS), []);
      const { expunged, next } = C.preparationsExpungedUnderHold(preparationOf(w), project, null, 10);
      assert.deepEqual(
        expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
        [[TIPS, "unlawful_to_hold", "ann", "in_place"]],
      );
      assert.deepEqual(C.preparationsExpungedUnderHold(preparationOf(w), project, next, 10).expunged, []);
      // Two prepared, two ended, two removed: each a member's work on a case.
      assert.equal(C.preparationsWorkedAfter(preparationOf(w), project, null, 10).worked.length, 6);
      assert.deepEqual((await readBack(w, first)).state, { is: "void", why: ["ended"], findings: [] });
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a text kept under a litigation hold goes once words it quotes were removed though the hold stood, with no digest left":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      const on = { project: TIPS, draft };
      const { comment } = await w.done("bo", commentOnDraft, { ...on, on: null, text: "Ask Vera Holt." });
      await write(w, draft, { comments: [comment] });
      const { preparation, sha256 } = await prepare(w, draft);
      const read = value(readCaseDocument((await readBack(w, preparation)).text ?? ""));
      const digests = [sha256, ...read.materials.flatMap((one) => [one.sha256, one.text])];
      const keeps = () => w.keeps(PACKAGE, "Vera Holt").length > 0;
      w.here.hold = TIPS;
      await w.done("ann", C.endHold, { project: TIPS, preparation, reason: "It has to be." });
      await w.pass(2 * DAY);
      assert.equal(keeps(), true);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromDraft, {
        ...on,
        places: [{ at: "comment", comment }],
        ground,
        reason: "It must.",
      });
      await w.pass(2 * DAY);
      assert.equal(keeps(), false);
      assert.ok(digests.length > 2);
      for (const digest of digests) assert.deepEqual(digest === null ? [] : w.keeps(PACKAGE, digest), []);
      assert.equal((await readBack(w, preparation)).sha256, null);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8ghvb1 — Undetermined is a first-class answer
  "in a copy put back a held case is void for good, and one whose edition was published is closed as it is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, draft, bytes } = await ready(w);
    const out = await prepare(w, draft);
    const read = value(readCaseDocument((await readBack(w, out.preparation)).text ?? ""));
    await publish(w, read, await filesOf(w, read, bytes));
    await pause();
    const other = await draftReady(w, await finding(w, document, "Nobody was asked"), document);
    const { preparation } = await prepare(w, other);

    const rebuild = C.casePreparationRebuild(preparationOf(w));
    // What never leaves the team isn't in a copy, the project's secret among it.
    for (const { name } of state.storage.sql.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%case%preparation%kept'",
    ))
      state.storage.sql.exec(`DELETE FROM "${name}"`);
    const whole = () => {
      for (let after: string | null = null; ; ) {
        after = rebuild.rebuild(after);
        if (after === null) return;
      }
    };
    whole();
    const stands = async (one: string) => (await readBack(w, one)).state;
    const voided = { is: "void", why: ["put_back"], findings: [] };
    assert.deepEqual(await stands(preparation), voided);
    assert.deepEqual(await stands(out.preparation), { is: "published", as: out.as });
    for (const one of [preparation, out.preparation]) assert.equal((await readBack(w, one)).draftMoved, false);
    const { moved } = C.heldMovedAfter(preparationOf(w), project, null, 10);
    whole();
    assert.deepEqual(C.heldMovedAfter(preparationOf(w), project, null, 10).moved, moved);
    assert.deepEqual(
      (await w.items("ann", PACKAGE)).map(({ summary }) => summary.code),
      ["put_back"],
    );
    await w.pass(DAY);
    const after = C.heldMovedAfter(preparationOf(w), project, moved.at(-1)?.position ?? null, 10).moved;
    assert.deepEqual(
      after.map((one) => [one.preparation, one.state.is]),
      [[out.preparation, "published"]],
    );
  },
});
