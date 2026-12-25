import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  type Drawing,
  drawingsAllTold,
  drawingsMovedAfter,
  drawingsWillBeTold,
  INQUIRY_PACKAGE,
  projectsDrawing,
  questionsDrawnOn,
  receiveDrawings,
  registerWorkOrder,
  SURFACED_WAITS_DAYS,
  servesNow,
  setQuestionAside,
} from "../../contract.ts";
import { asked, surfaced } from "./support.ts";
import { id, MINE, QUIET, TIPS, value, type World, world } from "./world.ts";

const DRAWS: Drawing = { draws: true, stands: null, concluded: null };
const NONE: Drawing = { ...DRAWS, draws: false };
const STANDS: Drawing = { ...DRAWS, stands: { version: "first", digest: "a".repeat(64) as never } };
const CONCLUDED: Drawing = {
  ...STANDS,
  concluded: { claim: "It was not", by: "ann" as never, at: "2026-12-22T00:00:00.000Z" as never },
};
const EXPUNGED: Drawing = { ...CONCLUDED, concluded: { ...CONCLUDED.concluded, claim: null } as never };

const tell = async (w: World, project: Id<string>, question: Id<string>, order: number, drawing: Drawing) => {
  const change = { message: `${project} ${order}`, project, question, order, drawing };
  value(receiveDrawings(w.inquiries, await w.as({ scheduler: true }), [change]));
};
const positions = (w: World) =>
  drawingsMovedAfter(w.inquiries, null, 100).changes.map(({ position, question }) => [position, question]);

export const Cases = casesObject({
  // canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
  "what a project makes of a question is kept as it last told it, and only a change of it moves the question in the feed":
    async (state, env) => {
      const w = await world(state, env);
      const question = await asked(w, "ann");
      let begun = "";
      const walk: readonly (readonly [number, Drawing, "begins" | "goes_on" | "not", boolean])[] = [
        [1, NONE, "not", false],
        [2, DRAWS, "begins", true],
        [3, DRAWS, "goes_on", false],
        [4, STANDS, "goes_on", true],
        [5, CONCLUDED, "goes_on", true],
        [6, EXPUNGED, "goes_on", true],
        [6, NONE, "goes_on", false],
        [5, CONCLUDED, "goes_on", false],
        [7, NONE, "not", true],
        [8, NONE, "not", false],
        [6, EXPUNGED, "not", false],
        [9, CONCLUDED, "begins", true],
      ];
      let stands = NONE;
      let told = 0;
      let last = 0;
      for (const [order, drawing, comes, moves] of walk) {
        w.clock.advance(1000);
        await tell(w, QUIET, question, order, drawing);
        if (comes === "begins") begun = new Date(w.clock.now()).toISOString();
        if (order > told) {
          stands = drawing;
          told = order;
        }
        const { draws, ...kept } = stands;
        const expected = draws ? [{ project: QUIET, drawing: kept, since: begun }] : [];
        assert.deepEqual(projectsDrawing(w.inquiries, question), expected, `after ${order}`);
        if (moves) last += 1;
        assert.deepEqual(positions(w), last === 0 ? [] : [[last, question]], `the feed after ${order}`);
      }
      const { next } = drawingsMovedAfter(w.inquiries, null, 1);
      assert.deepEqual(drawingsMovedAfter(w.inquiries, next, 1), { changes: [], next });
      await tell(w, QUIET, id("INQ-2026-aaaaaaaaaaaaaaaa"), 10, DRAWS);
      assert.deepEqual(positions(w), [[last, question]]);
      const change = { message: "m", project: TIPS, question, order: 1, drawing: DRAWS };
      assert.deepEqual(receiveDrawings(w.inquiries, await w.as("ann"), [change]), {
        ok: false,
        code: "not_the_scheduler",
      });
    },

  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  // canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
  "a question is set aside for the team only while no project the member may learn of draws on it, and a hidden one is told of nowhere":
    async (state, env) => {
      const w = await world(state, env);
      const [open, hidden] = [await asked(w, "ann"), await asked(w, "ann", { question: "Who signed?" })];
      await tell(w, TIPS, open, 1, DRAWS);
      await tell(w, QUIET, open, 1, DRAWS);
      await tell(w, QUIET, hidden, 2, DRAWS);
      const aside = async (who: string, question: Id<string>) => {
        const { seen } = await w.read(who, question);
        const done = await w.ask(who, setQuestionAside, { question, seen, to: "dismissed", reason: "Known" });
        return done.ok ? "accepted" : [done.code, done.items];
      };
      assert.deepEqual(await aside("cy", open), ["drawn_on", [TIPS]]);
      assert.deepEqual(await aside("ann", open), ["drawn_on", [QUIET, TIPS].sort()]);
      assert.deepEqual(await aside("ann", hidden), ["drawn_on", [QUIET]]);
      assert.equal(await aside("cy", hidden), "accepted");
      assert.equal(projectsDrawing(w.inquiries, hidden).length, 1);
      await tell(w, TIPS, open, 2, NONE);
      assert.equal(await aside("cy", open), "accepted");
    },

  "the questions a project draws on come newest first, a page at a time": async (state, env) => {
    const w = await world(state, env);
    const questions: Id<string>[] = [];
    for (const wait of [0, 1000, 0, 1000]) {
      w.clock.advance(wait);
      questions.push(await asked(w, "ann"));
    }
    for (const [at, order] of [2, 0, 3, 1].entries()) await tell(w, TIPS, questions[order] as Id<string>, at, DRAWS);
    await tell(w, MINE, questions[0] as Id<string>, 1, DRAWS);
    const found: string[] = [];
    for (let after: number | null = null; ; ) {
      const page: ReturnType<typeof questionsDrawnOn> = questionsDrawnOn(w.inquiries, TIPS, after, 1);
      found.push(...page.questions);
      if (page.next === null) break;
      after = page.next;
    }
    // Two begun at one instant stand in the order they were told of.
    assert.deepEqual(found, [questions[3], questions[1], questions[2], questions[0]]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:37c2ek — A question can serve several projects, each with its own relationship to it
  "in a copy put back no question is set aside until every drawing is told anew, and the feed gives no position twice":
    async (state, env) => {
      const w = await world(state, env);
      const question = await surfaced(w);
      await tell(w, TIPS, question, 1, DRAWS);
      await tell(w, TIPS, question, 2, STANDS);
      const copy = takeCopy(kernelStore, state, w.store, INQUIRY_PACKAGE.name);

      const backWith = async (told: boolean) => {
        await state.storage.deleteAll();
        const back = await world(state, env);
        if (told) drawingsWillBeTold(back.inquiries);
        putBack(kernelStore, back.store, INQUIRY_PACKAGE.name, copy);
        for (const one of back.rebuilds()) rebuilt(one);
        const { seen } = await back.read("cy", question);
        const aside = () => back.refused("cy", setQuestionAside, { question, seen, to: "deferred", reason: "Later" });
        return { back, aside };
      };
      // While no package tells drawings, none is waited for.
      assert.equal(await (await backWith(false)).aside(), "accepted");

      const { back, aside } = await backWith(true);
      assert.deepEqual([projectsDrawing(back.inquiries, question), positions(back)], [[], []]);
      assert.equal(await aside(), "drawings_untold");
      // Nor by the system, once nobody has acted on it for long.
      back.clock.advance((SURFACED_WAITS_DAYS + 1) * DAY);
      await back.firing();
      assert.equal((await back.read("cy", question)).state, "surfaced");
      await tell(back, TIPS, question, 2, STANDS);
      assert.deepEqual(positions(back), [[3, question]]);
      assert.equal(await aside(), "drawings_untold");
      assert.equal(drawingsAllTold(back.inquiries, await back.as("ann")).ok, false);
      const scheduler = await back.as({ scheduler: true });
      for (const _ of [1, 2]) assert.equal(drawingsAllTold(back.inquiries, scheduler).ok, true);
      assert.equal(await aside(), "drawn_on");
    },

  "what work serves is asked of the one reader registered, and is nothing until there is one": async (state, env) => {
    const w = await world(state, env);
    const question = await asked(w, "ann");
    assert.equal(servesNow(w.inquiries, question), null);
    value(registerWorkOrder(w.inquiries, () => "aspiration"));
    assert.equal(servesNow(w.inquiries, question), "aspiration");
    const second = registerWorkOrder(w.inquiries, () => null);
    assert.deepEqual(second, { ok: false, code: "work_order_registered" });
  },
});
