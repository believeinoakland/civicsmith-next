// How a test drives a run: it asks for one, then asks the desk as the worker does, and says what each step's AI answered.
import assert from "node:assert/strict";
import type { CallToldNow, Desk, Held, StepOrder } from "@civicsmith/fleet-agent";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { type AssistantAsked, assistantDesk, quoteRun, startRun } from "../../contract.ts";
import { type Run, runKept } from "../../src/runs.ts";
import { spentBy } from "../../src/spent.ts";
import { State } from "../../src/state.ts";
import { PROPOSAL } from "../../src/tables.ts";
import { type InPlace, world } from "./world.ts";

export const PAID = "The board paid $5,000 for the audit.";
export const READS = "guides_in_force";
export const quote = (document: string) => ({
  words: `"${PAID}"`,
  says: "quote",
  rests: [{ on: "words", document, address: "p1", quote: PAID }],
});
export const joins = (words: string) => ({ words, says: "joins", rests: [] });
export const composed = (sentences: readonly object[], proposals: readonly object[] = []) => ({
  ...{ sentences, asksBack: null, offers: [], determinations: [], suggests: [], proposals },
});
export const PLAN = { understood: "", looks: ["the minutes"] };
export const NOTES = { notes: "The minutes tell of it." };
export const GUIDE = {
  tool: "propose_guide",
  takes: JSON.stringify({ request: null, proposal: { guide: "minutes" } }),
};

/** A question raised of a document, by the tool that takes one. */
export const asksOf = (about: string) => ({ tool: "surface_question", takes: JSON.stringify({ about }) });

export function driver(state: DurableObjectState, env: CasesEnv, others: InPlace = {}) {
  const w = world(state, env, others);
  const own = State.of(w.assistant);
  const desk = assistantDesk(w.assistant);
  const begin = async (over: Partial<AssistantAsked> = {}, who = "ann"): Promise<string> => {
    const asked: AssistantAsked = {
      ...{ over: { kind: "project", item: TIPS }, bounds: null, remakes: null, agreed: [] },
      asked: { is: "ask", words: "What was paid for the audit?", before: [] },
      ...over,
    } as AssistantAsked;
    const { shown } = await w.done(who, quoteRun, asked);
    return (await w.done(who, startRun, { ...asked, shown })).run;
  };
  const kept = (run: string): Run => runKept(own, run) ?? assert.fail("the run is gone");
  /** What the worker holds of a run's stretch now. */
  const held = (run: string): Held =>
    (w.worker.took.findLast((one) => one.run === run) as Held | undefined) ?? assert.fail("the worker has it not");
  const ordered = async (run: string, did: Parameters<Desk["next"]>[1] = null): Promise<StepOrder> => {
    const order = await desk.next(held(run), did);
    return "halt" in order ? assert.fail(`halted: ${JSON.stringify(kept(run).end ?? kept(run).work)}`) : order;
  };
  const did = ({ step }: StepOrder, answer: unknown) => ({ step, answer: answer as JsonValue, cut: false });
  const uses = (run: string, { step }: StepOrder, name: string, tool = READS, takes: JsonValue = {}) =>
    desk.use(held(run), step, { id: name, tool, takes });
  const spent = (run: string, answer = 1) => spentBy(own, kept(run), answer);
  const ends = (run: string) => kept(run).end?.end;
  const proposals = (run: string) =>
    own.rows(sql`SELECT state FROM ${PROPOSAL} WHERE n = ${kept(run).n} ORDER BY rowid`).map((row) => row.state);
  return { w, own, desk, begin, kept, held, ordered, did, uses, spent, ends, proposals };
}
export const call = (name: string, metered: Partial<CallToldNow["metered"]> = {}): CallToldNow => ({
  ...{ call: name, connecting: 1, at: "2026-01-01T00:00:00.000Z", cost: null, answeredBy: "one", ended: "answered" },
  ...{ charged: "account", opening: null, searched: [], trouble: null },
  metered: {
    ...{ input: null, output: null, cache_read: null, cache_write: null },
    cache_write_long: null,
    search: null,
    ...metered,
  },
});
