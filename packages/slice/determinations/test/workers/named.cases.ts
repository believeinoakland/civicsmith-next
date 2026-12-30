// What an act is called outside the team, by a record that holds more of it than may be told.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { addIdentifier } from "@civicsmith/substrate-entities";
import {
  addParticipant,
  type EventId,
  holdEventFound,
  importSourceRows,
  mergeEvents,
  registerFollowReader,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { type ActTold, actHeld, actNamed } from "../../contract.ts";
import { day, entity, ZONE } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const ON = "2041-05-03";
type Held = {
  readonly kind?: string;
  readonly on?: string;
  readonly concerns?: readonly string[];
  readonly within?: string | null;
};
/** An event that a paper of its own states, on a day or at a minute, and that paper. */
async function stated(w: World, words: string, { kind = "award", on = ON, concerns = [], within = null }: Held = {}) {
  const { document } = await bring(w, words);
  const passage = { document, extent: paragraph(0) };
  const value = on.includes("T") ? { value: on, precision: "minute", zone: ZONE } : day(on);
  const held = await w.done("ann", holdEventFound, {
    ...{ kind, status: "scheduled", passage, directness: "direct", where: null, concerns, within },
    date: { passage, kind: "meeting", value, method: "read" },
  } as never);
  return { event: held.id, by: held.attestations[0]?.id ?? "", document: document as Id<string> };
}
type Stated = Awaited<ReturnType<typeof stated>>;
const takes = (w: World, { event, by }: Pick<Stated, "event" | "by">, who: string, role: string) =>
  w.done("ann", addParticipant, { event, entity: who, role, attestation: by, vote: null });
/** Has a member say that what two papers state is one event. */
const merged = (w: World, keep: Stated, absorb: Stated) =>
  w.done("ann", mergeEvents, { keep: keep.event, absorb: absorb.event, reason: "It is one award." });
/** A thing with a number that a paper of its own gives. */
async function numbered(w: World, kind: string, label: string, space: string, number: string) {
  const its = await entity(w, kind, label);
  const { document } = await bring(w, `${label} has the number ${number}.`);
  const basis = { document, extent: paragraph(0) };
  await w.done("ann", addIdentifier, { entity: its, space, value: number, valid: null, basis } as never);
  return { its, document: document as Id<string> };
}
/** What is told of an event where all papers may go but those named. */
const told = (w: World, office: string, event: EventId, not: readonly string[] = [], project = TIPS): ActTold =>
  actNamed(determinationsOf(w), { project, event, office: office as Id<string> }, null, null, (passages) =>
    passages.every(({ document }) => !not.includes(document)),
  );

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an act is told by what may go of the papers that show it, and what may not go reads as what nobody holds": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its: office, document: seat } = await numbered(w, "office", "City Council", "office", "SEAT-007");
    const pier = await numbered(w, "contract", "Pier repair", "contract", "2041-17");
    const acme = await entity(w, "institution", "Acme Paving");
    const meeting = await stated(w, "The council met.", { kind: "meeting" });
    const award = await stated(w, "The council awarded the pier.", { concerns: [office], within: meeting.event });
    const bare = await stated(w, "The council awarded something.", { on: "2041-06-07", concerns: [office] });
    // The minutes tell of the award too, and they alone say what it was for and to whom.
    const minutes = await stated(w, "The pier went to Acme.", { concerns: [pier.its] });
    await takes(w, minutes, acme, "party");
    await merged(w, award, minutes);

    const whole = told(w, office, award.event);
    assert.equal(
      whole.what,
      `An award of ${ON} to Acme Paving, concerning Pier repair (number 2041-17), at a meeting of the same day`,
    );
    assert.deepEqual([whole.lacks, whole.named.settles, whole.alike], [[], true, []]);
    assert.deepEqual(
      whole.from,
      [seat, pier.document, minutes.document, award.document, meeting.document].sort(),
      "whoever says it knows each paper that it rests on",
    );
    const without = told(w, office, award.event, [minutes.document]);
    assert.equal(without.what, `An award of ${ON}, at a meeting of the same day (what it concerned isn't given here)`);
    assert.equal(without.named.settles, false);
    assert.ok(!JSON.stringify([without.named, without.lacks, without.from]).includes(minutes.document));
    // One of which nobody holds what it was for reads alike.
    assert.equal(told(w, office, bare.event).what, "An award of 2041-06-07 (what it concerned isn't given here)");
    const noNumber = told(w, office, award.event, [pier.document]);
    assert.ok(noNumber.what.includes("concerning Pier repair, at"), noNumber.what);
    assert.deepEqual([noNumber.lacks, noNumber.named.settles], [["number"], false]);
    assert.equal(
      told(w, office, award.event, [award.document, minutes.document]).what,
      "An act (its kind, its day and what it concerned aren't given here)",
    );
    assert.equal(
      told(w, office, award.event, [meeting.document]).what,
      `An award of ${ON} to Acme Paving, concerning Pier repair (number 2041-17), within a larger event`,
    );
    // Of a vote it is never said that this is all: no other case is known by it, and else a reader could tell the two apart.
    const vote = await stated(w, "The council voted on the pier.", { kind: "vote", concerns: [pier.its] });
    const votes = [[], [pier.document]].map((not) => told(w, office, vote.event, not).named.settles);
    assert.deepEqual(votes, [false, false]);
    // A paper of another project's is none to this one, whatever may go.
    await limit(w, minutes.document, [DUES]);
    assert.equal(told(w, office, award.event).what, without.what);
    assert.equal(told(w, office, award.event, [], DUES).what, whole.what);
  },
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:zb3s07 — An identifier carries its scheme and basis, and what teams share is keyed on scheme identifiers
  "a person is told as one, two larger events as none, and an entry of a proceeding by the number that is published":
    async (state, env) => {
      const w = world(state, env);
      value(registerFollowReader(timeOf(w), () => ({ ok: true, value: true })));
      const office = await entity(w, "office", "City Council");
      const jo = await entity(w, "person", "Jo Marsh");
      const [first, other] = [
        await stated(w, "The council met.", { kind: "meeting" }),
        await stated(w, "The board met.", { kind: "hearing" }),
      ];
      const award = await stated(w, "Jo was awarded the kiosk.", { concerns: [office, jo], within: first.event });
      await takes(w, award, jo, "recipient");
      const acme = await entity(w, "institution", "Acme Paving");
      const sold = await stated(w, "Acme was awarded a stand.", { concerns: [acme], within: first.event });
      await takes(w, sold, acme, "recipient");
      const one = told(w, office, award.event);
      assert.deepEqual(one.alike, [], "a company is no person");
      assert.equal(one.what, `An award of ${ON} to a person, concerning a person, at a meeting of the same day`);
      assert.equal(one.named.settles, false);
      assert.ok(!JSON.stringify(one).includes("Jo Marsh") && !JSON.stringify(one).includes(jo));
      await merged(w, award, await stated(w, "The kiosk went at the hearing.", { within: other.event }));
      const two = told(w, office, award.event);
      assert.deepEqual([two.named.within, two.lacks.includes("within"), two.named.settles], [null, true, false]);
      // Of an act that its papers put at two, the words for one at either may mean it too.
      const inspected = await stated(w, "The clerk looked round.", { kind: "inspection" });
      const [atFirst, atOther, atThird] = [
        await stated(w, "The stall was awarded.", { within: first.event }),
        await stated(w, "The booth was awarded.", { within: other.event }),
        await stated(w, "The cart was awarded.", { within: inspected.event }),
      ];
      const alike = (its: Stated) => [...told(w, office, its.event).alike].sort();
      assert.deepEqual(alike(atFirst), [award.event, sold.event].sort());
      assert.deepEqual([alike(atOther), alike(atThird)], [[award.event], []]);

      // A name that says a rule was broken is no name to give, and leaves nothing of the thing to tell.
      const accused = await entity(w, "contract", "The lease that violated the charter");
      const lease = await stated(w, "The lease was awarded.", { on: "2041-06-07", concerns: [accused] });
      const three = told(w, office, lease.event);
      assert.equal(three.what, "An award of 2041-06-07 (what it concerned isn't given here)");
      assert.equal(three.named.settles, false);

      // Nor is one in which a person's name stands: its number tells it, and without one it is missing.
      const lent = await numbered(w, "contract", "Loan to Jo Marsh's kiosk", "contract", "2041-19");
      const loan = await stated(w, "The loan was awarded.", { on: "2041-06-08", concerns: [lent.its] });
      assert.equal(told(w, office, loan.event).what, "An award of 2041-06-08, concerning number 2041-19");
      const four = told(w, office, loan.event, [lent.document]);
      assert.equal(four.what, "An award of 2041-06-08 (what it concerned isn't given here)");
      assert.equal(four.named.settles, false);

      const court = await numbered(w, "proceeding", "In re the kiosk", "proceeding", "MC-41-0007");
      const unnumbered = await entity(w, "proceeding", "Another matter");
      const entries = [court.its, unnumbered].map((its) => ({
        ...{ system: "docket", key: `${its}:12`, kind: "order", date: ON },
      }));
      const { written } = await w.done("ann", importSourceRows, {
        ...{ body: office, from: ON, to: ON, rows: entries },
      });
      const [filed, unfiled] = written.map((event) => told(w, office, event));
      assert.deepEqual(filed?.named.rows, [
        { scheme: "docket MC-41-0007 (test-port-ellery/proceeding/MC-yy-####)", value: "12" },
      ]);
      assert.deepEqual(unfiled?.named.rows, []);
      assert.ok(filed?.what.includes("entered as 12 in docket MC-41-0007"), filed?.what);
      assert.ok(!filed?.what.includes("/proceeding/"), filed?.what);
      for (const id of [court.its, unnumbered]) assert.ok(!JSON.stringify([filed, unfiled]).includes(id));
    },
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
  "the team is told which other acts the words would fit, of those that its project sees and that may be the office's":
    async (state, env) => {
      const w = world(state, env);
      const { its: office } = await numbered(w, "office", "City Council", "office", "SEAT-007");
      const board = await entity(w, "office", "Harbour Board");
      const [pier, road] = [
        await numbered(w, "contract", "Pier repair", "contract", "2041-17"),
        await numbered(w, "contract", "Road repair", "contract", "2041-18"),
      ];
      const mine = await stated(w, "The pier was awarded.", { concerns: [pier.its] });
      const evening = await stated(w, "The road was awarded.", { concerns: [road.its] });
      const theirs = await stated(w, "The board awarded a lease.");
      await takes(w, theirs, board, "decider");
      await stated(w, "Another day's award.", { on: "2041-05-04" });
      const secret = await stated(w, "A secret award.");
      await limit(w, secret.document, [DUES]);

      const plain = told(w, office, mine.event);
      assert.deepEqual([plain.alike, plain.mayBeMore, plain.named.settles], [[], false, true]);
      // The paper that names the pier and the day may go; what shows its number may not, and the name alone parts them.
      assert.deepEqual(told(w, office, mine.event, [pier.document]).alike, []);
      const event = { project: TIPS, event: mine.event, office: office as Id<string> };
      const when = { kind: "award", when: { value: ON, precision: "day", zone: "America/Halifax" } } as never;
      const short = actNamed(determinationsOf(w), event, null, when, () => false);
      assert.deepEqual([short.alike, short.named.settles], [[evening.event], false]);
      const inDues = actNamed(determinationsOf(w), { ...event, project: DUES }, null, when, () => false);
      assert.deepEqual(inDues.alike, [evening.event, secret.event].sort());
    },
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:exh7c2 — Every world date-time is held with its precision and its zone
  "another act near midnight is found by the day of the zone in which the act is told, though the team is in another":
    async (state, env) => {
      const w = world(state, env);
      const office = (await entity(w, "office", "City Council")) as Id<string>;
      const [mine, other] = [
        await stated(w, "One award at night.", { on: "2041-06-10T02:30" }),
        await stated(w, "Another that night.", { on: "2041-06-10T02:45" }),
      ];
      const act = { project: TIPS, event: mine.event, office };
      const zone = "America/Los_Angeles";
      const its = actNamed(determinationsOf(w), act, { zone, days: null }, null, () => true);
      assert.deepEqual([its.named.days, its.alike], [{ first: "2041-06-09", last: "2041-06-09" }, [other.event]]);
      const { fitsAnother } = actHeld(determinationsOf(w), act, ZONE);
      assert.deepEqual(
        [zone, ZONE].map((by) => fitsAnother(its.named, by)),
        [true, false],
      );
    },
});
