import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { actsHeld, type QuestionId } from "@civicsmith/slice-question-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  receiveDrawings,
  registerWorkOrder,
  SURFACED_WAITS_DAYS,
  takeUpQuestion,
  tieSubjects,
} from "../../contract.ts";
import { surfaced } from "./support.ts";
import { aiIn, QUIET, TIPS, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
  "a surfaced question is deferred 30 days after the last act on it, by the system and with why, and can still be taken up":
    async (state, env) => {
      const w = await world(state, env);
      const left = await surfaced(w);
      const tied = await surfaced(w, undefined, "Who signed the lease?");
      await w.pass(DAY);
      const entity = await w.entity("body", "Port of Ellery");
      const tie = { question: tied, tie: [{ entity }], untie: [], reason: null, acknowledged: [] };
      await w.done("bo", tieSubjects, tie);
      const states = async () => [(await w.read("bo", left)).state, (await w.read("bo", tied)).state];
      await w.pass((SURFACED_WAITS_DAYS - 1) * DAY - 1000);
      assert.deepEqual(await states(), ["surfaced", "surfaced"]);
      await w.pass(2000);
      assert.deepEqual(await states(), ["deferred", "surfaced"]);
      const { aside } = await w.read("bo", left);
      assert.deepEqual([aside?.by, aside?.reason], [null, "no_member_acted"]);
      await w.pass(DAY);
      assert.deepEqual(await states(), ["deferred", "deferred"]);
      await w.done("bo", takeUpQuestion, { question: left, words: null, acknowledged: [] });
      await w.pass(2 * SURFACED_WAITS_DAYS * DAY);
      assert.equal((await w.read("bo", left)).state, "open");
    },

  // canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
  // canon:m3nb22 — A count is a disclosure
  "one isn't deferred while a project draws on it that its readers may learn of, nor for 30 days after, and any other project changes nothing":
    async (state, env) => {
      const w = await world(state, env);
      const [open, hidden] = [await surfaced(w), await surfaced(w, undefined, "Who signed the lease?")];
      const own = await surfaced(w, aiIn(QUIET), "Who owns the pier?");
      const tell = async (project: typeof TIPS, question: QuestionId, order: number, draws: boolean) => {
        const drawing = { draws, stands: null, concluded: null };
        const change = { message: `${question} ${order}`, project, question, order, drawing };
        value(receiveDrawings(w.inquiries, await w.as({ scheduler: true }), [change]));
        await w.firing();
      };
      await tell(TIPS, open, 1, true);
      await tell(QUIET, hidden, 1, true);
      await tell(QUIET, own, 1, true);
      const states = async () => Promise.all([open, hidden, own].map(async (one) => (await w.read("ann", one)).state));
      await w.pass((SURFACED_WAITS_DAYS + 1) * DAY);
      assert.deepEqual(await states(), ["surfaced", "deferred", "surfaced"]);
      await tell(TIPS, open, 2, false);
      await w.pass((SURFACED_WAITS_DAYS - 1) * DAY);
      assert.deepEqual(await states(), ["surfaced", "deferred", "surfaced"]);
      await w.pass(2 * DAY);
      assert.deepEqual(await states(), ["deferred", "deferred", "surfaced"]);
    },

  // canon:z7fmf4 — A published finding cannot be set down
  "one that can't be deferred stays as it is, and the others are deferred all the same": async (state, env) => {
    const w = await world(state, env);
    const published = await surfaced(w);
    const other = await surfaced(w, undefined, "Who signed the lease?");
    await w.publish(published);
    await w.pass((SURFACED_WAITS_DAYS + 1) * DAY);
    assert.equal((await w.read("ann", published)).state, "surfaced");
    assert.equal((await w.read("ann", other)).state, "deferred");
    const lines = actsHeld(w.held, published, null, 10).map(({ did }) => did);
    assert.deepEqual(lines, ["surfaced"]);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "what is due beyond a batch goes by what it serves, after what has waited a whole cadence more": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const raise = async (many: number, what: string) => {
      const raised: QuestionId[] = [];
      for (let n = 0; n < many; n += 1) raised.push(await surfaced(w, undefined, `${what} ${n}?`));
      return raised;
    };
    const first = await raise(24, "Who let contract");
    const serving = new Map<string, "objective_gap" | "aspiration">([
      [String(first.at(-1)), "objective_gap"],
      [String(first.at(-2)), "aspiration"],
    ]);
    value(registerWorkOrder(w.inquiries, (question) => serving.get(question) ?? null));
    const left = async (raised: readonly QuestionId[]) => {
      const states = await Promise.all(raised.map(async (one) => (await w.read("ann", one)).state));
      return raised.filter((_, at) => states[at] === "surfaced");
    };
    // The copy slept past their day, and a firing takes twenty.
    w.clock.advance((SURFACED_WAITS_DAYS + 1) * DAY);
    await w.firing();
    const late = first.slice(18, 22);
    assert.deepEqual(await left(first), late);
    // Those left have waited a cadence more once these come due, so they go before them, whatever these serve.
    const second = await raise(17, "Who paid contract");
    for (const question of second) serving.set(question, "objective_gap");
    w.clock.advance((SURFACED_WAITS_DAYS + 1) * DAY);
    await w.firing();
    assert.deepEqual([await left(first), await left(second)], [[], second.slice(-1)]);
  },
});
