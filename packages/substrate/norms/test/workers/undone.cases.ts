// What the in-force read tells of a later vote that had taken back what a norm rests on, once that vote was withdrawn as
// recorded by mistake: the norm is in force again, with which vote counts no more; and to whom.
import assert from "node:assert/strict";
import { bringEventBack, relateEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { inForce, inForceAt, type Norm, type NormId, undoneOn, writeOverride } from "../../contract.ts";
import {
  act,
  captured,
  event,
  hiddenEvent,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  stated,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const TESTIMONY = { testimony: { basis: "The minutes say so.", date: null } };
const DAY = "2025-01-01";
const LATER = "2024-06-01";

/** A norm in force from 2020 through 2030, or to the event given, enacted by the vote given. */
function enacted(w: World, vote: string, over: Record<string, unknown> = {}, ending: string | null = null) {
  const doc = captured(w);
  const end = ending === null ? on("2030-12-31", page(doc, 0)) : { stated: true, event: ending };
  const period = { start: on("2020-01-01", page(doc, 0)), end };
  return norm(w, { kind: "policy", citation: "HSO 4/21", period, basis: { enactment: { event: vote } }, ...over }, doc);
}
const relates = (w: World, from: string, to: string, attestation: object = TESTIMONY) =>
  wrote(w, relateEvents, { from, to, kind: "reverses", attestation });
/** Withdraws an event a second after whatever was done before, and answers when. */
async function withdrawn(w: World, id: string): Promise<string> {
  w.clock.advance(1000);
  await wrote(w, withdrawEvent, { event: id, reason: "I read the wrong line." });
  return new Date(w.clock.now()).toISOString();
}
/** What the op answers of a norm on a day: the answer with what counts no more, or `none` where it has no such field. */
async function told(
  w: World,
  { id }: { readonly id: NormId },
  date = DAY,
  path: string | null = null,
  ctx = w.ctx.ann,
) {
  const read = value(await act(w, inForceAt, { norm: id, instrument: null, path, date }, ctx));
  return [read.answer, read.undone ?? "none"];
}
const IN = ["in_force", "none"];
const OPEN = ["undetermined", "none"];

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  // canon:z17m3g — "In force on this date?" has four answers, each with its reason
  "a norm whose enactment a later vote had reversed is in force again once that was withdrawn, and the read says which vote counts no more":
    async (s) => {
      const w = await world(s);
      const [vote, later] = [await event(w, "2019-12-01", "vote"), await event(w, LATER, "vote")];
      const policy = await enacted(w, vote.id);
      await relates(w, later.id, vote.id);
      assert.deepEqual(await told(w, policy), OPEN);
      const at = await withdrawn(w, later.id);
      const undone = [{ event: later.id, at }];
      assert.deepEqual(await told(w, policy), ["in_force", undone]);
      assert.deepEqual(await told(w, policy, DAY, null, w.ctx.assistant), ["in_force", undone]);
      assert.deepEqual(await told(w, policy, "2024-01-01"), IN, "before that vote it was open to nobody");
      assert.equal("undone" in value(inForce(w.norms, w.ctx.ann, { norm: policy.id, path: null, date: DAY })), false);
      const ofEvents = (date: string, ...events: (typeof vote.id)[]) =>
        value(undoneOn(w.norms, w.ctx.ann, { events, date }));
      assert.deepEqual([ofEvents(DAY, vote.id), ofEvents("2024-01-01", vote.id)], [undone, []]);
      await wrote(w, bringEventBack, { event: later.id });
      assert.deepEqual(await told(w, policy), OPEN);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nobody is told who couldn't see the vote, or that it reversed the other": async (s) => {
    const w = await world(s);
    const [vote, other] = [await event(w, "2019-12-01", "vote"), await event(w, "2019-12-01", "vote")];
    const [secret, open] = [await hiddenEvent(w, LATER), await event(w, LATER, "vote")];
    const first = await enacted(w, vote.id);
    const second = await enacted(w, other.id, { citation: "HSO 5/21" });
    await relates(w, secret.id, vote.id);
    const letter = page(captured(w, { restrictedTo: [PROJECT_A] }), 0);
    await relates(w, open.id, other.id, { passage: letter });
    for (const [policy, by] of [
      [first, secret],
      [second, open],
    ] as const) {
      assert.deepEqual([await told(w, policy), await told(w, policy, DAY, null, w.ctx.bo)], [OPEN, IN]);
      const at = await withdrawn(w, by.id);
      assert.deepEqual(await told(w, policy), ["in_force", [{ event: by.id, at }]]);
      assert.deepEqual(await told(w, policy, DAY, null, w.ctx.bo), IN);
    }
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "one that was canceled is told of no day, one put off of any, and one that had reversed an end of a norm that is over":
    async (s) => {
      const w = await world(s);
      const votes = [];
      for (const status of ["canceled", "postponed"]) {
        const [vote, later] = [await event(w, "2019-12-01", "vote"), await event(w, LATER, "vote")];
        const policy = await enacted(w, vote.id, { citation: `HSO ${votes.length + 1}/21` });
        await relates(w, later.id, vote.id);
        await stated(w, later.id, status);
        votes.push({ policy, later: later.id, at: await withdrawn(w, later.id) });
      }
      const [canceled, putOff] = votes;
      assert.ok(canceled !== undefined && putOff !== undefined);
      assert.deepEqual(await told(w, canceled.policy), IN);
      const any = ["in_force", [{ event: putOff.later, at: putOff.at }]];
      assert.deepEqual(await told(w, putOff.policy, "2020-02-01"), any);

      const [vote, ending] = [await event(w, "2019-12-01", "vote"), await event(w, "2023-01-01", "vote")];
      const over = await enacted(w, vote.id, { citation: "HSO 9/21" }, ending.id);
      const later = await event(w, LATER, "vote");
      await relates(w, later.id, ending.id);
      assert.deepEqual(await told(w, over), OPEN);
      const at = await withdrawn(w, later.id);
      assert.deepEqual(await told(w, over), ["not_in_force", [{ event: later.id, at }]]);
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a vote that bore on one section alone is told of that section, and not of the whole": async (s) => {
    const w = await world(s);
    const votes = [await event(w, "2019-12-01", "vote"), await event(w, "2019-12-01", "vote")];
    const [law, order] = [
      await enacted(w, String(votes[0]?.id), { kind: "ordinance", citation: "P.E.B.L. § 12" }),
      await enacted(w, String(votes[1]?.id)),
    ];
    for (const path of ["5", "9"]) await portion(w, law, path);
    await portion(w, order, "1");
    const until = await event(w, "2022-01-01", "vote");
    const text = order.held.state === "text" ? order.held.text[0] : undefined;
    assert.ok(text !== undefined);
    value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: order.id, path: "1" as never },
        target: { norm: law.id, path: "9" as never },
        until: { event: until.id },
        cites: text,
        reason: "The order displaces section 9 for now.",
      }),
    );
    const later = await event(w, LATER, "vote");
    await relates(w, later.id, until.id);
    assert.deepEqual(await told(w, law, DAY, "9"), OPEN);
    const at = await withdrawn(w, later.id);
    assert.deepEqual(await told(w, law, DAY, "9"), ["in_force", [{ event: later.id, at }]]);
    assert.deepEqual([await told(w, law, DAY, "5"), await told(w, law)], [IN, IN]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a withdrawn vote is told that had reversed the vote which took back the end and enacted the next version": async (
    s,
  ) => {
    const w = await world(s);
    const [vote, ending] = [await event(w, "2019-12-01", "vote"), await event(w, "2023-01-01", "vote")];
    const [first, second] = [await event(w, LATER, "vote"), await event(w, "2024-09-01", "vote")];
    const one: Norm = await enacted(w, vote.id, {}, ending.id);
    await relates(w, first.id, ending.id);
    const doc = captured(w);
    const period = { start: on("2024-07-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
    const basis = { enactment: { event: first.id } };
    await norm(w, { kind: "policy", citation: "HSO 4/24", period, basis, supersedes: one.id }, doc);
    await relates(w, second.id, first.id);
    const undone = () => value(undoneOn(w.norms, w.ctx.ann, { norm: one.id, path: null, date: DAY }));
    assert.deepEqual([(await told(w, one))[0], undone()], ["undetermined", []]);
    const at = await withdrawn(w, second.id);
    assert.deepEqual([(await told(w, one))[0], undone()], ["not_in_force", [{ event: second.id, at }]]);
  },
});
