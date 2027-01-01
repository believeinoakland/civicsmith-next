// A case held: what voids it for good and at once, what can't be told of it and how that is settled, who ends it, when
// its text goes, and what follows once its edition is published.
import assert from "node:assert/strict";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { chooseCredit } from "@civicsmith/slice-case-evidence";
import { recordLine } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import * as C from "../../contract.ts";
import {
  check,
  draftReady,
  dutyIn,
  entityOf,
  filesOf,
  finding,
  type Id,
  lawIn,
  MINUTES,
  pause,
  prepare,
  publish,
  readBack,
  ready,
  write,
} from "./support.ts";
import { NOTHING_DETERMINED, preparationOf, slotsOf, world } from "./world.ts";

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
      await pause();
      const { preparation } = await prepare(w, draft);
      for (let days = 0; days < 40; days += 5) {
        await pause();
        await w.pass(5 * DAY);
      }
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

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case told as void stays so though what no feed tells of was put back before anyone but a reader had looked":
    async (state, env) => {
      const w = world(state, env);
      const { draft } = await ready(w);
      const { preparation } = await prepare(w, draft);
      const { owners } = w.here.projects.get(TIPS) ?? assert.fail("it has no such project");
      const within = () => C.heldStateOf(preparationOf(w), TIPS as Id<string>, preparation);
      await w.pass(SECOND);
      owners.add("bo");
      owners.delete("ann");
      // Whoever may write nothing isn't told what can still be undone unseen.
      assert.deepEqual(within(), { is: "undetermined" });
      const voided = { is: "void", why: ["preparer_changed"], findings: [] };
      assert.deepEqual((await readBack(w, preparation, "bo")).state, voided);
      owners.add("ann");
      assert.deepEqual([(await readBack(w, preparation)).state, within()], [voided, voided]);
      assert.equal(keeps(w), true);
      await w.pass(DAY);
      assert.equal(keeps(w), false);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case whose ground can't be read, or moved nobody knows how, is never held until its preparer settles it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const board = await entityOf(w, "body", "Harbor Board");
    const norm = await lawIn(w, document, { citation: "Harbor Code 1", issuer: { entity: board } });
    const rule = { target: { kind: "standard", norm, portion: null } } as never;
    const question = await finding(w, document, undefined, [await dutyIn(w, document), rule]);
    const { preparation } = await prepare(w, await draftReady(w, question, document));
    const stands = async () => (await readBack(w, preparation)).state;
    const named = { project: TIPS, preparation };
    slotsOf(w).moved.outward = Number.NaN;
    assert.deepEqual(await stands(), { is: "undetermined" });
    assert.deepEqual((await w.done("ann", C.settlePrepared, named)).state, { is: "undetermined" });
    slotsOf(w).moved.outward = 0;
    assert.deepEqual(await stands(), { is: "held" });

    // Whose legs share an origin turns on every line above whoever issued a law that one names; and where another rests on
    // a duty that fell due, only judging the case whole tells whether one more bears on it.
    const city = await entityOf(w, "institution", "Port City");
    await w.done("ann", recordLine, {
      ...{ kind: "part_of", from: board, to: city, role: null, capacity: null, title: null, valid: { valid: {} } },
      basis: { testimony: { author: "ann", statement: "I know." } },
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

    // What can't be told to have moved is found by judging the case whole.
    slotsOf(w).moved.outward = Number.NaN;
    slotsOf(w).outward = { acts: [], risk: "file_with_caution" };
    assert.deepEqual(await stands(), { is: "undetermined" });
    const voided = { is: "void", why: ["actions_changed"], findings: [] };
    assert.deepEqual((await w.done("ann", C.settlePrepared, named)).state, voided);
    // While that can't be told, its text is the consumer's to clear.
    assert.equal(keeps(w), true);
    await w.pass(DAY);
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
    await publish(w, read, await filesOf(w, read, bytes));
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

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a case goes from each state to each it can reach, and what is published stands whatever voided it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { draft, bytes } = await ready(w);
    const { preparation, as } = await prepare(w, draft);
    const stands = async () => {
      const { state: reads, text } = await readBack(w, preparation);
      assert.equal(text !== null, reads.is === "held" || reads.is === "undetermined");
      assert.deepEqual(C.heldStateOf(preparationOf(w), TIPS as Id<string>, preparation), reads);
      return reads;
    };
    const document = value(readCaseDocument((await readBack(w, preparation)).text ?? ""));
    const files = await filesOf(w, document, bytes);
    const untold = (is: boolean) => {
      slotsOf(w).moved.determined = is ? Number.NaN : 0;
    };
    for (const is of [false, true, false, true]) {
      untold(is);
      assert.deepEqual(await stands(), { is: is ? "undetermined" : "held" });
    }
    // One that can't be told can be ended too, and what can be told again changes nothing of that.
    const ended = { is: "void", why: ["ended"], findings: [] };
    assert.deepEqual((await w.done("ann", C.endHold, { project: TIPS, preparation, reason })).state, ended);
    assert.deepEqual(await stands(), ended);
    untold(false);
    assert.deepEqual(await stands(), ended);
    await publish(w, document, files);
    const published = { is: "published", as };
    assert.deepEqual(await stands(), published);
    slotsOf(w).moved.outward += 1;
    await w.pass(DAY);
    assert.deepEqual(await stands(), published);
    assert.equal(C.preparedWasPublished(preparationOf(w), TIPS as Id<string>, preparation, as).ok, true);
    const { moved } = C.heldMovedAfter(preparationOf(w), TIPS as Id<string>, null, 10);
    assert.deepEqual(
      moved.map((one) => one.state),
      [ended, published],
    );
  },
});
