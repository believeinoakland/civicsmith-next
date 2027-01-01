// What was matched to a duty before an event of it had a paper that somebody sees: they read the duty as if nobody had
// matched it, and nothing tells them that somebody did.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import {
  addParticipant,
  attest,
  type DatedFactId,
  datedFactOf,
  holdEvent,
  mergeEvents,
  partEvents,
  withdrawEvent,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { occurrenceAt, standsOn, transitionsFor } from "../../contract.ts";
import { event, expunged, firePass, givesWay, heldFact, PROJECT_A, PROJECT_B, value, wrote } from "./support.ts";
import { OVERDUE, town } from "./vote-town.ts";

const DAY = "2026-02-26";
const MET = ["kept", "met", "As I read it."];
const NOTHING = ["kept", OVERDUE, null];

/** The town, whose vote all see; and a letter of 26 February that a paper of project A alone tells of, which Ann matched
 *  to the vote's duty. */
async function matchedByLetter(s: DurableObjectState) {
  const all = await town(s, false, PROJECT_B);
  const { w, ann, ada, duty, kept, now } = all;
  const paperOf = (fact: DatedFactId): string => datedFactOf(w.time, ada, fact)?.passage.document ?? "";
  const first = await heldFact(w, DAY, PROJECT_A);
  const given = { kind: "communication", status: "scheduled", where: null, concerns: [], within: null };
  const byPaper = async (datedFact: DatedFactId) =>
    (await wrote(w, holdEvent, { ...given, attestation: { datedFact, passage: null } }, ada)).id;
  const letter = await byPaper(first);
  await all.met(ann, kept, letter, "As I read it.");
  const occurrence = async (ctx: CallContext) => {
    const asked = { obligation: duty, occurrence: occurrenceKeyOf(duty, "event", kept), asOf: now() };
    return value(await occurrenceAt(w.obligations, ctx, asked)).occurrence;
  };
  return { ...all, letter, byPaper, paper: paperOf(first), paperOf, occurrence };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "what was matched while only one project knew of the vote stays theirs once all do, until somebody matches it again":
    async (s) => {
      const { w, ann, bo, eve, ada, at, council, kept, ...does } = await town(s, PROJECT_A, PROJECT_B);
      await does.excused(ada, kept, "Of the kept.");
      at("01:00");
      const said = { testimony: { basis: "It was in the paper.", date: "2026-03-05" } };
      const { attestations } = await wrote(w, attest, { event: kept, attestation: said }, ada);
      const attestation = attestations.find(({ by }) => "testimony" in by)?.id;
      await wrote(w, addParticipant, { event: kept, entity: council, role: "decider", attestation, vote: null }, ada);
      at("02:00");
      const theirs = ["kept", "discharged", "Of the kept."];
      assert.deepEqual([await does.read(ann), await does.read(ada)], [theirs, theirs]);
      assert.deepEqual([await does.read(eve), await does.read(bo)], [NOTHING, NOTHING]);
      at("03:00");
      await does.excused(ada, kept, "For all.");
      at("04:00");
      const all = ["kept", "discharged", "For all."];
      assert.deepEqual([await does.read(ann), await does.read(eve), await does.read(bo)], [all, all, all]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "joining the letter that met it into one that all know opens nothing, and who reads the match reads it by the letter that stands":
    async (s) => {
      const { w, ann, bo, ada, at, duty, kept, letter, paper, occurrence, ...does } = await matchedByLetter(s);
      at("01:00");
      const open = (await event(w, "communication", DAY)).id;
      at("02:00");
      await wrote(w, mergeEvents, { keep: open, absorb: letter, reason: "They are one letter." }, ada);
      at("03:00");
      assert.deepEqual([await does.read(ann), await does.read(bo)], [MET, NOTHING]);
      const hers = await occurrence(ann);
      assert.equal(hers.match?.event, open);
      const days = { earliest: "2026-03-05", latest: "2026-03-05" };
      const { on } = standsOn(w.obligations, ann, { obligation: duty, days, occurrence: hers });
      assert.ok(
        on.some((one) => one === paper),
        "whoever is shown that it was met must see the paper that it was met by",
      );
      const again = await does.met(ann, kept, letter, "It came in time.");
      assert.equal("event" in again && again.event, open, "no answer names the one that was joined");
      at("04:00");
      const all = ["kept", "met", "It came in time."];
      assert.deepEqual([await does.read(ann), await does.read(bo)], [all, all]);
      assert.equal((await occurrence(bo)).match?.event, open);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what somebody adds to the letter and withdraws again opens nothing either, and leaves it met to who had matched it":
    async (s) => {
      const { w, ann, bo, ada, at, letter, ...does } = await matchedByLetter(s);
      at("01:00");
      const attestation = { testimony: { basis: "I have it too.", date: DAY } };
      await wrote(w, attest, { event: letter, attestation }, ada);
      at("02:00");
      assert.deepEqual([await does.read(ann), await does.read(bo)], [MET, NOTHING]);
      await wrote(w, withdrawEvent, { event: letter, reason: "I took another for it." }, bo);
      at("03:00");
      assert.deepEqual([await does.read(ann), await does.read(bo)], [MET, NOTHING]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a match names a letter that was withdrawn by the id it had then, and tells nobody that it was joined with another since":
    async (s) => {
      const { w, ann, bo, ada, at, kept, letter, byPaper, occurrence, ...does } = await matchedByLetter(s);
      at("01:00");
      const attestation = { testimony: { basis: "I have it too.", date: DAY } };
      await wrote(w, attest, { event: letter, attestation }, ada);
      at("02:00");
      await does.met(bo, kept, letter, "As I have it.");
      at("03:00");
      await wrote(w, withdrawEvent, { event: letter, reason: "I took another for it." }, bo);
      at("04:00");
      const other = await byPaper(await heldFact(w, DAY, PROJECT_A));
      await wrote(w, mergeEvents, { keep: other, absorb: letter, reason: "They are one letter." }, ada);
      at("05:00");
      assert.deepEqual(await does.read(bo), ["kept", "undetermined", "As I have it."]);
      assert.deepEqual([(await occurrence(bo)).match?.event, (await occurrence(ann)).match?.event], [letter, other]);
    },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "whoever sees only the letter that was joined into another has what they matched since still, once the two are parted":
    async (s) => {
      const { w, ann, eve, ada, at, kept, letter, byPaper, ...does } = await matchedByLetter(s);
      const other = await byPaper(await heldFact(w, DAY, PROJECT_B));
      at("01:00");
      await wrote(w, mergeEvents, { keep: other, absorb: letter, reason: "They are one letter." }, ada);
      at("02:00");
      await does.met(ann, kept, other, "It came in time.");
      at("03:00");
      const all = ["kept", "met", "It came in time."];
      assert.deepEqual([await does.read(ann), await does.read(eve)], [all, all]);
      await wrote(w, partEvents, { event: letter, theirs: [], reason: "They are two." }, ada);
      at("04:00");
      assert.deepEqual([await does.read(ann), await does.read(eve)], [all, NOTHING]);
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "neither the record of it nor a note of what was removed tells of the match, though the paper that it was made by is gone":
    async (s) => {
      const { w, ann, bo, ada, at, duty, letter, paper, paperOf, occurrence, ...does } = await matchedByLetter(s);
      const key = (await occurrence(ann)).key;
      const told = async (ctx: CallContext) => {
        const asked = { obligation: duty, occurrence: key, knownOn: null, after: null, limit: 50 };
        return value(await transitionsFor(w.obligations, ctx, asked)).items.map(({ state }) => state);
      };
      const passes = async (...times: readonly string[]) => {
        for (const time of times) {
          at(time);
          await firePass(w);
        }
      };
      await passes("00:10", "00:20");
      assert.deepEqual([await told(ann), await told(bo)], [["met"], [OVERDUE]]);
      at("01:00");
      const more = await heldFact(w, DAY);
      await wrote(w, attest, { event: letter, attestation: { datedFact: more, passage: null } }, ada);
      await passes("02:00", "02:10");
      assert.deepEqual([await told(ann), await told(bo)], [["met"], [OVERDUE]]);
      at("03:00");
      await expunged(w, paper, { ground: "confidential" });
      await passes("04:00", "04:10");
      assert.ok(!(await told(bo)).includes("met"));
      assert.deepEqual([await does.read(ann), await does.read(bo)], [MET, NOTHING]);
      at("05:00");
      const openly = paperOf(more);
      await givesWay(w, openly, paper);
      at("06:00");
      const removed = async (ctx: CallContext) =>
        (await occurrence(ctx)).matchRemoved.map(({ document }): string => document);
      assert.ok((await removed(ann)).includes(openly));
      assert.deepEqual(await removed(bo), []);
    },
});
