// A case held: what voids it for good and at once, what can't be told of it and how that is settled, who ends it, when
// its text goes, and what follows once its edition is published.
import assert from "node:assert/strict";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { bytesOf, chooseCredit, type FileBehind } from "@civicsmith/slice-case-evidence";
import { concludeCandidate, sayHowTheyDiffer, takeUpCandidate } from "@civicsmith/slice-contradiction-acts";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted } from "@civicsmith/world/slice-inquiry";
import * as C from "../../contract.ts";
import { check, finding, type Id, prepare, publish, readBack, ready, write } from "./support.ts";
import { evidenceOf, NOTHING_DETERMINED, preparationOf, slotsOf, world } from "./world.ts";

const PACKAGE = C.CASE_PREPARATION_PACKAGE;
const WORDS = "The lease was approved without a vote.";
const reason = "It has to be.";
const chooses = async (w: World, draft: string, level: "team" | "project") => {
  const on = { project: TIPS, draft, for: "publishing" } as const;
  await w.done("ann", chooseCredit, { on, credit: { level }, reason });
  await w.pass(SECOND);
};
const keeps = (w: World): boolean => w.keeps(PACKAGE, WORDS).length > 0;

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what changes what a case covers voids it from that instant and for good, and its text is given to nobody and goes":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      const { preparation } = await prepare(w, draft);
      // The draft's words alone leave the case as it is, and are said to have changed.
      await write(w, draft, { area: "Harbors and piers" });
      const written = await readBack(w, preparation);
      assert.deepEqual([written.state, written.draftMoved, written.text === null], [{ is: "held" }, true, false]);

      await chooses(w, draft, "project");
      const voided = { is: "void", why: ["credit_changed"], findings: [] };
      const read = await readBack(w, preparation);
      assert.deepEqual([read.state, read.text, read.notices, read.documents], [voided, null, null, null]);
      await chooses(w, draft, "team");
      assert.deepEqual((await readBack(w, preparation)).state, voided);
      assert.equal((await check(w, draft)).replaces, null);
      assert.equal(keeps(w), true);
      await w.pass(DAY);
      assert.equal(keeps(w), false);
      assert.deepEqual((await readBack(w, preparation)).state, voided);
      const act = { project: TIPS, preparation, reason };
      assert.equal(await w.refused("ann", C.endHold, act), "not_held");
    },

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  "an owner ends a hold with a reason; under a litigation hold the text stays, given to nobody, until the release":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      const { preparation } = await prepare(w, draft);
      await w.pass(40 * DAY);
      assert.deepEqual((await readBack(w, preparation)).state, { is: "held" });
      const act = { project: TIPS, preparation, reason };
      assert.equal(await w.refused("bo", C.endHold, act), "not_an_owner");
      assert.equal(await w.refused("cy", C.endHold, act), "preparation_unknown");
      assert.equal(await w.refused("ann", C.endHold, { ...act, reason: " " }), "text_malformed");
      // Whether one stands can't be told: it is taken to.
      w.here.hold = null;
      const ended = await w.done("ann", C.endHold, act);
      assert.deepEqual(ended.state, { is: "void", why: ["ended"], findings: [] });
      assert.equal((await readBack(w, preparation)).text, null);
      await w.pass(3 * DAY);
      assert.equal(keeps(w), true);
      C.preparationHoldReleased(preparationOf(w), TIPS as Id<string>);
      assert.equal(keeps(w), true);
      w.here.hold = false;
      C.preparationHoldReleased(preparationOf(w), TIPS as Id<string>);
      assert.equal(keeps(w), false);
      assert.equal(await w.refused("ann", C.endHold, act), "not_held");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case whose ground can't be read, or moved nobody knows how, is never held until its preparer settles it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, question, draft } = await ready(w);
    const { preparation } = await prepare(w, draft);
    const stands = async () => (await readBack(w, preparation)).state;
    const named = { project: TIPS, preparation };
    slotsOf(w).moved.outward = Number.NaN;
    assert.deepEqual(await stands(), { is: "undetermined" });
    assert.deepEqual((await w.done("ann", C.settlePrepared, named)).state, { is: "undetermined" });
    slotsOf(w).moved.outward = 0;
    assert.deepEqual(await stands(), { is: "held" });

    // A conflict with another finding of the team's, already resolved as it is looked at: whether it is one that a case
    // states, only a session can tell.
    const other = await finding(w, document, "It was put to a vote");
    const claim = (one: string) => ({ claim: { question: one, version: "first" } });
    const candidate = await conflict(w, claim(question), claim(other));
    const shownBy = [{ passage: { document, place: null } }];
    await w.done("ann", sayHowTheyDiffer, {
      ...{ candidate, words: "They are of two meetings.", said: { a: null, b: null } },
      respects: [{ respect: "time_or_occasion", accepted: null, shownBy }],
    } as never);
    await w.pass(SECOND);
    assert.deepEqual(await stands(), { is: "undetermined" });
    await w.pass(2 * DAY);
    assert.deepEqual(await stands(), { is: "undetermined" });
    assert.notEqual((await readBack(w, preparation)).text, null);
    w.here.projects.get(TIPS)?.owners.add("bo");
    assert.equal(await w.refused("bo", C.settlePrepared, named), "prepared_by_another");
    assert.deepEqual((await w.done("ann", C.settlePrepared, named)).state, { is: "held" });
    await w.pass(DAY);
    assert.deepEqual(await stands(), { is: "held" });

    // One that the team holds irreconcilable reads as resolved too, and is one that the case would have to state.
    const third = await finding(w, document, "Nobody can tell whether it was put to a vote");
    const again = await conflict(w, claim(question), claim(third));
    const asks = { candidate: again, around: "a", words: "Was there a vote?", drafted: null, project: null } as const;
    const { question: taken } = await w.done("ann", takeUpCandidate, {
      ...{ ...asks, about: [], acknowledged: [], limited: false },
    });
    await accepted(w, taken, "Both cannot be so");
    const { seen } = await w.done("ann", readQuestion, { question: taken });
    await w.done("ann", concludeCandidate, {
      ...{ question: taken, seen: seen as string, version: "first", falsifier: { none: true }, drafted: null },
      turnedOut: { kind: "irreconcilable" },
    });
    await w.pass(SECOND);
    assert.deepEqual(await stands(), { is: "undetermined" });
    const voided = { is: "void", why: ["conflict_moved"], findings: [question] };
    assert.deepEqual((await w.done("ann", C.settlePrepared, named)).state, voided);
    assert.equal(keeps(w), false);
  },

  // canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a case stands as published once its very text is, whether or not it was closed, and is then closed for good": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    slotsOf(w).determined = { ...NOTHING_DETERMINED, carried: ["ACT-one"] };
    const { draft, bytes } = await ready(w);
    const made = await prepare(w, draft);
    const { preparation, as } = made;
    const { text } = await readBack(w, preparation);
    const read = value(readCaseDocument(text ?? ""));
    const close = (edition: number) =>
      C.preparedWasPublished(preparationOf(w), TIPS as Id<string>, preparation, { ...as, edition });
    assert.deepEqual(close(1), { ok: false, code: "edition_unknown" });
    slotsOf(w).isAway = true;
    const [material] = read.materials;
    const file = { sha256: material?.text, material: material?.document, is: "text" } as FileBehind;
    const ctx = await w.as("ann");
    const told = value(await bytesOf(evidenceOf(w), ctx, file, { offset: 0, length: 10_000 }));
    await publish(w, read, [bytes, told.bytes]);
    const published = { is: "published", as };
    const after = await readBack(w, preparation);
    assert.deepEqual([after.state, after.text], [published, null]);
    assert.equal(await w.refused("ann", C.endHold, { project: TIPS, preparation, reason }), "not_held");
    // Nobody closed it: the consumer does, and tells the outcomes again until they were heard.
    await w.pass(DAY);
    assert.equal(keeps(w), false);
    assert.deepEqual(slotsOf(w).published, []);
    slotsOf(w).isAway = false;
    await w.pass(DAY);
    assert.deepEqual(slotsOf(w).published, [[TIPS, ["ACT-one"], as]]);
    assert.deepEqual(close(2), { ok: false, code: "edition_unknown" });
    assert.equal(close(1).ok, true);
    assert.equal(slotsOf(w).published.length, 1);
    assert.deepEqual((await readBack(w, preparation)).state, published);
  },
});
