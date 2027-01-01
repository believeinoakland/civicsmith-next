// Which dates of a duty went with an event of which something was withdrawn, as recorded by mistake, as each could see it;
// that a calculation which goes by such an event is why it can't be told whether the duty was met; and by which papers what
// is told of either was seen.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, bringEventBack, datedFactOf, holdEvent, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, occurrencesFor, standsOn } from "../../contract.ts";
import {
  at,
  day,
  declared,
  entity,
  event,
  fields,
  heldFact,
  norm,
  PROJECT_A,
  PROJECT_B,
  payment,
  staleWhen,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";
import { town } from "./vote-town.ts";

const AFTER = "2026-03-20T12:00:00Z";
const DAYS = { from: "2025-06-01", to: "2027-06-01" };
const due = { basis: "window", date: day("2026-02-20") };
const reason = "I read the wrong line.";
const read = async (w: World, obligation: string, ctx: CallContext = w.ctx.ann, days: object = DAYS) =>
  value(await occurrencesFor(w.obligations, ctx, { obligation, asOf: AFTER, ...DAYS, ...days } as never));
/** The events from which no date is counted any more, as a call is told them. */
const went = async (...of: Parameters<typeof read>) => (await read(...of)).withdrawn?.map(({ event }) => event);
/** An event told by one paper that project A alone sees, and that paper. */
async function byPaper(w: World, kind: string, on: string, concerns: readonly string[]) {
  const attestation = { datedFact: await heldFact(w, on, PROJECT_A), passage: null };
  const given = { kind, status: "scheduled", attestation, where: null, concerns, within: null };
  const { id } = await wrote(w, holdEvent, given, w.ctx.ada);
  const paper: string = datedFactOf(w.time, w.ctx.ada, attestation.datedFact)?.passage.document ?? assert.fail("held");
  return { id, paper };
}

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  "a duty tells which date went with an event that was withdrawn, and when, with no pass run, for the days asked, and until it is brought back":
    async (s) => {
      const w = await world(s);
      at(w, AFTER);
      const council = await entity(w, "body", "Selectboard");
      const trigger = { kind: "event", eventKind: "vote", entity: council };
      const duty = await declared(w, fields(council, await norm(w), { trigger, due }));
      const vote = (await event(w, "vote", "2026-02-02", [council])).id;
      const [{ key } = assert.fail("the vote sets it off")] = (await read(w, duty)).occurrences;
      assert.equal(await went(w, duty), undefined);
      await wrote(w, withdrawEvent, { event: vote, reason });
      const { occurrences, withdrawn = [] } = await read(w, duty);
      assert.deepEqual(
        [occurrences, withdrawn.map((one) => [one.key, one.event, Date.parse(one.at)])],
        [[], [[key, vote, Date.parse(AFTER)]]],
      );
      assert.equal(await went(w, duty, w.ctx.ann, { from: "2026-02-03" }), undefined);
      await wrote(w, bringEventBack, { event: vote });
      assert.equal(await went(w, duty), undefined);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "it is told by what each could see: to nobody who never saw that the event was the office's, nor of one that stands, its day being worked out again or not":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      at(w, AFTER);
      const council = await entity(w, "body", "Selectboard");
      const trigger = { kind: "event", eventKind: "vote", entity: council };
      const duty = await declared(w, fields(council, await norm(w), { trigger, due }));
      // Of the first Ann's word says whose it was, and a paper that Bo doesn't see attests it too; of the second, the paper.
      const first = (await event(w, "vote", "2026-02-02", [council])).id;
      const paper = { datedFact: await heldFact(w, "2026-02-02", PROJECT_A), passage: null };
      await wrote(w, attest, { event: first, attestation: paper }, w.ctx.ada);
      const second = (await byPaper(w, "vote", "2026-02-03", [council])).id;
      const word = { testimony: { basis: "I was there.", date: "2026-02-03" } };
      await wrote(w, attest, { event: second, attestation: word });
      for (const event of [first, second]) await wrote(w, withdrawEvent, { event, reason }, bo);
      const told = async () => [await went(w, duty, ann), await went(w, duty, bo)];
      assert.deepEqual(await told(), [[first], [first]]);
      assert.deepEqual(
        (await read(w, duty)).occurrences.map(({ trigger: { ref } }) => ref),
        [second],
      );
      staleWhen(s, second);
      assert.deepEqual(await told(), [[first], [first]]);
      // One of which Bo never saw anything.
      await wrote(w, withdrawEvent, { event: (await byPaper(w, "vote", "2026-02-04", [council])).id, reason }, ann);
      const [hers = [], his] = await told();
      assert.deepEqual([hers.length, his], [2, [first]]);
    },

  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  "an event that lay outside the limits was no date of the duty, and none is told to be gone with it": async (s) => {
    const w = await world(s);
    at(w, AFTER);
    const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
    const limit = await payment(w, clerk, vendor, "$50,000.00");
    const onlyWhere = {
      ...{ from: { limit, including: false }, upTo: null },
      of: { kind: null, phase: "actual", stage: "paid" },
    };
    const trigger = { kind: "event", eventKind: "award", entity: clerk, onlyWhere };
    const duty = await declared(w, fields(clerk, await norm(w), { trigger, due }));
    const award = async (figure: string) => {
      const { id } = await event(w, "award", "2026-02-02", [clerk]);
      await payment(w, clerk, vendor, figure, [id]);
      return id;
    };
    const [small, big] = [await award("$10,000.00"), await award("$60,000.00")];
    for (const event of [small, big]) await wrote(w, withdrawEvent, { event, reason });
    assert.deepEqual(await went(w, duty), [big]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of two votes that were one, the date is told by each key that the reader knew, and by no other": async (s) => {
    const { w, ann, bo, eve, ada, at: clock, duty, kept, joined, ...does } = await town(s, PROJECT_A, PROJECT_B);
    clock("01:00");
    await does.join();
    clock("02:00");
    await wrote(w, withdrawEvent, { event: kept, reason }, ada);
    const told = async (ctx: CallContext) =>
      (await read(w, duty, ctx)).withdrawn?.map(({ key, event }) => [does.nameOf(key), event === kept]);
    const [own, other] = [
      ["kept", true],
      ["joined", true],
    ];
    assert.deepEqual(
      [await told(ada), await told(ann), await told(eve), await told(bo)],
      [[own, other], [own], [own, other], undefined],
    );
  },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a duty past its day whose calculation goes by a withdrawn event says so, before one that was never judged; and what is told of it, or of its match, was seen by that event's papers":
    async (s) => {
      const w = await world(s);
      at(w, AFTER);
      const clerk = await entity(w);
      const duty = await declared(w, fields(clerk, await norm(w), { due }));
      const one = async () => (await read(w, duty)).occurrences[0] ?? assert.fail("it has one occurrence");
      const { key } = await one();
      const days = { earliest: "2026-02-02", latest: "2026-02-02" };
      const on = async (): Promise<readonly string[]> =>
        standsOn(w.obligations, w.ctx.ann, { obligation: duty, days, occurrence: await one() }).on;

      const vote = await byPaper(w, "vote", "2026-02-01", [clerk]);
      await wrote(w, withdrawEvent, { event: vote.id, reason });
      const measured = (calculation: string, when: string, more = {}) => ({
        ...{ calculation: calculation as never, when: day(when) as never, current: true, meets: null },
        ...{ grade: { scale: "capture", letter: "B" } as never, ...more },
      });
      const unjudged = measured("CALC-1", "2026-02-05");
      w.fakes.evidence = new Map([[key, [unjudged]]]);
      assert.equal((await one()).reason, "measure_not_judged");
      const doubted = measured("CALC-2", "2026-02-10", { withdrawn: [vote.id] });
      w.fakes.evidence = new Map([[key, [unjudged, doubted]]]);
      const { state, reason: why } = await one();
      assert.deepEqual([state, why], ["undetermined", "event_withdrawn"]);
      const seenBy = await on();
      assert.deepEqual(
        ["CALC-1", "CALC-2", vote.id, vote.paper].map((id) => seenBy.includes(id)),
        [false, true, true, true],
      );

      w.fakes.evidence = new Map();
      const filing = await byPaper(w, "filing", "2026-02-16", [clerk]);
      const match = { obligation: duty, occurrence: key, event: filing.id, exception: null, payment: null };
      await wrote(w, matchOccurrence, { ...match, reason: "It was filed." });
      await wrote(w, withdrawEvent, { event: filing.id, reason });
      assert.equal((await one()).reason, "event_withdrawn");
      const matchedBy = await on();
      assert.deepEqual(
        [filing.id, filing.paper, vote.id].map((id) => matchedBy.includes(id)),
        [true, true, false],
      );
    },
});
