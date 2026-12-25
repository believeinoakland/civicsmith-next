// What calendar puts before members: the required stages of the team's flows that have not appeared by their due dates.
import assert from "node:assert/strict";
import {
  bindItemPackage,
  createItemCatalog,
  itemReader,
  type ProducerReading,
  type ReadItem,
  readItems,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CALENDAR_PACKAGE,
  decideQuestion,
  declareProgression,
  dischargeStage,
  placeInStage,
  readInstance,
  registerTimeItems,
  TIME_ITEMS,
  takeOutOfStage,
} from "../../contract.ts";
import {
  act,
  DAY,
  datedFact,
  document,
  entity,
  event,
  fireOnce,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const TEN_DAYS = { due: "after", amount: 10, unit: "days" };
const NEVER = new Promise(() => {});

/** The world's queue: calendar's items bound to a catalog of their own, and what each call reads of them. */
function queue(w: World) {
  const catalog = createItemCatalog();
  const hold = value(bindItemPackage(catalog, CALENDAR_PACKAGE.name, TIME_ITEMS));
  value(registerTimeItems(w.calendar, hold));
  refusedWith(registerTimeItems(w.calendar, hold), "item_producer_taken");
  const reader = itemReader(catalog);
  const answered = (one: ProducerReading | undefined) => {
    if (one === undefined || !one.answered) assert.fail(`calendar's producer failed: ${one?.failure ?? "none"}`);
    return one;
  };
  return {
    items: async (ctx: CallContext = w.ctx.ann): Promise<readonly ReadItem[]> =>
      answered(value(await readItems(reader, ctx, 10, NEVER)).producers[0]).items,
    after: async (after: string | null, limit: number, ctx: CallContext = w.ctx.ann) =>
      value(await readItemsAfter(reader, ctx, "time_overdue", after, limit, NEVER)),
    page: async (after: string | null, limit: number, ctx: CallContext = w.ctx.ann) =>
      answered(value(await readItemsAfter(reader, ctx, "time_overdue", after, limit, NEVER))),
  };
}

/** A flow of meetings and, ten days after, their minutes, required as given. */
const flow = (w: World, required: string, over: { key?: string; timing?: object } = {}) => {
  const stage = { after: ["meeting"], holds: "any", timing: over.timing ?? TEN_DAYS, required };
  return wrote(w, declareProgression, {
    key: over.key ?? "meetings",
    name: "Meetings",
    follows: ["body"],
    stages: [
      { key: "meeting", name: "Meeting", after: [], holds: "any", timing: null, required: "always" },
      { ...stage, key: "minutes", name: "Minutes" },
    ],
    basis: null,
    revises: null,
  });
};

const place = (w: World, body: string, stage: string, item: string, progression = "meetings") =>
  wrote(w, placeInStage, { progression, entity: body, stage, item, reason: "It is so." });

const met = async (w: World, body: string, day: string, progression = "meetings") => {
  const meeting = await event(w, "meeting", day);
  await place(w, body, "meeting", meeting.id, progression);
  return meeting.id;
};

const instances = (items: readonly ReadItem[]) => items.map((item) => item.instances.map((one) => one.id));

export const Cases = casesObject({
  // canon:qq843j — The items this construct generates
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
  // canon:yhdy2t — One check across many instances is one item with many instances
  // canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
  "a required stage overdue is one Noticed item for every body it is overdue for, with how it was counted, until it appears":
    async (s) => {
      const w = await world(s);
      const { items } = queue(w);
      const [council, board] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Parks Board")];
      await flow(w, "always");
      const [first, second] = [await met(w, council, "2026-12-01"), await met(w, board, "2026-12-05")];
      assert.deepEqual(await items(), [], "none before the day's scan");
      await fireOnce(w);
      const [item, ...others] = await items();
      assert.ok(item !== undefined && others.length === 0);
      assert.deepEqual(
        [item.kind.name, item.kind.class, item.addressed],
        ["successor_overdue", "noticed", "all_who_see"],
      );
      assert.deepEqual(item.subject, { kind: "progression", id: "meetings", title: "Meetings" });
      assert.deepEqual(item.instances, [
        { kind: "entity", id: board, title: "Parks Board" },
        { kind: "entity", id: council, title: "Harbor Council" },
      ]);
      assert.deepEqual(item.summary, {
        code: "successor_overdue",
        values: { progression: "Meetings", stage: "Minutes" },
      });
      assert.deepEqual(item.detail, {
        code: "not_appeared",
        values: {
          stage: "Minutes",
          entity: "Parks Board",
          due: "2026-12-15",
          instances: 2,
          level: "meaning",
          decision: null,
          decided_version: null,
        },
      });
      assert.deepEqual(item.basis, {
        rests: [
          { kind: "progression", id: "meetings" },
          { kind: "event", id: second },
          { kind: "event", id: first },
        ],
        derivation: {
          shown: true,
          how: { code: "counted_after", values: { from: "2026-12-05", due: "2026-12-15", amount: 10, unit: "days" } },
        },
      });
      assert.deepEqual(item.raised, { at: "2026-12-16T08:00:00Z" }, "the first instant after its due day there");
      assert.deepEqual(
        item.options.map((one) => one.op.name),
        ["read_instance", "place_in_stage", "discharge_stage", "decide_question"],
      );
      await place(w, board, "minutes", document(w));
      const [left] = await items();
      assert.deepEqual([left?.id, left?.instances.map((one) => one.id)], [item.id, [council]]);
      await wrote(w, setStatus, { event: first, status: "canceled", attestation: testimony("It was off.") });
      assert.deepEqual(await items(), [], "nothing is owed for a meeting that did not happen");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m3nb22 — A count is a disclosure
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "each call is told of the stages it reads overdue alone, in the count, the page and its place alike": async (s) => {
    const w = await world(s);
    const { items, page, after } = queue(w);
    const [council, board] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Parks Board")];
    for (const key of ["a-flow", "b-flow", "c-flow"]) await flow(w, "usually", { key });
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    const attestation = { datedFact: secret.id, passage: null };
    const rest = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
    const hidden = (await wrote(w, holdEvent, { ...rest, attestation })).id;
    await met(w, council, "2026-12-02", "a-flow");
    await place(w, board, "meeting", hidden, "a-flow");
    await place(w, board, "meeting", hidden, "b-flow");
    await met(w, council, "2026-12-03", "c-flow");
    await fireOnce(w);
    assert.deepEqual(instances(await items()), [[council, board], [board], [council]]);
    assert.deepEqual(instances(await items(w.ctx.bo)), [[council], [council]]);
    assert.equal((await items(w.ctx.bo))[0]?.detail.values.instances, 1);
    const first = await page(null, 1, w.ctx.bo);
    assert.equal(first.next, '["a-flow","minutes"]');
    const second = await page(first.next, 1, w.ctx.bo);
    assert.deepEqual([second.items.map((one) => one.subject.id), second.next], [["c-flow"], null]);
    assert.deepEqual(
      (await page(first.next, 1)).items.map((one) => one.subject.id),
      ["b-flow"],
    );
    for (const position of ["b-flow", "[1]", '["a","b","c"]']) {
      const read = await after(position, 1);
      assert.equal(read.answered === false && read.failure, "position_malformed");
    }
  },

  // canon:qq843j — The items this construct generates
  "a stage that is not required puts nothing before anybody, and an agenda due by its meeting is counted to that day":
    async (s) => {
      const w = await world(s);
      const { items } = queue(w);
      const council = await entity(w, "body", "Harbor Council");
      for (const required of ["sometimes", "never"]) {
        await flow(w, required, { key: required });
        await met(w, council, "2026-12-01", required);
      }
      await flow(w, "unless_exception", { key: "agendas", timing: { due: "before" } });
      await met(w, council, "2026-12-10", "agendas");
      await fireOnce(w);
      const read = await items();
      assert.deepEqual(
        read.map((one) => [one.subject.id, one.basis.derivation]),
        [
          [
            "agendas",
            { shown: true, how: { code: "counted_to_the_day", values: { from: "2026-12-10", due: "2026-12-10" } } },
          ],
        ],
      );
    },

  // canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
  // canon:ykvds9 — After a revision the question reopens at the new version, carrying the earlier decision
  "a decision on the question is shown and hides nothing, and a new version of the flow asks it anew": async (s) => {
    const w = await world(s);
    const { items } = queue(w);
    const council = await entity(w, "body", "Harbor Council");
    await flow(w, "always");
    await met(w, council, "2026-12-01");
    await fireOnce(w);
    const [asked] = await items();
    const question = { progression: "meetings", stage: "minutes", version: 1 };
    await wrote(w, decideQuestion, { ...question, decision: "dismissed", reason: "They post them late each year." });
    const decided = async () => {
      const [item] = await items();
      return [item?.id === asked?.id, item?.detail.values.decision, item?.detail.values.decided_version];
    };
    assert.deepEqual(await decided(), [true, "dismissed", 1]);
    value(await act(w, declareProgression, await revised(w)));
    assert.deepEqual(await decided(), [false, "dismissed", 1]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a stage's document a member may not see takes nothing from their item, which names what they read overdue": async (
    s,
  ) => {
    const w = await world(s);
    const { items } = queue(w);
    const [council, board] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Parks Board")];
    await flow(w, "always");
    await met(w, council, "2026-12-01");
    await met(w, board, "2026-12-01");
    await place(w, council, "minutes", document(w, true));
    await fireOnce(w);
    assert.deepEqual(instances(await items()), [[board]]);
    const [told] = await items(w.ctx.bo);
    assert.deepEqual([told?.instances.map((one) => one.id), told?.detail.values.instances], [[council, board], 2]);
    const read = value(await act(w, readInstance, { progression: "meetings", entity: council }, w.ctx.bo));
    assert.equal(read.stages[1]?.state, "overdue");
    await place(w, board, "minutes", document(w, true));
    assert.deepEqual(await items(), []);
    assert.deepEqual(instances(await items(w.ctx.bo)), [[council, board]]);
  },

  // canon:7t12ha — A skipped stage is a finding only without an exception document
  // canon:6t0d38 — Exception document
  "recording the document that excuses a stage overdue ends its item, with no later stage present": async (s) => {
    const w = await world(s);
    const { items } = queue(w);
    const council = await entity(w, "body", "Harbor Council");
    await flow(w, "unless_exception");
    await met(w, council, "2026-12-01");
    await fireOnce(w);
    assert.deepEqual(instances(await items()), [[council]]);
    const excused = await wrote(w, dischargeStage, {
      progression: "meetings",
      entity: council,
      stage: "minutes",
      document: document(w),
      reason: "The session was closed by law.",
    });
    const { state, due, level } = excused.stages[1] ?? assert.fail("the stage is read");
    assert.deepEqual([state, due, level], ["skipped_with_exception", null, null]);
    assert.deepEqual(await items(), []);
    w.clock.advance(DAY);
    await fireOnce(w);
    assert.deepEqual(await items(), []);
  },

  // canon:yhdy2t — One check across many instances is one item with many instances
  "an item names a hundred of its instances and counts them all": async (s) => {
    const w = await world(s);
    const { items } = queue(w);
    await flow(w, "always");
    const meeting = await event(w, "meeting", "2026-12-01");
    for (let n = 0; n < 101; n++) await place(w, await entity(w, "body", `Committee ${n}`), "meeting", meeting.id);
    await fireOnce(w);
    const [item] = await items();
    assert.deepEqual([item?.instances.length, item?.detail.values.instances], [100, 101]);
  },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "a stage a scan finds settled for the whole team is read again once a later scan finds that it is not": async (s) => {
    const w = await world(s);
    const { items } = queue(w);
    const council = await entity(w, "body", "Harbor Council");
    await flow(w, "always");
    await met(w, council, "2026-12-01");
    const minutes = document(w);
    await place(w, council, "minutes", minutes);
    await fireOnce(w);
    await w.purgeBundle(minutes);
    const read = value(await act(w, readInstance, { progression: "meetings", entity: council }));
    assert.equal(read.stages[1]?.state, "overdue", "the minutes are gone");
    assert.deepEqual(await items(), [], "passed over until the next day's scan");
    w.clock.advance(DAY);
    await fireOnce(w);
    assert.deepEqual(instances(await items()), [[council]]);
  },

  "a stage is overdue again as soon as what stood in it is taken out": async (s) => {
    const w = await world(s);
    const { items } = queue(w);
    const council = await entity(w, "body", "Harbor Council");
    await flow(w, "always");
    await met(w, council, "2026-12-01");
    const minutes = document(w);
    await place(w, council, "minutes", minutes);
    await fireOnce(w);
    assert.deepEqual(await items(), []);
    const where = { progression: "meetings", entity: council, stage: "minutes" };
    await wrote(w, takeOutOfStage, { ...where, item: minutes, reason: "They are of another meeting." });
    assert.deepEqual(instances(await items()), [[council]]);
  },

  "one due on the day last scanned waits for the scan of the day after": async (s) => {
    const w = await world(s);
    const { items } = queue(w);
    const council = await entity(w, "body", "Harbor Council");
    await flow(w, "always");
    await met(w, council, "2026-12-11");
    await fireOnce(w);
    assert.deepEqual(await items(), [], "due that day");
    w.clock.advance(DAY);
    assert.deepEqual(await items(), []);
    await fireOnce(w);
    assert.deepEqual(instances(await items()), [[council]]);
  },
});

/** The flow of meetings with its minutes due a day sooner, on a member's stated basis. */
async function revised(w: World) {
  const cites = { document: document(w), extent: { kind: "document", ref: "the whole document" } };
  const stage = { holds: "any", required: "always" };
  return {
    key: "meetings",
    name: "Meetings",
    follows: ["body"],
    stages: [
      { ...stage, key: "meeting", name: "Meeting", after: [], timing: null },
      { ...stage, key: "minutes", name: "Minutes", after: ["meeting"], timing: { ...TEN_DAYS, amount: 9 } },
    ],
    basis: { statement: "The council's rules of 2026.", cites },
    revises: 1,
  };
}
