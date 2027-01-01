// What a run read, was given back or was handed that is of something other than a document held: whether its AI may still
// have it, asked alike as it is read first, at each later step, in a follow-up, and of a package's request.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { newRequestId } from "@civicsmith/kernel-work";
import { expungeObservation, recordObservation } from "@civicsmith/slice-content";
import { guidesInForce } from "@civicsmith/slice-guides";
import type { ToolGiven, WordsOf } from "@civicsmith/slice-run-kinds";
import { deleteStep, planStep } from "@civicsmith/slice-steps";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, TIPS, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  ASSISTANT_PACKAGE,
  type AssistantAsked,
  type AssistantStart,
  answerRunWait,
  assistantRoute,
  quoteRun,
  runOfRequest,
  runReads,
} from "../../contract.ts";
import { driver, PAID, PLAN, READS } from "./driver.ts";
import { GUIDE_WORK } from "./world.ts";

const WHY = { ground: { ground: "confidential" }, reason: "It names a source." } as const;
const FEE = "The fee was $40.";
const NOTHING = { documents: [], things: [], work: [] } as const;
const REFUSED = { said: JSON.stringify({ refused: "subject_absent" }) };
const RECORD = { kind: "record", item: null } as const;
const IN_TIPS = { kind: "project", item: TIPS } as const;

/** A driver whose look answers the fee, of whatever a case says that this is of. */
async function looking(state: DurableObjectState, env: CasesEnv) {
  const d = driver(state, env);
  const { w, own, begin, ordered, did, uses } = d;
  await w.ready();
  let of: WordsOf = NOTHING;
  const reads = () => ({ ...of, own: null, look: null });
  const tools = own.given.tools.map(
    (tool): ToolGiven => (tool.use === "read" && tool.op === guidesInForce ? { ...tool, reads } : tool),
  );
  Object.assign(own, { given: { ...own.given, tools } satisfies AssistantStart });
  w.now.door.set(READS, () => ({ words: FEE }));
  /** Has a run look once, and answers what its AI was told. */
  const look = async (over: AssistantAsked["over"], what: Partial<WordsOf>) => {
    const run = await begin({ over });
    const step = await ordered(run, did(await ordered(run), PLAN));
    of = { ...NOTHING, ...what };
    return { run, step, told: await uses(run, step, "use-1") };
  };
  /** How many turns of that run a follow-up over that would leave out. */
  const leftOut = async (run: string, over: AssistantAsked["over"] = IN_TIPS) => {
    const asked = { is: "ask", words: "And then?", before: [{ by: "assistant", words: FEE, run }] } as const;
    const given = { over, asked, bounds: null, remakes: null, agreed: [] };
    return (await w.done("ann", quoteRun, given)).leavesOut;
  };
  /** Whether a run's step goes on as it is, with the fee, or is halted to begin anew. */
  const stillHas = async (run: string) => {
    const order = await d.desk.next(d.held(run), null);
    return !("halt" in order) && JSON.stringify(order).includes(FEE);
  };
  return { ...d, look, leftOut, stillHas };
}

export const Cases = casesObject({
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "what rests on a paper that was gone, or on another project's work, is had no more once that project is kept from AI":
    async (state, env) => {
      const { w, own, held, ordered, did, begin, uses, look, leftOut, stillHas } = await looking(state, env);
      const { document: paper } = await bring(w, "Told in confidence.");
      await limit(w, paper, [TIPS, DUES]);
      await w.done("ann", expungeDocument, { document: paper, ...WHY });
      await w.settle();
      const rests = {
        paper: { things: [id(paper)] },
        work: { work: [{ project: DUES, what: "ACTN-1" }] },
      };
      const runs: string[] = [];
      for (const [name, of] of Object.entries(rests)) {
        const { run, told } = await look(IN_TIPS, of);
        assert.deepEqual(told, { said: JSON.stringify({ words: FEE }) }, name);
        assert.deepEqual([await leftOut(run), await stillHas(run)], [0, true], name);
        runs.push(run);
      }
      const other = await begin();
      const step = await ordered(other, did(await ordered(other), PLAN));
      const callOf = (run: string) => w.as((held(run) as unknown as { readonly bearer: Who }).bearer);
      const [ofPaper = ""] = runs;
      const isTold = async (run: string) =>
        runReads(w.assistant).seen(await callOf(run))({ by: ofPaper, at: own.instant() });
      assert.equal(await isTold(ofPaper), true);

      w.now.keptAway = { project: DUES };
      for (const run of runs) {
        assert.deepEqual([await leftOut(run), await stillHas(run)], [1, false]);
        assert.ok(!JSON.stringify(await ordered(run)).includes(FEE), "nor is it there as the step begins anew");
      }
      assert.equal(await isTold(ofPaper), false, "its own proposals are not given back to it");
      // Nor is another run told what that one proposed.
      const ctx = await callOf(other);
      w.now.door.set(READS, () => {
        assert.equal(runReads(w.assistant).seen(ctx)({ by: ofPaper, at: own.instant() }), true);
        return { words: FEE };
      });
      assert.deepEqual(await uses(other, step, "use-1"), REFUSED);
      // And what is so already is refused as it is first read.
      w.now.door.set(READS, () => ({ words: FEE }));
      for (const of of Object.values(rests)) assert.deepEqual((await look(IN_TIPS, of)).told, REFUSED);
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a question is had by the projects it is limited to, and a row by what its owner answers in the run's own sight; neither once it is gone":
    async (state, env) => {
      const { w, look, leftOut, stillHas } = await looking(state, env);
      const question = id(await opened(w, "Who was paid?", { project: MINE }));
      assert.deepEqual((await look(IN_TIPS, { things: [question] })).told, REFUSED);
      const inMine = { kind: "project", item: MINE } as const;
      assert.notDeepEqual((await look(inMine, { things: [question] })).told, REFUSED);

      const { step: planned } = await w.done("ann", planStep, {
        ...{ work: "Hold the intake interview", place: { on: "project", project: TIPS }, project: null },
        ...{ day: null, apart: [], start: false },
      });
      const step = id(planned.step);
      const alone = await look(RECORD, { things: [step] });
      const placed = await look(RECORD, { things: [step], work: [{ project: TIPS, what: step }] });
      // A follow-up over the record has no project in sight; but another project's work, told as that, goes by keep-away.
      assert.deepEqual(
        [await leftOut(alone.run, RECORD), await leftOut(alone.run), await leftOut(placed.run, RECORD)],
        [1, 0, 0],
      );
      // That work names a row which rests on what is limited to a third project.
      const { step: asking } = await w.done("ann", planStep, {
        ...{ work: "Ask who was paid", place: { on: "questions", questions: [question] }, project: null },
        ...{ day: null, apart: [], start: false },
      });
      const beside = id(asking.step);
      const third = await look(RECORD, { things: [beside], work: [{ project: TIPS, what: beside }] });
      assert.equal(await leftOut(third.run, RECORD), 1);
      const account = { words: "The gate was chained.", observedAt: "2026-12-20", where: null, basis: "I was there." };
      const stated = { ...account, relays: null, project: null, draft: null };
      const { observation } = await w.done("ann", recordObservation, stated);
      const noted = await look(RECORD, { things: [id(observation)] });
      assert.equal(await leftOut(noted.run), 0);

      await w.done("ann", deleteStep, { step, question: null });
      await w.done("ann", expungeObservation, { observation, ...WHY });
      await w.settle();
      for (const { run } of [alone, placed, noted])
        assert.deepEqual([await leftOut(run), await stillHas(run)], [1, false]);
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a request ends its run once what it names may be had no more, and is not taken again": async (state, env) => {
    const { w, own, desk, held, ordered, ends } = driver(state, env);
    await w.ready();
    const { document } = await bring(w, PAID);
    const names = (ask: JsonValue): WordsOf => ({
      ...NOTHING,
      documents: [id((ask as { readonly sheet: string }).sheet)],
    });
    const tools = own.given.tools.map((tool) =>
      tool.proposes?.open == null ? tool : ({ ...tool, proposes: { ...tool.proposes, names } } as ToolGiven),
    );
    Object.assign(own, { given: { ...own.given, tools } satisfies AssistantStart });
    const ann = await w.as("ann");
    const hands = async () => {
      const request = {
        ...{ id: newRequestId(w.holds(ASSISTANT_PACKAGE).work([])), kind: GUIDE_WORK.name, subject: id(TIPS) },
        ...{ receiver: GUIDE_WORK.receiver.name, ask: { sheet: document } },
      };
      const taken = await assistantRoute(w.assistant).take(ann, request);
      return { request, code: taken.ok ? null : String(taken.code) };
    };
    const { request, code } = await hands();
    assert.equal(code, null);
    const run = String((await w.done("ann", runOfRequest, { request: request.id })).run);
    const asked = { over: IN_TIPS, asked: { is: "request", request: request.id } } as const;
    const { shown } = await w.done("ann", quoteRun, { ...asked, bounds: null, remakes: null, agreed: [] });
    await w.done("ann", answerRunWait, { run, answer: { accept: shown } });
    const { step } = await ordered(run);
    await limit(w, document, [MINE]);
    assert.deepEqual(await desk.leave(held(run), { id: "call-1", step, sends: 30 }), { halt: true });
    assert.deepEqual(ends(run), { why: "refused", code: "subject_absent", by: null });
    assert.equal((await hands()).code, "request_absent");
  },
});
