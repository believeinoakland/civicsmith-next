// A date whose day wasn't found in the words cited for it: how it stands, who is told what of it, and that it is told as
// passed by nobody.
import assert from "node:assert/strict";
import { planStep } from "@civicsmith/slice-steps";
import { askForDate, attest, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, id, TIPS, value, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  ACTION_DATES_PACKAGE,
  actionHistory,
  actionReader,
  type ClockAsked,
  type ClockShown,
  clocks,
  deadlinesFile,
  openRequestsFor,
  readAction,
  registerDayReader,
  settleClock,
} from "../../contract.ts";
import { clock, datesOf, day, eventOn, lawUntil, opened, sent, shown, stated, words, world } from "./world.ts";

type World = ReturnType<typeof world>;
/** What a case says of whether the passage of a document gives the day of a date: that can't be told, until it does. */
function passagesOf(w: World) {
  const found = new Map<string, boolean | null>();
  value(registerDayReader(datesOf(w), (_ctx, { document }) => found.get(document) ?? null));
  return found;
}
const cited = (document: string) => ({ document, extent: paragraph(0) });
const promised = (document: string, on: string) =>
  ({ basis: { basis: "commitment", date: day(on), cites: cited(document) } }) as Partial<ClockAsked>;
const all = async (w: World, action: string, who: Who = "ann") =>
  (await w.done(who, clocks, { project: null, action, owedBy: null, stands: null, after: null, limit: 50 })).items;
const dayOf = ({ due }: Pick<ClockShown, "due">) =>
  due !== null && "due" in due && "value" in due.due ? due.due.value : null;
/** How each of some dates reads: how it stands, whether it says that its day wasn't found, and the day. */
async function read(w: World, action: string, which: readonly { readonly clock: string }[]) {
  const items = await all(w, action);
  return which.map(({ clock: one }) => {
    const held = items.find((date) => date.clock === one) ?? assert.fail("no such date");
    return [held.stands, held.isDueUnfound ?? false, dayOf(held)];
  });
}
/** The dates whose passing the history has, and those that a member is told of, each with its item. */
const passings = async (w: World, action: string) =>
  (await w.done("ann", actionHistory, { action, after: null, limit: 50 })).items
    .filter((one) => one.did === "date_passed")
    .map((one) => String(one.on));
const told = async (w: World) =>
  new Map(
    (await w.items("ann", ACTION_DATES_PACKAGE))
      .filter(({ kind }) => String(kind.name) === "action_date_passed")
      .flatMap((item) => item.instances.map((one) => [String(one.id), item.id] as const)),
  );
const law = (norm: string) => ({ level: "city", citation: words("Ordinance 4"), norm }) as never;

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  // canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
  "a day that the passage cited for it was found not to give is shown, and nobody is told that it passed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const laws = [law(await lawUntil(w, office, "Harbour Ordinance 4", null))];
    const action = await opened(w, office, { laws });
    const held = String((await shown(w, action)).laws[0]?.law);
    const [missing, untold, there] = [
      (await bring(w, "The office answers soon.")).document,
      (await bring(w, "A scan of a letter.")).document,
      (await bring(w, "The office answers by 24 December 2026.")).document,
    ];
    gives.set(missing, false).set(there, true);
    const each = async (document: string, on: string) => {
      const cites = cited(document);
      const shapes = [
        { basis: { basis: "rule", statedBy: "law", anchor: { at: day(on) }, cites }, law: held },
        promised(document, on),
        { basis: { basis: "commitment", statedBy: "report", date: day(on), cites } },
      ] as readonly Partial<ClockAsked>[];
      const made: ClockShown[] = [];
      for (const shape of shapes) made.push(await stated(w, action, shape));
      return made;
    };
    const unfound = await each(missing, "2026-12-24");
    const others = [...(await each(untold, "2026-12-25")), ...(await each(there, "2026-12-25"))];
    const file = async () => {
      const made = await w.done("ann", deadlinesFile, { actions: [action] });
      const text = made.file.replaceAll("\r\n ", "");
      const count = (words_: RegExp) => text.match(words_)?.length ?? 0;
      return [
        ...[count(/BEGIN:VEVENT/g), count(/wasn't found in the words cited for it/g), count(/Due by law/g)],
        made.undated,
      ];
    };
    assert.deepEqual(await read(w, action, unfound), Array(3).fill(["pending", true, "2026-12-24"]));
    assert.deepEqual(await read(w, action, others), Array(6).fill(["pending", false, "2026-12-25"]));
    assert.deepEqual(await file(), [9, 3, 2, 0]);

    await w.pass(4 * DAY);
    assert.deepEqual(await read(w, action, unfound), Array(3).fill(["undetermined", true, "2026-12-24"]));
    assert.deepEqual(await read(w, action, others), Array(6).fill(["overdue", false, "2026-12-25"]));
    const passed = others.map((one) => String(one.clock)).sort();
    assert.deepEqual((await passings(w, action)).sort(), passed);
    assert.deepEqual([...(await told(w)).keys()].sort(), passed);
    assert.deepEqual(await file(), [0, 0, 0, 3]);
    const { next } = (await w.done("ann", readAction, { action })).action;
    assert.equal(next?.isDueUnfound, true);

    // A member's word that it was met stands, and nothing calls it late by such a day.
    const [first, second] = unfound;
    const other = others[0];
    assert.ok(first !== undefined && second !== undefined && other !== undefined);
    const met = { as: { met: "2026-12-26" }, why: null };
    await w.done("ann", settleClock, { clock: second.clock, ...met });
    await w.done("ann", settleClock, { clock: other.clock, ...met });
    assert.deepEqual(
      (await read(w, action, [second, other])).map(([stands]) => stands),
      ["met", "met_late"],
    );

    // Read anew, the text may give it, or take it away again.
    gives.set(missing, null);
    await w.pass(8 * DAY);
    const item = (await told(w)).get(first.clock);
    assert.ok(item !== undefined);
    gives.set(missing, false);
    assert.equal((await told(w)).has(first.clock), false);
    gives.set(missing, true);
    assert.equal((await told(w)).get(first.clock), item);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  "whether a law ended before a day that isn't in the words cited for it can't be told": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const repeal = await eventOn(w, "vote", "2026-12-24", []);
    const laws = [law(await lawUntil(w, office, "Harbour Ordinance 4", repeal.event))];
    const action = await opened(w, office, { laws });
    const held = String((await shown(w, action)).laws[0]?.law);
    const { document } = await bring(w, "The office answers soon.");
    const date = await stated(w, action, { ...promised(document, "2027-01-20"), law: held });
    await w.pass(6 * DAY);
    const reads = async () => {
      const [one] = await all(w, action);
      const items = await w.items("ann", ACTION_DATES_PACKAGE);
      return [one?.clock, one?.stands, one?.ended === null, items.map(({ summary }) => summary.code)];
    };
    assert.deepEqual(await reads(), [date.clock, "source_ended", false, ["source_ended"]]);
    gives.set(document, false);
    assert.deepEqual(await reads(), [date.clock, "undetermined", true, ["source_ended_no_date"]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "who may not see the passage is told of such a date what they are of one by an event they may not see": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office, { project: null, kind: "other" });
    const { document } = await bring(w, "The office answers soon.", { limitedTo: [TIPS] } as never);
    const meeting = (await bring(w, "The council meets.", { limitedTo: [TIPS] } as never)).document;
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage: cited(meeting), directness: "direct" },
      ...{ where: null, concerns: [], within: null },
      date: { passage: cited(meeting), kind: "meeting", value: day("2026-12-29"), method: "read" },
    } as never);
    const before = { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." } as const;
    const [byPassage, byEvent] = [
      await stated(w, action, promised(document, "2026-12-28")),
      await stated(w, action, { basis: before }),
    ];
    // All but the ids and when each was written.
    const both = async () => {
      const items = await all(w, action, "dee");
      return [byPassage, byEvent].map(({ clock: one }) => {
        const held = items.find((date) => date.clock === one) ?? assert.fail("dee sees the action's dates");
        const { clock: _, at: __, says, ...rest } = held;
        return { ...rest, says: says.words };
      });
    };
    assert.deepEqual(
      (await both()).map(({ due, withheld }) => [due === null, withheld]),
      [
        [false, true],
        [true, true],
      ],
    );
    gives.set(document, false);
    const same = async (stands: string) => {
      const [one, other] = await both();
      assert.deepEqual(one, other);
      assert.deepEqual([one?.stands, one?.due, one?.withheld, one?.toldBy], [stands, null, true, null]);
    };
    await same("undetermined");
    await w.pass(9 * DAY);
    await same("undetermined");
    assert.deepEqual((await read(w, action, [byPassage]))[0], ["undetermined", true, "2026-12-28"]);
    for (const { clock: one } of [byPassage, byEvent])
      await w.done("ann", settleClock, { clock: one, as: { met: "2026-12-30" }, why: null });
    await same("met");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a date counted from an event's day that no paper gives is told as passed once another paper gives it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const paper = async (words_: string) => cited((await bring(w, words_)).document);
    daysReadOf(w).gives = () => false;
    const notice = await paper("The board meets soon.");
    const date = { kind: "meeting", value: day("2026-12-26") };
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage: notice, directness: "direct" },
      ...{ where: null, concerns: [], within: null, date: { ...date, passage: notice, method: "read" } },
    } as never);
    const made = await stated(w, action, {
      basis: { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." },
    });
    await w.pass(5 * DAY);
    assert.deepEqual(await read(w, action, [made]), [["undetermined", true, "2026-12-25"]]);
    assert.deepEqual([await passings(w, action), (await told(w)).size], [[], 0]);

    daysReadOf(w).gives = () => true;
    const passage = await paper("The board meets on 26 December 2026.");
    const { id: datedFact } = await w.done("ann", askForDate, { ...date, passage, method: "typed" } as never);
    await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
    assert.deepEqual(await read(w, action, [made]), [["overdue", false, "2026-12-25"]]);
    await w.pass(8 * DAY);
    assert.deepEqual([await passings(w, action), [...(await told(w)).keys()]], [[made.clock], [made.clock]]);
  },

  // canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a signer is told that the time to answer can't be told, and the same whatever it is that they may not see": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const { office, question } = await oneOfEach(w);
    const rests = [{ on: { question }, as: "advances" }] as const;
    const { document } = await bring(w, "The office answers soon.", { limitedTo: [DUES] } as never);
    const meeting = (await bring(w, "The council meets.", { limitedTo: [DUES] } as never)).document;
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage: cited(meeting), directness: "direct" },
      ...{ where: null, concerns: [], within: null },
      date: { passage: cited(meeting), kind: "meeting", value: day("2026-12-30"), method: "read" },
    } as never);
    const before = { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." } as const;
    const asking = async (next: Partial<ClockAsked>) => {
      const action = await opened(w, office, { kind: "request_for_comment", rests });
      await sent(w, action, "2026-12-21", { next: clock(next) });
      return action;
    };
    const [byPassage, byEvent] = [await asking(promised(document, "2026-12-29")), await asking({ basis: before })];
    const closes = async (who: Who) => {
      const open = openRequestsFor(datesOf(w), await w.as(who), [id(question)]) ?? assert.fail("they can be read");
      return [byPassage, byEvent].map((action) => open.find((one) => one.action === action)?.closes);
    };
    const days = (await closes("ann")).map((one) => (one == null ? null : dayOf({ due: one })));
    assert.deepEqual(days, ["2026-12-29", "2026-12-29"]);
    // Of a day that they are told, whoever may not see the passage isn't told which it is.
    const citing = ([one]: Awaited<ReturnType<typeof closes>>) =>
      one != null && "trace" in one
        ? (one.trace as { readonly citation: { readonly document: string } | null }).citation
        : undefined;
    assert.equal(citing(await closes("ann"))?.document, document);
    assert.equal(citing(await closes("bo")), null);
    gives.set(document, false);
    const [untold] = await closes("ann");
    assert.ok(untold != null && "undetermined" in untold);
    assert.deepEqual(await closes("bo"), [untold, untold]);
  },

  // canon:xenz0n — One date gives one reminder
  "a date whose day isn't in the words cited for it holds no step's day": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const on = "2026-12-28";
    const { step } = await w.done("ann", planStep, {
      ...{ work: "Ask for the lease.", place: { on: "project", project: TIPS }, project: TIPS },
      ...{ day: null, apart: [], start: true },
    });
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office, { forStep: step.step });
    const { document } = await bring(w, "The office answers soon.");
    const { clock: one } = await stated(w, action, promised(document, on));
    const ann = await w.as("ann");
    const holds = () => actionReader(datesOf(w)).holdsDay(ann, step.step, on);
    assert.equal(holds(), true);
    gives.set(document, false);
    assert.equal(holds(), false);
    // What was met leaves nothing to tell, so the step doesn't read as overdue by that day.
    await w.done("ann", settleClock, { clock: one, as: { met: "2026-12-21" }, why: null });
    assert.equal(holds(), true);
  },
});
