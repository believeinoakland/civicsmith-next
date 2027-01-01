// How the source of a duty stood, by an event that a paper of one project tells of, once that event was joined to one that
// everybody sees: what rests on that answer names the paper, and whoever knew the event by none has their own answer.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { type Norm, roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { datedFactOf, holdEvent, mergeEvents, partEvents, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ObligationId, ruleStands, standsOn, transitionsFor } from "../../contract.ts";
import { partOf } from "./lines-town.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  heldFact,
  hiddenFact,
  norm,
  PROJECT_B,
  page,
  portion,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const DAY = "2026-03-05";
type End = Parameters<typeof writeOverride>[2]["target"];
const pathOf = (path: string) => path as End["path"];
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** An event that everybody sees on Ann's word, and the same as a paper of project A alone tells it, with that paper. */
async function twice(w: World, date: string, kind = "vote") {
  const open = (await event(w, kind, date)).id;
  const datedFact = await hiddenFact(w, date);
  const attestation = { datedFact, passage: null };
  const given = { kind, status: "scheduled", attestation, where: null, concerns: [], within: null };
  const hidden = (await wrote(w, holdEvent, given)).id;
  const fact = datedFactOf(w.time, w.ctx.ann, datedFact) ?? assert.fail("Ann sees the paper");
  return { open, hidden, paper: fact.passage.document };
}
type Twice = Awaited<ReturnType<typeof twice>>;
/** Joins the two into one a minute after the time given, and goes a minute on. */
async function joined(w: World, { open, hidden }: Twice, time: string): Promise<void> {
  at(w, `2026-05-01T${time}:00Z`);
  await wrote(w, mergeEvents, { keep: open, absorb: hidden, reason: "They are one event." });
  w.clock.set(w.clock.now() + 60_000);
}

/** A norm of the town with portion 2, which its text has in force from 2020 through 2030, but for what is given. */
async function rule(w: World, citation: string, more: object = {}, start?: unknown, by = w.ctx.ann): Promise<Norm> {
  const doc = captured(w);
  const stated = (date: string) => ({ stated: true, date: day(date), cites: page(doc) });
  const period = { start: start ?? stated("2020-01-01"), end: stated("2030-12-31") };
  const held = await norm(w, { citation, held: { state: "text", text: [page(doc)] }, period, ...more }, false, by);
  await portion(w, held, "2");
  return held;
}
/** Portion 2 of a policy displaces that of another norm until an event. */
const displaces = async (w: World, by: Norm, target: Norm, until: Twice["open"]) =>
  value(
    await writeOverride(w.policies, w.ctx.ann, {
      ...{ by: { norm: by.id, path: pathOf("2") }, target: { norm: target.id, path: pathOf("2") } },
      ...{ until: { event: until }, cites: textOf(by), reason: "It displaces the notice for a while." },
    }),
  );
/** One act repeals another norm, from a day or at an event. */
const repeals = async (w: World, by: Norm, to: Norm, effective: { date: string } | { event: Twice["open"] }) =>
  value(
    await writeRelation(w.laws, w.ctx.ann, {
      kind: roleKinds(w.norms).repeals ?? assert.fail("the laws have the role"),
      ...{ from: { norm: by.id, path: null }, to: { norm: to.id, path: null }, cites: textOf(by) },
      ...{ effective, detail: null, reason: "As the by-law says.", proposal: null },
    }),
  );
const dutyUnder = (w: World, office: EntityId, source: Norm, path: string | null = "2") =>
  declared(w, fields(office, source, { source: { kind: "norm", norm: source.id, path } }));

/** What a duty's source answers a call for the day, and whether that rests on the paper. */
function told(w: World, obligation: ObligationId, paper: string, ctx: CallContext = w.ctx.ann) {
  const days = { earliest: DAY, latest: DAY };
  const { on, sourceInForce } = standsOn(w.obligations, ctx, { obligation, days, occurrence: null });
  const answer = sourceInForce !== null && "answer" in sourceInForce ? sourceInForce.answer.answer : null;
  return [answer, on.some((one) => one === paper)];
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what rests on an order that an office adopted from a vote names the paper by which that vote was known, and not of one adopted once it was joined to another":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      at(w, "2026-05-01T12:00:00Z");
      const clerk = await entity(w);
      const [far, vote] = [(await event(w, "vote", "2030-01-01")).id, await twice(w, "2024-01-01")];
      const resolution = await rule(w, "Resolution 5", { kind: "policy", issuer: { entity: clerk } });
      const displaced = async (n: number) => {
        const [target, order] = [await rule(w, `Notice 4${n}`), await rule(w, `Order 4${n}`, { kind: "policy" })];
        await displaces(w, order, target, far);
        await wrote(w, recordAdoption, {
          ...{ norm: order.id, body: null, act: { norm: resolution.id }, cites: textOf(resolution) },
          ...{ from: { event: vote.hidden }, takes: { whole: true }, detail: null, reason: "It was adopted." },
        });
        return { target, duty: await dutyUnder(w, clerk, target) };
      };
      const before = await displaced(1);
      await joined(w, vote, "12:01");
      const since = await displaced(2);

      const each = ({ duty }: typeof before) => [told(w, duty, vote.paper), told(w, duty, vote.paper, bo)];
      assert.deepEqual(each(before), [
        ["overridden", true],
        ["undetermined", false],
      ]);
      assert.deepEqual(each(since), [
        ["overridden", false],
        ["overridden", false],
      ]);
      const measured = ({ target }: typeof before) =>
        ruleStands(w.obligations, w.ctx.ann, { norm: target.id, body: clerk, first: DAY, last: DAY })?.on.some(
          (one) => one === vote.paper,
        );
      assert.deepEqual([measured(before), measured(since)], [true, false]);

      await wrote(w, partEvents, { event: vote.hidden, theirs: [], reason: "They are two." });
      assert.deepEqual(each(before), [
        ["overridden", true],
        ["undetermined", false],
      ]);
    },

  // canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "so it is of an order of the body that an office is part of until an event": async (s) => {
    const w = await world(s, { parts: true });
    at(w, "2026-05-01T12:00:00Z");
    const [clerk, council] = [await entity(w), await entity(w, "body", "Selectboard")];
    const far = (await event(w, "vote", "2030-01-01")).id;
    const leaving = await twice(w, "2030-12-31", "departure");
    const [target, order] = [
      await rule(w, "Notice 43"),
      await rule(w, "Order 43", { kind: "policy", issuer: { entity: council } }),
    ];
    await displaces(w, order, target, far);
    await partOf(w, clerk, council, captured(w), { event: leaving.hidden, edge: "end" });
    const duty = await dutyUnder(w, clerk, target);
    await joined(w, leaving, "12:01");
    assert.deepEqual(told(w, duty, leaving.paper), ["overridden", true]);
    assert.deepEqual(told(w, duty, leaving.paper, w.ctx.bo), ["undetermined", false]);
  },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "so it is of an override until an event, and not of one that was over by then, also where another displaces still":
    async (s) => {
      const w = await world(s);
      at(w, "2026-05-01T12:00:00Z");
      const clerk = await entity(w);
      const [ahead, past] = [await twice(w, "2030-01-01"), await twice(w, "2024-01-01")];
      const displaced = async (n: number, until: Twice) => {
        const target = await rule(w, `Notice 5${n}`);
        const order = await rule(w, `Order 5${n}`, { kind: "policy", issuer: { entity: clerk } });
        await displaces(w, order, target, until.hidden);
        return dutyUnder(w, clerk, target);
      };
      const [standing, over] = [await displaced(1, ahead), await displaced(2, past)];
      const both = await rule(w, "Notice 53");
      const order = (n: number) => rule(w, `Order 5${n}`, { kind: "policy", issuer: { entity: clerk } });
      await displaces(w, await order(3), both, (await event(w, "vote", "2030-01-01")).id);
      await displaces(w, await order(4), both, past.hidden);
      const under = await dutyUnder(w, clerk, both);
      await joined(w, ahead, "12:01");
      await joined(w, past, "12:03");
      assert.deepEqual(told(w, standing, ahead.paper), ["overridden", true]);
      assert.deepEqual(told(w, standing, ahead.paper, w.ctx.bo), ["in_force", false]);
      assert.deepEqual(told(w, over, past.paper), ["in_force", false]);
      assert.deepEqual(
        [told(w, under, past.paper), told(w, under, past.paper, w.ctx.bo)],
        [
          ["overridden", false],
          ["overridden", false],
        ],
      );
    },

  // canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "so it is of the vote at which a law began, and of that at which one was repealed, and a change recorded since gives each their own word":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      at(w, "2026-05-01T12:00:00Z");
      const clerk = await entity(w);
      const vote = await twice(w, "2024-01-01");
      const begun = await rule(w, "By-law 61", {}, { stated: true, event: vote.hidden });
      const ended = await rule(w, "By-law 62");
      await repeals(w, await rule(w, "By-law 63"), ended, { event: vote.hidden });
      const duty = await declared(w, fields(clerk, begun, { due: { basis: "window", date: day("2026-02-02") } }));
      const under = await dutyUnder(w, clerk, ended, null);
      await joined(w, vote, "12:01");
      assert.deepEqual(
        [told(w, duty, vote.paper), told(w, duty, vote.paper, bo)],
        [
          ["in_force", true],
          ["undetermined", false],
        ],
      );
      assert.deepEqual(
        [told(w, under, vote.paper), told(w, under, vote.paper, bo)],
        [
          ["not_in_force", true],
          ["in_force", false],
        ],
      );

      await firePass(w);
      const changes = async (ctx: CallContext) => {
        const asked = { obligation: duty, occurrence: null, knownOn: null, after: null, limit: 50 };
        return value(await transitionsFor(w.obligations, ctx, asked)).items.map(
          ({ state, derivation: { sourceInForce: read } }) => [state, "answer" in read ? read.answer.answer : null],
        );
      };
      assert.deepEqual(
        [await changes(ann), await changes(bo)],
        [[["overdue", "in_force"]], [["overdue", "undetermined"]]],
      );
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "so it is of the vote that enacted a repeal, once a later vote took that back": async (s) => {
    const w = await world(s);
    at(w, "2026-05-01T12:00:00Z");
    const clerk = await entity(w);
    const vote = await twice(w, "2023-12-01");
    const law = await rule(w, "By-law 64");
    const act = await rule(w, "By-law 65", { basis: { enactment: { event: vote.hidden } } });
    await repeals(w, act, law, { date: "2024-01-01" });
    const duty = await dutyUnder(w, clerk, law, null);
    await joined(w, vote, "12:01");
    const later = (await event(w, "vote", "2025-01-10")).id;
    const attestation = { testimony: { basis: "The minutes say so.", date: null } };
    await wrote(w, relateEvents, { from: later, to: vote.open, kind: "reverses", attestation });
    assert.deepEqual(told(w, duty, vote.paper), ["undetermined", true]);
    assert.deepEqual(told(w, duty, vote.paper, w.ctx.bo), ["not_in_force", false]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of three votes joined one after another it names the paper by which that was known at which the law began, and not that of the one which stands":
    async (s) => {
      const w = await world(s);
      const { ada, bo } = w.ctx;
      at(w, "2026-05-01T12:00:00Z");
      const clerk = await entity(w);
      const vote = await twice(w, "2024-01-01");
      const attestation = { datedFact: await heldFact(w, "2024-01-01", PROJECT_B), passage: null };
      const given = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [], within: null };
      const { id: third } = await wrote(w, holdEvent, given, ada);
      at(w, "2026-05-01T12:01:00Z");
      await wrote(w, mergeEvents, { keep: vote.hidden, absorb: third, reason: "They are one vote." }, ada);
      at(w, "2026-05-01T12:02:00Z");
      const law = await rule(w, "By-law 66", {}, { stated: true, event: third }, ada);
      await joined(w, vote, "12:03");
      const duty = await dutyUnder(w, clerk, law);
      // Ann knew the third by the second alone, which she sees by her paper; Bo sees the one that stands.
      assert.deepEqual(told(w, duty, vote.paper), ["in_force", true]);
      assert.deepEqual(told(w, duty, vote.paper, bo), ["undetermined", false]);
    },
});
