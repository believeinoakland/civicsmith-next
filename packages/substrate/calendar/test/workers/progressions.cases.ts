// Progressions: declared flows and their versions, the items placed in an instance's stages, each stage's reading and
// the instance's grade derived on every read, exception documents, and members' decisions on the questions raised.
import assert from "node:assert/strict";
import { aliasAct, chooseGoverning, mergeEvents, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actOnLocalFact,
  decideQuestion,
  declareProgression,
  dischargeStage,
  dueDate,
  instancesFor,
  placeInStage,
  placingsIn,
  placingsOf,
  progressionOf,
  readInstance,
  readProgression,
  registerInForceResolver,
  stagesChangedAfter,
  takeOutOfStage,
} from "../../contract.ts";
import {
  act,
  DAY,
  document,
  entity,
  event,
  onPage,
  refusedWith,
  testimony,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const stage = (key: string, after: readonly string[], timing: unknown = null, extra: Record<string, unknown> = {}) => ({
  key,
  name: key,
  after,
  holds: "any",
  timing,
  required: "always",
  ...extra,
});

/** A meeting's flow: an agenda due on the meeting date, the meeting, and minutes within 10 days after it. */
const MEETING = [
  stage("agenda", ["meeting"], { due: "before" }, { holds: "one", relation: "has agenda", nature: "referential" }),
  stage("meeting", []),
  stage(
    "minutes",
    ["meeting"],
    { due: "after", amount: 10, unit: "days" },
    { relation: "has minutes", nature: "temporal" },
  ),
];

const declare = (key: string, stages: readonly unknown[], basis: unknown = null, revises: number | null = null) => ({
  key,
  name: `The ${key} flow`,
  follows: ["body"],
  stages,
  basis,
  revises,
});

export const Cases = casesObject({
  // canon:1re6ad — A revision writes a new version with author, date and basis, and is refused without both parts of the basis
  // canon:42r0e0 — A first version is not refused for lacking a basis, and an unversioned definition reads as version 1
  // canon:eqp3bt — The earlier version stands and reads back, and a re-definition that changes nothing writes nothing
  // canon:585v47 — A connection rule is a progression of two stages, in one table
  "a flow is declared as versions: a first without a basis, a revision only with both parts, a re-declaration that changes nothing writing nothing":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const first = await wrote(w, declareProgression, declare("meetings", MEETING));
      assert.equal(first.wrote, true);
      assert.deepEqual(
        [first.definition.version, first.definition.basis, first.definition.by],
        [1, { notStated: true }, "ann"],
      );
      refusedWith(await act(w, declareProgression, declare("meetings", MEETING)), "version_not_current");
      refusedWith(await act(w, declareProgression, declare("meetings", MEETING, null, 1)), "basis_missing");
      refusedWith(
        await act(w, declareProgression, declare("meetings", MEETING, { statement: "The open meetings act." }, 1)),
        "basis_missing",
      );
      const basis = { statement: "The open meetings act.", cites: onPage(doc, 2) };
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      const address = { ...basis, statement: "https://db.example.com/?q=jane doe" };
      refusedWith(await act(w, declareProgression, declare("meetings", MEETING, address, 1)), "text_malformed");
      const same = await wrote(w, declareProgression, declare("meetings", MEETING, basis, 1));
      assert.deepEqual(same, { definition: first.definition, wrote: false });
      const rule = [stage("vote", []), stage("record", ["vote"], { due: "after", amount: 5, unit: "business_days" })];
      const second = await wrote(w, declareProgression, declare("meetings", rule, basis, 1));
      assert.deepEqual([second.wrote, second.definition.version, second.definition.basis], [true, 2, basis]);
      refusedWith(await act(w, declareProgression, declare("meetings", MEETING, basis, 1)), "version_not_current");
      assert.deepEqual(value(await act(w, readProgression, { key: "meetings", version: 1 })), first.definition);
      assert.deepEqual(value(await act(w, readProgression, { key: "meetings", version: null })), second.definition);
      assert.deepEqual({ ...value(progressionOf(w.calendar, "meetings")), removed: [] }, second.definition);
      refusedWith(await act(w, readProgression, { key: "meetings", version: 3 }), "progression_unknown");
      refusedWith(await act(w, readProgression, { key: "audits", version: null }), "progression_unknown");
      refusedWith(progressionOf(w.calendar, "audits"), "progression_unknown");
      // Longer than a statement can be asked with, which would throw.
      const long = "a".repeat(3_000_000);
      refusedWith(progressionOf(w.calendar, long), "progression_unknown");
      refusedWith(await act(w, declareProgression, declare(long, MEETING)), "arguments_malformed");
    },

  // canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
  "a declaration refuses a member's absence, a malformed key, stages that name no stage or loop, and an unseen citation":
    async (s) => {
      const w = await world(s);
      const hidden = document(w, true);
      refusedWith(await act(w, declareProgression, declare("meetings", MEETING), w.ctx.sessionless), "not_a_member");
      refusedWith(await act(w, declareProgression, declare("Meetings", MEETING)), "arguments_malformed");
      refusedWith(
        await act(w, declareProgression, { ...declare("meetings", MEETING), follows: ["theme"] }),
        "arguments_malformed",
      );
      refusedWith(await act(w, declareProgression, declare("meetings", [stage("a", ["b"])])), "stages_malformed");
      refusedWith(await act(w, declareProgression, declare("meetings", [stage("a", ["a"])])), "stages_malformed");
      refusedWith(
        await act(w, declareProgression, declare("meetings", [stage("a", ["b"]), stage("b", ["a"])])),
        "stages_malformed",
      );
      refusedWith(
        await act(w, declareProgression, declare("meetings", [stage("a", []), stage("a", [])])),
        "stages_malformed",
      );
      refusedWith(
        await act(
          w,
          declareProgression,
          declare("meetings", [stage("a", [], { due: "after", amount: 0, unit: "days" })]),
        ),
        "stages_malformed",
      );
      refusedWith(await act(w, declareProgression, declare("meetings", [])), "stages_malformed");
      refusedWith(
        await act(
          w,
          declareProgression,
          declare("meetings", MEETING, { statement: "x", cites: whole(hidden) }),
          w.ctx.bo,
        ),
        "passage_unknown",
      );
    },

  // canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
  // canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
  // canon:wd6bzt — A time limit on an expected document raises a question, never asserts a violation
  // canon:k9t99w — An upcoming meeting with no agenda is a different absence, due on the meeting date
  // canon:r6qz6p — A statement of absence names the search level it was found at
  "each stage reads present, not yet due or overdue from the item's own date on the local day, its due counted on the calendar":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const past = await event(w, "meeting", "2026-12-01");
      const instance = await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: past.id,
        reason: "It is so.",
      });
      assert.equal(instance.version, 1);
      assert.deepEqual(
        instance.stages.map((r) => [r.stage, r.state, r.due?.value ?? null, r.why, r.level]),
        [
          ["agenda", "overdue", "2026-12-01", null, "meaning"],
          ["meeting", "present", null, null, null],
          ["minutes", "overdue", "2026-12-11", null, "meaning"],
        ],
      );
      const other = await entity(w, "body", "Parks Board");
      const coming = await event(w, "meeting", "2027-01-12");
      const upcoming = await wrote(w, placeInStage, {
        progression: "meetings",
        entity: other,
        stage: "meeting",
        item: coming.id,
        reason: "It is so.",
      });
      assert.deepEqual(
        upcoming.stages.map((r) => [r.stage, r.state, r.due?.value ?? null]),
        [
          ["agenda", "not_yet_due", "2027-01-12"],
          ["meeting", "present", null],
          ["minutes", "not_yet_due", "2027-01-22"],
        ],
      );
    },

  // canon:k9t99w — An upcoming meeting with no agenda is a different absence, due on the meeting date
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  "an agenda is due on the meeting's local day, whatever the meeting's precision or zone, and overdue only after it":
    async (s) => {
      const w = await world(s);
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const morning = await event(w, "meeting", "2026-12-21T08:00");
      const instant = await event(w, "meeting", "2026-12-21T17:00:00Z");
      const bodies = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Parks Board")];
      for (const [i, meeting] of [morning, instant].entries())
        await wrote(w, placeInStage, {
          progression: "meetings",
          entity: bodies[i],
          stage: "meeting",
          item: meeting.id,
          reason: "It is so.",
        });
      const agendas = async () =>
        Promise.all(
          bodies.map(async (body) => {
            const read = value(await act(w, readInstance, { progression: "meetings", entity: body }));
            const agenda = read.stages[0];
            return [agenda?.state, agenda?.due];
          }),
        );
      const day = { value: "2026-12-21", precision: "day", zone: "America/Los_Angeles" };
      assert.deepEqual(
        await agendas(),
        [
          ["not_yet_due", day],
          ["not_yet_due", day],
        ],
        "09:30 on the meeting day in Harbor Town: due that day, not yet overdue",
      );
      w.clock.set(Date.UTC(2026, 11, 22, 3, 0));
      assert.deepEqual(
        (await agendas()).map(([state]) => state),
        ["not_yet_due", "not_yet_due"],
        "22 December in universal time is still the meeting day in Harbor Town",
      );
      w.clock.set(Date.UTC(2026, 11, 22, 8, 30));
      assert.deepEqual(
        (await agendas()).map(([state]) => state),
        ["overdue", "overdue"],
      );
    },

  // canon:1t7tht — An instance is assembled by following one entity
  "an instance follows only an entity of a kind its definition follows": async (s) => {
    const w = await world(s);
    await wrote(w, declareProgression, declare("meetings", MEETING));
    const person = await entity(w, "person", "Sam Ortiz");
    const meeting = await event(w, "meeting", "2026-12-01");
    refusedWith(
      await act(w, placeInStage, {
        progression: "meetings",
        entity: person,
        stage: "meeting",
        item: meeting.id,
        reason: "It is so.",
      }),
      "arguments_malformed",
      "the flow follows bodies",
    );
  },

  // canon:24qc73 — Where the dates do not settle the order of two stages, the pair is "order undetermined"
  // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
  "a stage whose date does not settle its order with the one before reads order undetermined; a count the calendar cannot make, calendar undetermined":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const stages = [
        stage("notice", []),
        stage("hearing", ["notice"]),
        stage("record", ["hearing"], { due: "after", amount: 3, unit: "business_days" }),
      ];
      await wrote(w, declareProgression, declare("ordinance", stages));
      const place = async (key: string, item: string, body = council) =>
        wrote(w, placeInStage, { progression: "ordinance", entity: body, stage: key, item, reason: "It is so." });
      await place("notice", (await event(w, "statement", "2026-12-10")).id);
      const hearing = await event(w, "hearing", "2026-12-10");
      const same = await place("hearing", hearing.id);
      assert.deepEqual(
        same.stages.map((r) => [r.stage, r.state, r.why]).slice(0, 2),
        [
          ["notice", "present", null],
          ["hearing", "undetermined", "order_undetermined"],
        ],
        "the same day at day precision settles no order",
      );
      // canon:0sqc31 — Nothing is owed for a meeting that did not happen
      for (const status of ["postponed", "canceled"]) {
        await wrote(w, setStatus, { event: hearing.id, status, attestation: testimony("The notice says so.") });
        const off = value(await act(w, readInstance, { progression: "ordinance", entity: council })).stages[1];
        assert.deepEqual([off?.state, off?.why], ["present", null], "a day it did not happen on orders nothing");
      }
      const board = await entity(w, "body", "Parks Board");
      await place("notice", (await event(w, "statement", "2030-03-01")).id, board);
      const later = await place("hearing", (await event(w, "hearing", "2030-03-05")).id, board);
      assert.deepEqual(
        later.stages.map((r) => [r.stage, r.state, r.why]),
        [
          ["notice", "present", null],
          ["hearing", "present", null],
          ["record", "undetermined", "calendar_undetermined"],
        ],
        "dates that settle the order read present; the calendar holds no 2030 holidays to count business days on",
      );
    },

  // canon:xfekpe — A later stage present and an earlier one absent is a finding
  // canon:7t12ha — A skipped stage is a finding only without an exception document
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:24qc73 — Where the dates do not settle the order of two stages, the pair is "order undetermined"
  "an absent stage reads missing beside a later one present, skipped with or without its exception document, owed nothing after a canceled meeting, and undetermined without a date":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const stages = [
        stage("notice", []),
        stage("hearing", ["notice"], null, { required: "unless_exception" }),
        stage("vote", ["hearing"]),
        stage("record", ["vote"], { due: "after", amount: 3, unit: "days" }),
      ];
      await wrote(w, declareProgression, declare("ordinance", stages));
      const vote = await event(w, "vote", null);
      const read = await wrote(w, placeInStage, {
        progression: "ordinance",
        entity: council,
        stage: "vote",
        item: vote.id,
        reason: "It is so.",
      });
      assert.deepEqual(
        read.stages.map((r) => [r.stage, r.state, r.why, r.level]),
        [
          ["notice", "missing", null, "meaning"],
          ["hearing", "skipped_without_exception", null, "meaning"],
          ["vote", "present", null, null],
          ["record", "undetermined", "anchor_undated", null],
        ],
      );
      const waiver = document(w);
      const discharged = await wrote(w, dischargeStage, {
        progression: "ordinance",
        entity: council,
        stage: "hearing",
        document: whole(waiver),
        reason: "An emergency ordinance needs none.",
      });
      assert.equal(discharged.stages[1]?.state, "skipped_with_exception");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const canceled = await event(w, "meeting", "2026-12-01", [], "canceled");
      const owed = await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: canceled.id,
        reason: "It is so.",
      });
      assert.deepEqual(
        owed.stages.map((r) => r.state),
        ["owes_nothing", "present", "owes_nothing"],
      );
      const board = await entity(w, "body", "Port Board");
      const postponed = await event(w, "meeting", "2026-01-05", [], "postponed");
      const putOff = await wrote(w, placeInStage, {
        progression: "meetings",
        entity: board,
        stage: "meeting",
        item: postponed.id,
        reason: "It is so.",
      });
      assert.deepEqual(
        putOff.stages.map((r) => [r.state, r.why, r.due]),
        [
          ["undetermined", "anchor_postponed", null],
          ["present", null, null],
          ["undetermined", "anchor_postponed", null],
        ],
        "nothing is overdue for a meeting put off, on the day it still holds",
      );
      const minutes = async () =>
        value(await act(w, readInstance, { progression: "meetings", entity: board })).stages[2] ?? null;
      const notice = testimony("The new notice.", "2026-01-20");
      const told = await wrote(w, setStatus, { event: postponed.id, status: "rescheduled", attestation: notice });
      assert.deepEqual([(await minutes())?.state, (await minutes())?.why], ["undetermined", "anchor_postponed"]);
      const governs = told.attestations.at(-1)?.id;
      await wrote(w, chooseGoverning, { event: postponed.id, attestation: governs, reason: "The later notice." });
      assert.equal((await minutes())?.state, "overdue", "timed from its new day once it holds it");
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
  "a stage owes nothing only once every event it follows is canceled: one held beside a canceled one still owes":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const [off, held] = [
        await event(w, "meeting", "2026-11-03", [], "canceled"),
        await event(w, "meeting", "2026-12-01"),
      ];
      const place = async (item: string) =>
        (
          await wrote(w, placeInStage, {
            ...{ progression: "meetings", entity: council },
            stage: "meeting",
            item,
            reason: "x",
          })
        ).stages[2];
      assert.equal((await place(off.id))?.state, "owes_nothing");
      const owed = await place(held.id);
      assert.deepEqual([owed?.state, owed?.due?.value], ["overdue", "2026-12-11"]);
    },

  // canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
  // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
  "a stage's due day is counted on the holidays as members corrected them, and undetermined while they are disputed":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const minutes = stage("minutes", ["meeting"], { due: "after", amount: 5, unit: "business_days" });
      await wrote(w, declareProgression, declare("meetings", [stage("meeting", []), minutes]));
      const at = { progression: "meetings", entity: council };
      const { id } = await event(w, "meeting", "2026-12-18");
      await wrote(w, placeInStage, { ...at, stage: "meeting", item: id, reason: "It is so." });
      const read = async () => {
        const found = value(await act(w, readInstance, at)).stages[1];
        const counted = value(
          dueDate(w.calendar, w.ctx.ann, {
            basis: "rule",
            rule: "records_answer",
            anchor: { event: id },
            office: null,
          }),
        );
        return [found?.due?.value, found?.why, "due" in counted && "value" in counted.due ? counted.due.value : null];
      };
      assert.deepEqual(await read(), ["2026-12-28", null, "2026-12-28"]);
      const holidays = { path: "test-harbor/holidays/2026", how: "The council's calendar." };
      const days = [
        { date: "2026-12-24", name: "Christmas Eve" },
        { date: "2026-12-25", name: "Christmas Day" },
      ];
      await wrote(w, actOnLocalFact, { ...holidays, act: "correct", value: days });
      assert.deepEqual(await read(), ["2026-12-29", null, "2026-12-29"]);
      await wrote(w, actOnLocalFact, { ...holidays, act: "dispute", value: null });
      assert.deepEqual(await read(), [undefined, "calendar_undetermined", null]);
    },

  // canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
  "an event is taken out of a stage and its stages told by any id it answers to, an act's old one among them, and its placing names it by the one it stands under":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const [kept, absorbed] = [await event(w, "meeting", "2026-12-01"), await event(w, "meeting", "2026-12-01")];
      await wrote(w, mergeEvents, { keep: kept.id, absorb: absorbed.id, reason: "One meeting." });
      await wrote(w, aliasAct, { act: "ACT-OLD-1", event: kept.id, reason: "The old record's id." });
      const at = { progression: "meetings", entity: council, stage: "meeting", reason: "It is so." };
      const placed = await wrote(w, placeInStage, { ...at, item: absorbed.id });
      assert.deepEqual(placed.stages[1]?.placed, [kept.id]);
      const named = async (item: string) =>
        value(await act(w, placingsOf, { item, after: null, limit: 10 })).items.map((one) => one.item);
      for (const id of [kept.id, absorbed.id, "ACT-OLD-1"]) assert.deepEqual(await named(id), [kept.id]);
      const taken = await wrote(w, takeOutOfStage, { ...at, item: "ACT-OLD-1" });
      assert.deepEqual([taken.stages[1]?.placed, await named(kept.id)], [[], []]);
    },

  // canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
  // canon:m3nb22 — A count is a disclosure
  "an item placed in a stage that holds one stands beside one the member may not see, and whoever sees both sees that it is over":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const place = (item: string, ctx = w.ctx.ann) =>
        act(
          w,
          placeInStage,
          { progression: "meetings", entity: council, stage: "agenda", item, reason: "It is so." },
          ctx,
        );
      const [hidden, open] = [document(w, true), document(w)];
      value(await place(hidden));
      const placed = value(await place(open, w.ctx.bo)).written;
      assert.deepEqual(
        [placed.stages[0]?.placed, placed.stages[0]?.over],
        [[open], false],
        "as with nothing hidden there",
      );
      refusedWith(await place(document(w), w.ctx.bo), "stage_full", "by the one bo sees");
      const both = value(await act(w, readInstance, { progression: "meetings", entity: council })).stages[0];
      assert.deepEqual([both?.placed, both?.over, both?.state], [[hidden, open], true, "present"]);
    },

  // canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
  // canon:m3nb22 — A count is a disclosure
  "an item taken out of a stage no longer counts, its placing and its taking out stay readable, and it is placed again":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const [hidden, wrong] = [document(w, true), document(w)];
      const at = (item: string, over: Record<string, unknown> = {}) => ({
        ...{ progression: "meetings", entity: council, stage: "agenda", item, reason: "It is so." },
        ...over,
      });
      await wrote(w, placeInStage, at(hidden));
      const before = await wrote(w, placeInStage, at(wrong, { reason: "It looked right." }), w.ctx.bo);
      const refused = async (args: object, code: string, ctx = w.ctx.bo) =>
        refusedWith(await act(w, takeOutOfStage, args, ctx), code);
      await refused(at(hidden), "not_placed");
      await refused(at(document(w)), "not_placed");
      await refused(at("EVT-2026-zzzzzzzzzzzzzzzz"), "not_placed");
      await refused(at(wrong, { stage: "minutes" }), "not_placed");
      await refused(at(wrong, { progression: "audits" }), "progression_unknown");
      await refused(at(wrong, { entity: "ENT-2026-9999" }), "entity_unknown");
      await refused(at(wrong, { reason: " " }), "text_malformed");
      await refused(at("a b"), "arguments_malformed");
      await refused(at(wrong), "not_a_member", w.ctx.sessionless);

      w.outOfUse.add(wrong);
      const taken = await wrote(w, takeOutOfStage, at(wrong, { reason: "It is another body's." }));
      w.outOfUse.delete(wrong);
      assert.deepEqual([taken.stages[0]?.placed, taken.stages[0]?.over, taken.weakest], [[hidden], false, hidden]);
      const read = async () =>
        value(await act(w, readInstance, { progression: "meetings", entity: council }, w.ctx.bo));
      const empty = await read();
      assert.deepEqual(
        [before.weakest, empty.stages[0]?.placed, empty.stages[0]?.state, empty.grade, empty.weakest],
        [wrong, [], "not_yet_due", null, null],
        "and the one bo may not see is not told of",
      );
      await refused(at(wrong), "not_placed");
      assert.deepEqual((await wrote(w, placeInStage, at(wrong), w.ctx.bo)).stages[0]?.placed, [wrong], "stands again");

      const told = { progression: "meetings", entity: council, stage: "agenda" };
      const when = w.clock.now();
      const placings = async (after: string | null, limit: number, ctx = w.ctx.bo) =>
        value(await act(w, placingsIn, { progression: "meetings", entity: council, after, limit }, ctx));
      const all = await placings(null, 500, w.ctx.ann);
      assert.deepEqual(
        all.items.map((one) => [one.item, one.by, one.reason, one.takenOut?.by ?? null, one.takenOut?.reason ?? null]),
        [
          [hidden, "ann", "It is so.", null, null],
          [wrong, "bo", "It looked right.", "ann", "It is another body's."],
          [wrong, "bo", "It is so.", null, null],
        ],
      );
      assert.equal(Date.parse(all.items[1]?.takenOut?.at ?? ""), when);
      const first = await placings(null, 1);
      const second = await placings(first.next, 1);
      assert.deepEqual([...first.items, ...second.items], all.items.slice(1));
      assert.equal(second.next, null);
      const past = (await placings(null, 1, w.ctx.ann)).next;
      for (const after of [past, "nowhere"])
        refusedWith(
          await act(w, placingsIn, { progression: "meetings", entity: council, after, limit: 1 }, w.ctx.bo),
          "position_malformed",
        );

      const stages = async (item: string, after: string | null = null, limit = 500) =>
        value(await act(w, placingsOf, { item, after, limit }, w.ctx.bo));
      await wrote(w, placeInStage, at(wrong, { stage: "minutes" }));
      const one = await stages(wrong, null, 1);
      const rest = await stages(wrong, one.next, 1);
      const [agenda, minutes] = [one.items[0], rest.items[0]];
      assert.deepEqual(agenda, {
        ...told,
        ...{ item: wrong, by: "bo", at: agenda?.at },
        reason: "It is so.",
        takenOut: null,
      });
      assert.deepEqual([minutes?.stage, rest.next], ["minutes", null]);
      refusedWith(await act(w, placingsOf, { item: hidden, after: null, limit: 1 }, w.ctx.bo), "passage_unknown");
      const nobodys = { item: "EVT-2026-zzzzzzzzzzzzzzzz", after: null, limit: 1 };
      refusedWith(await act(w, placingsOf, nobodys), "event_unknown");
      refusedWith(await act(w, placingsOf, { item: wrong, after: "nowhere", limit: 1 }), "position_malformed");
    },

  // canon:ywy608 — An instance inherits the weakest connection grade along its chain
  // canon:1t7tht — An instance is assembled by following one entity
  "an instance follows one entity and takes the weakest grade of what is placed in it; a stage holds as many as it may":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      const meeting = await event(w, "meeting", "2027-01-12");
      const first = await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: meeting.id,
        reason: "It is so.",
      });
      assert.deepEqual(first.grade, { scale: "testimony", letter: "D", author: "ann" });
      assert.equal(first.weakest, meeting.id);
      assert.equal(first.entity, council);
      const agenda = document(w);
      const placed = await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "agenda",
        item: agenda,
        reason: "It is so.",
      });
      assert.deepEqual(placed.stages[0]?.placed, [agenda]);
      assert.deepEqual(
        placed.grade,
        { scale: "connection", letter: null },
        "a document resolving nothing to the entity is undetermined",
      );
      assert.equal(placed.weakest, agenda);
      const again = await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "agenda",
        item: agenda,
        reason: "It is so.",
      });
      assert.deepEqual(again, placed, "an item placed again is held once");
      refusedWith(
        await act(w, placeInStage, {
          progression: "meetings",
          entity: council,
          stage: "agenda",
          item: document(w),
          reason: "It is so.",
        }),
        "stage_full",
      );
      refusedWith(
        await act(w, placeInStage, {
          progression: "meetings",
          entity: council,
          stage: "summary",
          item: agenda,
          reason: "It is so.",
        }),
        "stage_unknown",
      );
      refusedWith(
        await act(w, placeInStage, {
          progression: "audits",
          entity: council,
          stage: "agenda",
          item: agenda,
          reason: "It is so.",
        }),
        "progression_unknown",
      );
      refusedWith(
        await act(w, placeInStage, {
          progression: "meetings",
          entity: "ENT-2026-9999",
          stage: "agenda",
          item: agenda,
          reason: "It is so.",
        }),
        "entity_unknown",
      );
      refusedWith(
        await act(w, placeInStage, {
          progression: "meetings",
          entity: council,
          stage: "minutes",
          item: "EVT-2026-zzzzzzzzzzzzzzzz",
          reason: "It is so.",
        }),
        "event_unknown",
      );
      refusedWith(
        await act(
          w,
          placeInStage,
          { progression: "meetings", entity: council, stage: "minutes", item: document(w, true), reason: "It is so." },
          w.ctx.bo,
        ),
        "passage_unknown",
      );
      refusedWith(
        await act(
          w,
          placeInStage,
          { progression: "meetings", entity: council, stage: "minutes", item: agenda, reason: "It is so." },
          w.ctx.sessionless,
        ),
        "not_a_member",
      );
      refusedWith(
        await act(w, placeInStage, {
          progression: "meetings",
          entity: council,
          stage: "minutes",
          item: "a b",
          reason: "It is so.",
        }),
        "arguments_malformed",
      );
      w.hypotheses.add(council);
      refusedWith(
        await act(w, placeInStage, {
          progression: "meetings",
          entity: council,
          stage: "minutes",
          item: agenda,
          reason: "It is so.",
        }),
        "hypothesis_cited",
      );
      assert.deepEqual(value(await act(w, readInstance, { progression: "meetings", entity: council })), again);
      refusedWith(await act(w, readInstance, { progression: "audits", entity: council }), "progression_unknown");
      refusedWith(await act(w, readInstance, { progression: "meetings", entity: "ENT-2026-9999" }), "entity_unknown");
    },

  "until the hypothesis test is registered, a placement is refused": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, declareProgression, declare("meetings", MEETING));
    refusedWith(
      await act(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "agenda",
        item: document(w),
        reason: "It is so.",
      }),
      "hypotheses_unreadable",
    );
  },

  // canon:6t0d38 — Exception document
  "a discharge refuses an unknown flow, entity or stage, an unseen document and a blank reason": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, declareProgression, declare("meetings", MEETING));
    const doc = document(w);
    const args = (extra: Record<string, unknown>) => ({
      progression: "meetings",
      entity: council,
      stage: "agenda",
      document: doc,
      reason: "Posted late with leave.",
      ...extra,
    });
    assert.equal((await wrote(w, dischargeStage, args({}))).progression, "meetings");
    refusedWith(await act(w, dischargeStage, args({ progression: "audits" })), "progression_unknown");
    refusedWith(await act(w, dischargeStage, args({ entity: "ENT-2026-9999" })), "entity_unknown");
    refusedWith(await act(w, dischargeStage, args({ stage: "summary" })), "stage_unknown");
    refusedWith(await act(w, dischargeStage, args({ document: document(w, true) }), w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, dischargeStage, args({ document: 7 })), "arguments_malformed");
    refusedWith(await act(w, dischargeStage, args({ reason: "" })), "text_malformed");
    refusedWith(await act(w, dischargeStage, args({}), w.ctx.sessionless), "not_a_member");
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "each act that moves a stage is told once and in order, and nothing that changed nothing, or changed elsewhere, is":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const told: unknown[] = [];
      let after: Parameters<typeof stagesChangedAfter>[1] = null;
      const read = async () => value(await act(w, instancesFor, { over: [council], after: null, limit: 10 }));
      /** Does what is given, and says whether the instances read otherwise after it, and what the feed told of it. */
      const step = async (does: () => unknown) => {
        const before = await read();
        await does();
        const isMoved = JSON.stringify(await read()) !== JSON.stringify(before);
        const { changes, next } = stagesChangedAfter(w.calendar, after, 10);
        assert.equal(next, changes.at(-1)?.position ?? after);
        told.push(...changes);
        after = next;
        return [isMoved, changes.map(({ progression, entity: of, stage: at, did }) => [progression, of, at, did])];
      };
      const meeting = await event(w, "meeting", "2026-12-15");
      const at = (key: string, more: object) =>
        ({ progression: "meetings", entity: council, stage: key, reason: "It is so.", ...more }) as never;
      const inStage = (did: string, key: string) => ["meetings", council, key, did];
      const declared = ["meetings", null, null, "declared"];
      const first = () => wrote(w, declareProgression, declare("meetings", MEETING));
      assert.deepEqual(await step(first), [false, [declared]]);
      const place = () => wrote(w, placeInStage, at("meeting", { item: meeting.id }));
      assert.deepEqual(await step(place), [true, [inStage("placed", "meeting")]]);
      assert.deepEqual(await step(place), [false, []]);
      const minutes = document(w);
      assert.deepEqual(await step(() => wrote(w, placeInStage, at("minutes", { item: minutes }))), [
        true,
        [inStage("placed", "minutes")],
      ]);
      const takeOut = () => act(w, takeOutOfStage, at("minutes", { item: minutes }));
      assert.deepEqual(await step(takeOut), [true, [inStage("taken_out", "minutes")]]);
      assert.deepEqual(await step(takeOut), [false, []]);
      const excuse = () => wrote(w, dischargeStage, at("agenda", { document: whole(document(w)) }));
      assert.deepEqual(await step(excuse), [true, [inStage("discharged", "agenda")]]);
      const basis = { statement: "The open meetings act.", cites: onPage(document(w), 2) };
      const same = () => wrote(w, declareProgression, declare("meetings", MEETING, basis, 1));
      assert.deepEqual(await step(same), [false, []]);
      const longer = [...MEETING, stage("video", ["meeting"])];
      const revised = () => wrote(w, declareProgression, declare("meetings", longer, basis, 1));
      assert.deepEqual(await step(revised), [true, [declared]]);
      // What time tells of an event, and a day gone by, are no act here.
      const status = (to: string) => () =>
        wrote(w, setStatus, { event: meeting.id, status: to, attestation: testimony("The notice.") } as never);
      assert.deepEqual(await step(status("canceled")), [true, []]);
      assert.deepEqual(await step(status("scheduled")), [true, []]);
      assert.deepEqual(await step(() => w.clock.advance(10 * DAY)), [true, []]);
      // Read from the start, a page at a time, the same is told, at positions that only increase.
      const paged: ReturnType<typeof stagesChangedAfter>["changes"][number][] = [];
      for (let from: Parameters<typeof stagesChangedAfter>[1] = null; ; ) {
        const { changes, next } = stagesChangedAfter(w.calendar, from, 2);
        if (changes.length === 0) break;
        paged.push(...changes);
        from = next;
      }
      assert.deepEqual(paged, told);
      const positions = paged.map(({ position }) => Number(position));
      assert.deepEqual(
        positions,
        [...new Set(positions)].sort((a, b) => a - b),
      );
    },

  // canon:drcy2j — Derived questions are gathered one per progression and stage
  // canon:p7atyb — A decision records the definition's version the member saw, and is refused if that version is not current
  // canon:ykvds9 — After a revision the question reopens at the new version, carrying the earlier decision
  // canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
  "a decision names the version the member saw, shows wherever read, never hides the finding, and reopens after a revision":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, declareProgression, declare("meetings", MEETING));
      await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: (await event(w)).id,
        reason: "It is so.",
      });
      const decided = await wrote(w, decideQuestion, {
        progression: "meetings",
        stage: "minutes",
        version: 1,
        decision: "dismissed",
        reason: "Minutes are posted on paper.",
      });
      assert.deepEqual(
        [decided.stage, decided.decision, decided.version, decided.current, decided.by],
        ["minutes", "dismissed", 1, true, "ann"],
      );
      const read = value(await act(w, readInstance, { progression: "meetings", entity: council }));
      assert.deepEqual(read.decisions, [decided]);
      assert.equal(read.stages[2]?.state, "overdue", "a decision never hides the finding");
      refusedWith(
        await act(w, decideQuestion, {
          progression: "meetings",
          stage: "minutes",
          version: 2,
          decision: "kept",
          reason: "x",
        }),
        "version_not_current",
      );
      const doc = document(w);
      await wrote(
        w,
        declareProgression,
        declare("meetings", MEETING.slice(1), { statement: "Agendas are not required here.", cites: whole(doc) }, 1),
      );
      const reopened = value(await act(w, readInstance, { progression: "meetings", entity: council }));
      assert.equal(reopened.version, 2);
      assert.deepEqual(reopened.decisions, [{ ...decided, current: false }]);
      refusedWith(
        await act(w, decideQuestion, {
          progression: "meetings",
          stage: "agenda",
          version: 2,
          decision: "kept",
          reason: "x",
        }),
        "stage_unknown",
      );
      refusedWith(
        await act(w, decideQuestion, {
          progression: "audits",
          stage: "minutes",
          version: 2,
          decision: "kept",
          reason: "x",
        }),
        "progression_unknown",
      );
      refusedWith(
        await act(w, decideQuestion, {
          progression: "meetings",
          stage: "minutes",
          version: 2,
          decision: "ignored",
          reason: "x",
        }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, decideQuestion, {
          progression: "meetings",
          stage: "minutes",
          version: 2,
          decision: "kept",
          reason: " ",
        }),
        "text_malformed",
      );
      refusedWith(
        await act(
          w,
          decideQuestion,
          { progression: "meetings", stage: "minutes", version: 2, decision: "kept", reason: "x" },
          w.ctx.sessionless,
        ),
        "not_a_member",
      );
    },

  "a basis naming a norm reads undetermined until the in-force resolver answers it in force": async (s) => {
    let inForce: "in" | "out" = "out";
    const w = await world(s, {
      before: (calendar) =>
        value(registerInForceResolver(calendar, () => ({ ok: true, value: { inForce, version: null, removed: [] } }))),
    });
    const council = await entity(w, "body", "Harbor Council");
    await wrote(
      w,
      declareProgression,
      declare("meetings", MEETING.slice(1), { statement: "The open meetings act.", cites: { norm: "NORM-2026-0001" } }),
    );
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: (await event(w)).id,
      reason: "It is so.",
    });
    const read = value(await act(w, readInstance, { progression: "meetings", entity: council }));
    assert.deepEqual([read.stages[1]?.state, read.stages[1]?.why], ["undetermined", "basis_undetermined"]);
    inForce = "in";
    assert.equal(
      value(await act(w, readInstance, { progression: "meetings", entity: council })).stages[1]?.state,
      "overdue",
    );
  },

  "the instances of a set of entities are read a page at a time": async (s) => {
    const w = await world(s);
    const a = await entity(w, "body", "Harbor Council");
    const b = await entity(w, "body", "Parks Board");
    await wrote(w, declareProgression, declare("meetings", MEETING));
    await wrote(w, declareProgression, declare("hearings", MEETING));
    for (const [who, flow] of [
      [a, "meetings"],
      [a, "hearings"],
      [b, "meetings"],
    ] as const)
      await wrote(w, placeInStage, {
        progression: flow,
        entity: who,
        stage: "meeting",
        item: (await event(w)).id,
        reason: "It is so.",
      });
    const first = value(await act(w, instancesFor, { over: [a, b], after: null, limit: 2 }));
    assert.deepEqual(
      first.items.map((i) => [i.entity, i.progression]),
      [
        [a, "hearings"],
        [a, "meetings"],
      ],
    );
    const rest = value(await act(w, instancesFor, { over: [a, b], after: first.next, limit: 2 }));
    assert.deepEqual(
      rest.items.map((i) => [i.entity, i.progression]),
      [[b, "meetings"]],
    );
    assert.equal(rest.next, null);
    refusedWith(await act(w, instancesFor, { over: [a], after: "nowhere", limit: 2 }), "position_malformed");
    refusedWith(await act(w, instancesFor, { over: [a], after: null, limit: 0 }), "arguments_malformed");
  },
});
