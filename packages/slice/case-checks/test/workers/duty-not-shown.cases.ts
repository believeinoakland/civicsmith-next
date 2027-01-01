// What a case says of a cited duty where only a paper limited to another project shows that the law behind it began after the
// day that set it running, that the event which did was on another day, or that its due day is counted by the closed days of
// another office: the duty as the project's own papers have it, and
// that a record not shown disagrees, whoever composes it; and nothing of the kind where everybody
// may see that a law whose text is sold had ended.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { drawCaseId } from "@civicsmith/slice-publication";
import { registerGoverningLines, registerOfficeReader } from "@civicsmith/substrate-calendar";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdPortion } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { lineKinds, officeReadAs, recordLine, seededOffice, seedOffices } from "@civicsmith/substrate-organisations";
import { holdEvent, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { pinsOf } from "../../src/pins.ts";
import type { OnDuty } from "./ended-duty.ts";
import { lookedAt } from "./judged-act.ts";
import { conflicts, disclosed, repeals, saysIt, stated, theirs } from "./rules-by.ts";
import { CODE, composed, drafted, finding, kept, normIn, pause, standard, wants, worded } from "./support.ts";
import { world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
/** An event that a public page dates, of the office given or of nobody. */
async function dated(w: World, kind: string, on: string, concerns: readonly string[] = []) {
  const { document } = await capture(w, `https://port.example.gov/${kind}-${on}`, `The ${kind} of ${on}.`);
  const passage = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind, status: "scheduled", passage, directness: "direct", where: null, concerns, within: null },
    date: { passage, kind: "meeting", value: day(on), method: "typed" },
  } as never);
  return { event: String(id), document };
}
/** One that a member's own word dates, which everybody may see. */
const known = async (w: World, on: string): Promise<string> => {
  const attestation = { testimony: { basis: "The clerk said so.", date: day(on) } };
  const its = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null, attestation };
  return String((await w.done("ann", holdEvent, its as never)).id);
};
const port = async (w: World) =>
  (await w.done("ann", createEntity, { kind: "office", label: "Port Office", aliases: [] })).entity;
/** A finding that rests on a duty of the office under a law, and its case, composed as often as is asked. */
async function onDuty(
  w: World,
  obligor: string,
  {
    period = {},
    by,
    due = { basis: "window", date: "date" in by ? day("2026-12-01") : null },
    isSold = false,
    looked = [],
  }: {
    readonly period?: { readonly start?: string; readonly end?: string };
    readonly by: object;
    readonly due?: object;
    readonly isSold?: boolean;
    readonly looked?: readonly string[];
  },
) {
  const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
  const bound = (event: string | undefined) => (event === undefined ? { stated: false } : { stated: true, event });
  const over = { start: bound(period.start), end: bound(period.end) };
  const norm = await normIn(w, code, { ...(isSold ? standard() : {}), period: over });
  const path = isSold ? "4" : null;
  const passage = { document: code, extent: paragraph(1) };
  if (path !== null) await w.done("ann", holdPortion, { norm, path, passage, requires: [] } as never);
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "each year",
    fields: {
      ...{ modality: "duty", obligor, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm, path },
      trigger: by,
      due: "after" in due ? { ...due, cites: passage } : due,
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const occurrence = occurrences[0]?.key ?? assert.fail("the duty has no occurrence");
  const question = await finding(w, [{ target: { kind: "occurrence", obligation, occurrence } } as never]);
  const draft = await drafted(w, [question], [code, ...looked]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const compose = async (who: Who = "ann") => {
    await pause();
    await w.pass(SECOND);
    return composed(w, draft, { as }, who, worded(question));
  };
  return { question, norm, draft, compose };
}
/** Of a duty on which a paper of the other project disagrees, by what each owner is told: one conflict at the leg, of no end;
 *  and that it is void once that paper is open. */
async function disagrees(w: World, { question, draft, compose }: Awaited<ReturnType<typeof onDuty>>, hidden: string) {
  const told = [stated(question, { to: "leg", finding: findingKey(question), leg: 0 }, "Inspect every pier")];
  const shown: string[] = [];
  for (const [who, unseen] of [
    ["ann", false],
    ["bo", true],
  ] as const) {
    const made = await compose(who);
    assert.deepEqual(disclosed(made), told, who);
    assert.deepEqual(
      conflicts(made).map((one) => [one.stated, one.unseen, one.end]),
      [["record_not_shown", unseen, { leg: 0, last: null }]],
      who,
    );
    assert.ok(!wants(made).includes("cited_again") && !wants(made).includes("in_your_sight"), who);
    assert.ok(!JSON.stringify([made.evidence.facts, made.pins]).includes(hidden), who);
    shown.push(...conflicts(made).map((one) => String(one.shown)));
  }
  assert.equal(shown[0], shown[1], "what is acknowledged is the same whatever an owner sees");
  const [one] = conflicts(await compose());
  const of = { conflict: String(one?.conflict), finding: question };
  await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: String(shown[0]), of });
  await w.settle();
  const made = await compose();
  assert.deepEqual([wants(made), disclosed(made)], [[], told]);
  assert.deepEqual(lookedAt(w, kept(made)), [[], false]);
  await w.done("ann", openToTeam, { documents: [hidden], reason: "They let me." });
  await w.settle();
  const [causes] = lookedAt(w, kept(made));
  assert.ok((causes as readonly string[]).includes("conflict_moved"));
}
const onLeg = (made: C.CaseComposed) => (made.evidence.facts.chain?.[0]?.legs[0] as unknown as OnDuty).occurrence;

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a law that began, by a paper limited to another project alone, only after the day that set the duty running is a conflict with a record not shown, and the duty and the day it was due stand":
    async (state, env) => {
      const w = world(state, env);
      const begins = await known(w, "2020-01-01");
      const by = { kind: "date", date: day("2026-11-01") };
      const on = await onDuty(w, await port(w), { period: { start: begins }, by });
      const before = await on.compose();
      assert.deepEqual([wants(before), disclosed(before)], [[], []]);
      const hidden = await saysIt(w, begins, "2026-11-20", DUES);
      assert.deepEqual(lookedAt(w, kept(before)), [[], true], "only whoever prepared it can read the duty again");
      assert.equal(onLeg(await on.compose("bo")).due?.value, "2026-12-01");
      await disagrees(w, on, hidden);
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "another day of the event that set the duty running, by such a paper, is the same conflict": async (state, env) => {
    const w = world(state, env);
    const office = await port(w);
    const award = await dated(w, "award", "2026-12-01", [office]);
    const by = { kind: "event", eventKind: "award", entity: office };
    const on = await onDuty(w, office, { by, looked: [award.document] });
    assert.deepEqual(disclosed(await on.compose()), []);
    const hidden = await saysIt(w, award.event, "2026-12-15", DUES);
    await disagrees(w, on, hidden);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "such papers that leave the duty as the case has it, on an end of its law after it was due, or a repeal years on, send nobody to look again, and keep nobody from the case":
    async (state, env) => {
      const w = world(state, env);
      const ends = await known(w, "2030-12-31");
      const by = { kind: "date", date: day("2026-11-01") };
      const on = await onDuty(w, await port(w), { period: { end: ends }, by });
      const before = await on.compose();
      assert.deepEqual([wants(before), disclosed(before)], [[], []]);
      await saysIt(w, ends, "2026-12-05", DUES);
      assert.deepEqual(lookedAt(w, kept(before)), [[], false], "an end once it was due");
      await repeals(w, await theirs(w, "Order 1", "2031-01-01"), on.norm, "2031-01-01");
      await w.settle();
      assert.deepEqual(lookedAt(w, kept(before)), [[], false], "a repeal of 2031");
      for (const who of ["ann", "bo"] as const) {
        const made = await on.compose(who);
        assert.deepEqual([conflicts(made), disclosed(made), onLeg(made).due?.value], [[], [], "2026-12-01"], who);
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a paper of another project that gives the event the same day keeps no owner from the case, though it governs":
    async (state, env) => {
      const w = world(state, env);
      const office = await port(w);
      const award = await dated(w, "award", "2026-12-01", [office]);
      const by = { kind: "event", eventKind: "award", entity: office };
      const on = await onDuty(w, office, { by, looked: [award.document] });
      // To Bo, who chose no credit for publishing, that is lacking before as after.
      const before = { ann: await on.compose(), bo: await on.compose("bo") };
      const hidden = await saysIt(w, award.event, "2026-12-01", DUES);
      assert.deepEqual(lookedAt(w, kept(before.ann)), [[], false]);
      for (const who of ["ann", "bo"] as const) {
        const made = await on.compose(who);
        assert.deepEqual([wants(made), disclosed(made)], [wants(before[who]), []], who);
        assert.ok(!JSON.stringify([made.evidence.facts, made.pins]).includes(hidden), who);
      }
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a line between offices, by such a paper alone, that has the duty counted by another office's closed days is the same conflict, and the day stands by the lines that the project has":
    async (state, env) => {
      const w = world(state, env);
      const [calendar, organisations] = [calendarOf(w), organisationsOf(w)];
      value(registerGoverningLines(calendar, [lineKinds(organisations).lines.part_of]));
      const reader: Parameters<typeof registerOfficeReader>[1] = (ctx, named) => {
        const office = officeReadAs(organisations, named);
        return { office, rule: seededOffice(organisations, ctx, office)?.rule ?? null };
      };
      value(registerOfficeReader(calendar, reader));
      const { created } = await w.done("ann", seedOffices, {});
      const clerk = created.find(({ rule }) => rule.entry.startsWith("counterparties/Town Clerk/"))?.office;
      const desk = await port(w);
      // The clerk's office is closed on the Friday, a day on which the town's others work.
      const by = { kind: "date", date: day("2026-08-13") };
      const due = { basis: "rule", statedBy: "law", norm: null, after: { days: 1, count: "business" } };
      const on = await onDuty(w, desk, { by, due });
      const before = await on.compose();
      assert.deepEqual([wants(before), disclosed(before), onLeg(before).due?.value], [[], [], "2026-08-14"]);
      assert.deepEqual(lookedAt(w, kept(before)), [[], false]);

      const { document: hidden } = await bring(w, "The desk is the clerk's.", { limitedTo: [DUES] });
      await w.done("ann", recordLine, {
        ...{ kind: "part_of", from: desk, to: clerk, role: null, capacity: null, title: null },
        valid: { valid: { from: "2020-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" } },
        basis: { passage: { document: hidden, extent: paragraph(0) } },
      } as never);
      await w.settle();
      assert.deepEqual(lookedAt(w, kept(before)), [[], true], "only whoever prepared it can read the duty again");
      for (const who of ["ann", "bo"] as const) assert.equal(onLeg(await on.compose(who)).due?.value, "2026-08-14");
      await disagrees(w, on, hidden);
      assert.equal(onLeg(await on.compose()).due?.value, "2026-08-15");
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a duty from a section of a standard that is sold, which everybody may see to have ended before it fell due, is told so, and is no conflict with a record not shown":
    async (state, env) => {
      const w = world(state, env);
      const ends = await known(w, "2026-11-15");
      const by = { kind: "date", date: day("2026-11-01") };
      const on = await onDuty(w, await port(w), { period: { end: ends }, by, isSold: true });
      for (const who of ["ann", "bo"] as const) {
        const made = await on.compose(who);
        assert.deepEqual(conflicts(made), [], who);
        const [its] = (pinsOf(made.pins) ?? assert.fail("no pins")).derived;
        assert.equal(its?.ended, true, who);
      }
    },
});
