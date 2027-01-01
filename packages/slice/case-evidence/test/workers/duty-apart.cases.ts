// A cited duty that only a paper of another project tells otherwise: every owner reads it as the project's own papers have
// it, with word that something tells it otherwise to those who may see that; and one that an open paper takes away is gone.
// Ann works in both projects, Bo in the case's alone.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import * as C from "../../contract.ts";
import { evidenceOf, world } from "./world.ts";

/** A day, or a month. */
const day = (value: string) =>
  ({ value, precision: value.length === 10 ? "day" : "edtf", zone: "America/Los_Angeles" }) as const;
const reason = "It says so.";

/** An office; events whose days papers give; and duties of the office, under a rule whose first or last day such an event
 *  gives, set running on a day or by an event. */
async function begin(w: World) {
  const { entity: port } = await w.done("ann", createEntity, { kind: "office", label: "Port", aliases: [] });
  const event = async (kind: string, on: string): Promise<string> => {
    const { id } = await w.done("ann", holdEvent, {
      ...{ kind, status: "scheduled", where: null, concerns: [port], within: null },
      attestation: { testimony: { basis: "The clerk said so.", date: day(on) } },
    } as never);
    return String(id);
  };
  /** A paper gives an event another day, or calls it off, and governs: of the other project, or open to everybody. */
  const says = async (of: string, on: string, only: Id<string> | null, status: string | null = null) => {
    const given = only === null ? {} : { limitedTo: [only] };
    const { document } = await bring(w, `It was on ${on}, as ${only ?? "everybody"} has it.`, given);
    const passage = { document, extent: paragraph(0) };
    const { id: datedFact } = await w.done("ann", askForDate, {
      ...{ passage, kind: "meeting", value: day(on), method: "typed" },
    } as never);
    const attestation = { datedFact, passage };
    if (status !== null) await w.done("ann", setStatus, { event: of, status, attestation } as never);
    else {
      const { attestations } = await w.done("ann", attest, { event: of, attestation } as never);
      const its = String(attestations.at(-1)?.id);
      await w.done("ann", chooseGoverning, { event: of, attestation: its, reason: "It was written later." });
    }
    await w.settle();
    return String(document);
  };
  let made = 0;
  const duty = async (
    period: { readonly start?: string; readonly end?: string },
    by: object,
    isSold = false,
    due = "date" in by,
  ) => {
    const citation = isSold ? `PC ${++made}-2020` : `Harbour Ordinance ${++made}`;
    const { document } = await bring(w, `${citation}: every lease is posted by the first of February.`);
    const cites = { document, extent: paragraph(0) };
    const bound = (at: string | undefined) => (at === undefined ? { stated: false } : { stated: true, event: at });
    const { id: norm } = await w.done("ann", declareNorm, {
      ...{ citation, kind: isSold ? "standard" : "ordinance", issuer: { name: "Pier Institute" }, basis: null },
      held: { state: "text", text: [cites] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: { start: bound(period.start), end: bound(period.end) },
      ...{ supersedes: null, reason: "It binds the port.", inquiry: null, restrictedTo: null },
      detail: isSold
        ? { designation: `PC ${made}`, edition: "2020", editionDate: null, access: "reading_room", target: null }
        : null,
    } as never);
    if (isSold) await w.done("ann", holdPortion, { norm, path: "4", passage: cites, requires: [] } as never);
    const { obligation } = await w.done("ann", declareObligation, {
      clause: "by the first of February",
      fields: {
        ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
        performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
        source: { kind: "norm", norm, path: isSold ? "4" : null },
        trigger: by,
        due: { basis: "window", date: due ? day("2027-02-01") : null },
        ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
        ...{ delegation: null, reviews: null, focus: null },
      },
    } as never);
    const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
    const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
    const occurrence = occurrences[0]?.key ?? assert.fail("no occurrence");
    /** To the whole record, Ann and Bo: the day that set it running, `null` for no such duty, and whether that is told
     *  otherwise. `shownBy` takes the documents given as showing that day to each. */
    return async (shownBy: string[][] = []) => {
      const all = [];
      for (const ctx of [w.whole(), await w.as("ann"), await w.as("bo")]) {
        const { read, apart } = await C.dutyBehind(evidenceOf(w), ctx, TIPS, { obligation, occurrence, asOf });
        shownBy.push(read.ok ? (read.value.trigger?.passages ?? []).map((one) => String(one.document)) : []);
        const on = read.ok ? JSON.stringify(read.value.occurrence.derivation.triggerDate) : null;
        all.push([on === null ? null : (/\d{4}-\d\d-\d\d/.exec(on)?.[0] ?? on), apart]);
      }
      return all;
    };
  };
  return { port, event, says, duty };
}
const ON = { kind: "date", date: day("2026-11-01") };
/** As the project's own papers have it, told otherwise to whoever sees the other project; and the same to all. */
const apart = (on: string) => [
  [on, true],
  [on, true],
  [on, false],
];
const alike = (on: string | null) => [
  [on, false],
  [on, false],
  [on, false],
];

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a duty stands for every owner as the project's own papers have it, whatever a paper of another project tells: that its law began later or had ended, or that what set it running was on another day or was called off":
    async (state, env) => {
      const w = world(state, env);
      const { port, event, says, duty } = await begin(w);
      const [begins, ends] = [await event("meeting", "2020-01-01"), await event("meeting", "2030-12-31")];
      const [later, ended] = [await duty({ start: begins }, ON), await duty({ end: ends }, ON)];
      assert.deepEqual([await later(), await ended()], [alike("2026-11-01"), alike("2026-11-01")]);
      await says(begins, "2027-01-01", DUES);
      await says(ends, "2026-10-15", DUES);
      assert.deepEqual([await later(), await ended()], [apart("2026-11-01"), apart("2026-11-01")]);
      // An open paper that says the same leaves nobody with such a duty.
      await says(begins, "2027-01-01", null);
      await says(ends, "2026-10-15", null);
      assert.deepEqual([await later(), await ended()], [alike(null), alike(null)]);

      const award = await event("award", "2026-12-01");
      const awarded = await duty({}, { kind: "event", eventKind: "award", entity: port });
      assert.deepEqual(await awarded(), alike("2026-12-01"));
      await says(award, "2026-12-20", DUES);
      assert.deepEqual(await awarded(), apart("2026-12-01"));
      await says(award, "2026-12-01", DUES, "canceled");
      assert.deepEqual(await awarded(), apart("2026-12-01"));
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a paper of another project that gives the same day, or only the month of it, tells nothing otherwise, and isn't among what shows the day to anybody":
    async (state, env) => {
      const w = world(state, env);
      const { port, event, says, duty } = await begin(w);
      const award = await event("award", "2026-12-01");
      const awarded = await duty({}, { kind: "event", eventKind: "award", entity: port });
      const open = await says(award, "2026-12-01", null);
      for (const only of ["2026-12-01", "2026-12"]) {
        await says(award, only, DUES);
        const shownBy: string[][] = [];
        assert.deepEqual(await awarded(shownBy), alike("2026-12-01"), only);
        assert.deepEqual(shownBy, [[open], [open], [open]], only);
      }
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a paper of another project that was found not to give the day it is cited for tells nothing otherwise, though the duty is due by a day of its own":
    async (state, env) => {
      const w = world(state, env);
      const { port, event, says, duty } = await begin(w);
      const award = await event("award", "2026-12-01");
      const awarded = await duty({}, { kind: "event", eventKind: "award", entity: port }, false, true);
      daysReadOf(w).gives = () => false;
      await says(award, "2026-12-20", DUES);
      assert.deepEqual(await awarded(), alike("2026-12-01"));
      daysReadOf(w).gives = () => true;
      await says(award, "2026-12-21", DUES);
      assert.deepEqual(await awarded(), apart("2026-12-01"));
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a duty from a section of a standard that is sold is gone to every owner once an open paper shows that the standard had ended, and nothing says that a record not shown tells it otherwise":
    async (state, env) => {
      const w = world(state, env);
      const { event, says, duty } = await begin(w);
      const ends = await event("meeting", "2030-12-31");
      const sold = await duty({ end: ends }, ON, true);
      assert.deepEqual(await sold(), alike("2026-11-01"));
      await says(ends, "2026-10-15", null);
      assert.deepEqual(await sold(), alike(null));
    },
});
