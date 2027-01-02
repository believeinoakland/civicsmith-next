// To whom it is told what was decided of a duty noticed as overdue: whoever decided it, and whoever was told that the
// duty was overdue, or reads it so; nobody else can tell that anything was decided.
import assert from "node:assert/strict";
import { declareObligation, matchOccurrence, obligationOf, reviseObligation } from "@civicsmith/substrate-obligations";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, HOUR, START, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import {
  decideNoticed,
  decisionsBy,
  holdHypothesis,
  noticedDecisions,
  noticedFindings,
  readHypothesis,
  readNoticed,
} from "../../contract.ts";
import { idOf, instance, noticing, row, said, stated, understandingOf, world } from "./world.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
const clerkOf = (w: World) => entity(w, "office", "Office of the Port Clerk");
/** A duty of an office's, due on the fifth of January 2026 where nothing else is given. */
async function owed(w: World, obligor: string, over: object = {}) {
  const fields = {
    ...{ modality: "duty", obligor, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
    performance: { act: "Hand over the ledger.", moneyFacts: [], reaches: [] },
    source: { kind: "dependency", why: "The audit needs it." },
    trigger: { kind: "date", date: day("2026-01-05") },
    due: { basis: "window", date: null },
    ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null, focus: null },
    ...over,
  };
  return (await w.done("ann", declareObligation, { clause: "the audit's deadline", fields })).obligation;
}
/** A meeting of an office's on a day, held from a letter. */
async function met(w: World, office: string, written: string, value: string) {
  const { document } = await bring(w, `The office met on ${written}.\n`);
  const passage = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "meeting", status: "scheduled", passage, directness: "direct", where: null, within: null },
    date: { passage, kind: "meeting", value: day(value), method: "read" },
    concerns: [office],
  });
  return { document, event: id };
}
/** What a check noticed for no project, as the member reads it. */
async function found(w: World, who: Who, check: string) {
  const { items } = await w.done(who, noticedFindings, { project: null, states: null, after: null, limit: 50 });
  return items.find((one) => one.check === check) ?? assert.fail(`${check} isn't noticed`);
}
async function decide(w: World, who: Who, check: string, as: "deferred" | "set_aside") {
  const { finding } = await found(w, who, check);
  await w.done(who, decideNoticed, { finding, project: null, decide: as, reason: said("After the audit.") });
  return finding;
}
const decisions = (w: World, who: Who, finding: string | null = null, limit = 50) =>
  w.done(who, noticedDecisions, { project: null, finding, after: null, limit });

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "of a duty kept from a member no decision is told but their own, and neither a page nor the last tells of another":
    async (state, env) => {
      const w = world(state, env);
      noticing(w).checks.push({
        ...{ check: "bids", version: 1, project: null, rate: "0.10" },
        instances: [instance([row(w, "one")], at(START))],
      });
      const { document } = await bring(w, "The clerk hands over the ledger each January.\n");
      const cites = [{ document, extent: paragraph(0) }];
      const source = { kind: "practice", statement: "The clerk hands it over.", cites };
      const duty = await owed(w, await clerkOf(w), { source });
      await decide(w, "cy", "bids", "deferred");
      const finding = await decide(w, "dee", duty, "deferred");
      await limit(w, document, [DUES]);
      await decide(w, "cy", duty, "set_aside");

      const told = async (who: Who, of: string | null = null, most = 50) => {
        const { items, next } = await decisions(w, who, of, most);
        return [items.map(({ check, decision, last }) => [check, decision.did, last]), next === null];
      };
      const bids = ["bids", "deferred", true];
      // `isLast` passes over what `tells` keeps from Dee, and finds their own.
      assert.deepEqual(await told("dee"), [[[duty, "deferred", true], bids], true]);
      assert.deepEqual(await told("cy"), [[[duty, "set_aside", true], [duty, "deferred", false], bids], true]);
      // `tells` is asked before the page is cut: two newer ones leave no trace on a page of one.
      assert.deepEqual(await told("bo", null, 1), [[bids], true]);
      assert.deepEqual(await told("bo", finding), [[], true]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever sees a duty and not the letter that dates what set it off isn't told that it was decided on": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const clerk = await clerkOf(w);
    const { document } = await met(w, clerk, "December 1, 2026", "2026-12-01");
    await limit(w, document, [DUES]);
    const trigger = { kind: "event", eventKind: "meeting", entity: clerk };
    const duty = await owed(w, clerk, { trigger, due: { basis: "window", date: day("2026-12-10") } });
    await decide(w, "cy", duty, "deferred");
    await w.pass(HOUR);
    assert.ok(obligationOf(obligationsOf(w), await w.as("bo"), duty, "2026-12-22").ok);
    assert.deepEqual((await decisions(w, "bo")).items, []);
    // Ann, who sees the letter, reads it overdue by the same day: `saidOf` gives what was kept.
    const { items } = await decisions(w, "ann");
    assert.deepEqual(
      items.map(({ now, said: kept }) => [now, kept?.instances.length]),
      [["noticed", 1]],
    );
  },

  // canon:bwp4zd — Setting a finding aside is recorded with its reason
  "once the duty is met, whoever was told that it was overdue still reads what was decided, and what was noticed then":
    async (state, env) => {
      const w = world(state, env);
      const clerk = await clerkOf(w);
      const duty = await owed(w, clerk);
      await w.pass(HOUR);
      await decide(w, "dee", duty, "deferred");
      const occurrence = (await found(w, "dee", duty)).instances[0]?.subject ?? assert.fail("nothing is overdue");
      const { event } = await met(w, clerk, "January 4, 2026", "2026-01-04");
      const match = { obligation: duty, occurrence, event, exception: null, payment: null };
      await w.done("ann", matchOccurrence, { ...match, reason: "It is the hand-over." });
      const { items } = await decisions(w, "bo");
      assert.deepEqual(
        items.map(({ last, now, said: kept }) => [now, last, kept?.instances.map(({ subject }) => subject)]),
        [["no_longer", true, [occurrence]]],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a decision doesn't tell another member a day by which the duty was due that they were never told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const duty = await owed(w, await clerkOf(w));
    await decide(w, "cy", duty, "deferred");
    // Before any change is recorded, so that by the fifth it was overdue to nobody but whoever looked.
    const changes = { due: { basis: "window", date: day("2026-01-10") } };
    await w.done("ann", reviseObligation, { obligation: duty, changes, reason: "It was read again." });
    const told = async (who: Who) =>
      (await decisions(w, who)).items.map(({ now, said: kept }) => [now, kept?.instances[0]?.at ?? null]);
    assert.deepEqual(await told("bo"), [["noticed", null]]);
    // The first instant after the fifth, in Los Angeles.
    assert.deepEqual(await told("cy"), [["noticed", "2026-01-06T08:00:00Z"]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "neither a pursuit, a hypothesis nor a refusal tells by a finding's key, which can be worked out, that a duty was overdue":
    async (state, env) => {
      const w = world(state, env);
      const source = noticing(w);
      const duty = await owed(w, await clerkOf(w));
      const { finding } = await found(w, "ann", duty);
      const reason = said("After the audit.");
      await w.done("ann", decideNoticed, { finding, project: TIPS, decide: "deferred", reason });
      const question = await opened(w, "Who keeps the ledger?");
      const from = { question, project: null, fromFinding: finding };
      const { hypothesis } = (await w.done("ann", holdHypothesis, { ...stated(), ...from })).hypothesis;
      // Before any change is recorded, so that nobody but Ann ever read it overdue.
      const changes = { due: { basis: "window", date: day("2027-06-01") } };
      await w.done("ann", reviseObligation, { obligation: duty, changes, reason: "It was read again." });

      const pursued = async (who: Who) =>
        (await decisionsBy(understandingOf(w), await w.as(who), [idOf(TIPS)], null, 50)).map(({ did }) => did);
      assert.deepEqual([await pursued("ann"), await pursued("bo")], [["deferred"], []]);
      const fromFor = async (who: Who) =>
        (await w.done(who, readHypothesis, { hypothesis, after: null, limit: 50 })).hypothesis.fromFinding;
      assert.deepEqual([await fromFor("ann"), await fromFor("bo")], [finding, null]);
      // With another source silent, a key that is held is refused as one that isn't.
      source.silent = true;
      const refused = (key: string) =>
        w.refused("bo", readNoticed, { finding: key, project: null, after: null, limit: 50 });
      assert.deepEqual([await refused(finding), await refused("none")], ["noticed_unread", "noticed_unread"]);
    },
});
