// The side of the trial that runs inside workerd: one object holds a record, brought in and indexed as the product does it, with
// `slice/find` over it; another holds the assistant, and asks it a question as a member does, from `quoteRun` to `runProgress`.
// Each message goes out through `SENDER`, which alone knows who answers. Nothing here decides or checks anything.
import { DurableObject } from "cloudflare:workers";
import assert from "node:assert/strict";
import { readText } from "@civicsmith/intake-text";
import { admitPackageCaller, describeOp } from "@civicsmith/kernel-ops";
import { browse, search } from "@civicsmith/slice-find";
import { bring } from "@civicsmith/world/intake-capture";
import { toolsGiven } from "../../packages/app/plane/src/tools.ts";
import { type AssistantStart, assistantGate, runProgress, stopRun } from "../../packages/slice/assistant/contract.ts";
import { call, driver } from "../../packages/slice/assistant/test/workers/driver.ts";
import { world } from "../../packages/slice/find/test/workers/support.ts";
import type { SaidBefore } from "../../packages/slice/run-kinds/contract.ts";
import { saidBefore, type Turn } from "../../packages/ui/ai/src/conversation.ts";
import type { Way } from "./draw.ts";

export type File = { readonly title: string; readonly bytes: Uint8Array };
export type Put = { readonly question: string; readonly n: number; readonly told: string; readonly asked: string } & {
  /** The effort that the product states in the AI's settings, `null` where it states none, and the most tokens that it lets be written. */
  readonly effort: string | null;
  readonly room: number;
};
/** Where a list of AIs states an effort, in the fields that `withLessEffort` of `fleet/agent` knows. */
function effortIn(settings: unknown): string | null {
  const { output_config, reasoning, reasoning_effort } = (settings ?? {}) as { readonly [name: string]: unknown };
  const within = [output_config, reasoning].map((one) => (one as { readonly effort?: unknown } | null | undefined)?.effort);
  return ([...within, reasoning_effort].find((one) => typeof one === "string") as string | undefined) ?? null;
}
export type Said = {
  readonly text: string;
  readonly cut: boolean;
  readonly input: number | null;
  readonly output: number | null;
};
/** How one question went: what its member is shown, and how its run ended. `stopped`: no reply came, so that it isn't over. `way`:
 *  whether the lines of papers were asked for, or the run is one of before, in which an AI would write; then nobody is asked. */
export type Went = {
  readonly calls: number;
  readonly stopped: string | null;
  readonly end: unknown;
  readonly shown: unknown;
  readonly way: Way;
};
/** What a question's former one is called, where its replies are asked for and kept. */
export const FORMER = "-before";
export type Env = {
  readonly CASES: DurableObjectNamespace<Cases>;
  readonly FILES: R2Bucket;
  readonly SENDER: Fetcher;
};

// The same record is to give the same message each time, since a reply is kept by the message that it answers. What weighs the
// same is put in the order of its ids, so these are drawn by a seed while papers are brought in. The generator is "mulberry32".
let drawnBy: number | null = null;
const own = crypto.getRandomValues.bind(crypto);
Object.defineProperty(crypto, "getRandomValues", {
  value: (bytes: Uint8Array): Uint8Array => {
    if (drawnBy === null) return own(bytes);
    const all = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let n = 0; n < all.length; n++) {
      drawnBy = (drawnBy + 0x6d2b79f5) >>> 0;
      let t = Math.imul(drawnBy ^ (drawnBy >>> 15), drawnBy | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      all[n] = (t ^ (t >>> 14)) & 255;
    }
    return bytes;
  },
});

const OPS = { search, browse, readText } as const;
type OpOf = keyof typeof OPS;
const DOCUMENT = /\bINFO-\d{4}-[a-z0-9]+\b/g;

export class Cases extends DurableObject<Env> {
  #record: Awaited<ReturnType<typeof world>> | null = null;
  #asks: Awaited<ReturnType<typeof asksOver>> | null = null;

  // ---- a record ----

  /** Brings these papers in, in their order, and answers their ids. A large record comes in several goes: `from` says how many
   *  papers came before these. */
  async holds(seed: number, papers: readonly File[], from = 0): Promise<string[]> {
    try {
      drawnBy = seed;
      this.#record ??= await world(this.ctx, this.env as never);
      const w = this.#record;
      const ids: string[] = [];
      for (const [n, { title, bytes }] of papers.entries()) {
        // Anew for each, so that two draws that change places in one paper change nothing of the next.
        drawnBy = (seed + from + n + 1) >>> 0;
        ids.push(String(await w.bring("ann", bytes, { name: title })));
        await w.settle();
        // Each is a request of its own, as the platform has it.
        await new Promise((go) => setTimeout(go, 0));
      }
      return ids;
    } finally {
      drawnBy = null;
    }
  }
  /** What a look of a run answers. */
  async look(op: OpOf, args: string): Promise<string> {
    assert.ok(this.#record !== null, "no record is held here");
    await new Promise((go) => setTimeout(go, 0));
    return JSON.stringify(await this.#record.ask("run", OPS[op] as never, JSON.parse(args) as never));
  }

  // ---- the assistant ----

  /** Starts the assistant over a record that another object holds, and answers by which ids it names these papers. */
  async starts(record: string, ids: readonly string[]): Promise<readonly string[]> {
    const holder = this.env.CASES.get(this.env.CASES.idFromString(record));
    this.#asks = await asksOver(this.ctx, this.env, ids, (op, args) => holder.look(op, args));
    return this.#asks.ours;
  }
  /** Asks one question from its start to its end. A follow-up's former question is asked first, as a run of its own: only what was
   *  said in a run that the member began goes along. Its reply is the set's, and no AI gives it. */
  async answers(id: string, words: string, former: string | null = null): Promise<Went> {
    if (former === null) return (await this.#goes(id, words, [])).went;
    const { run, went } = await this.#goes(`${id}${FORMER}`, former, []);
    const before = went.stopped === null && went.way === "exchange" ? turnsOf(run, former, went.shown) : null;
    if (before === null)
      return { ...went, calls: 0, stopped: `its former question: ${went.stopped ?? "no lines were shown for it"}` };
    return (await this.#goes(id, words, before)).went;
  }
  async #goes(id: string, words: string, before: Turns): Promise<{ readonly run: string; readonly went: Went }> {
    assert.ok(this.#asks !== null, "the assistant isn't started");
    const { w, desk, begin, held, kept } = this.#asks;
    const run = await begin({
      over: { kind: "record", item: null },
      asked: { is: "ask", words, before },
    });
    const wentWith = (went: Omit<Went, "way">, way: Way = "exchange") => ({ run: String(run), went: { ...went, way } });
    let did: Parameters<typeof desk.next>[1] = null;
    let calls = 0;
    for (;;) {
      const order = await desk.next(held(run), did);
      if ("halt" in order) break;
      const { step, told, asked, tools, answer, soFar, part: _part, name: _name, ai, ...more } = order;
      // Else the trial would ask otherwise than the product.
      if (Object.keys(more).length > 0) {
        await w.done("ann", stopRun, { run });
        const stopped = `the product asks in a way that this sender doesn't know: ${Object.keys(more).join(", ")}`;
        return wentWith({ calls, stopped, end: null, shown: null });
      }
      if (typeof asked !== "string" || tools.length > 0 || answer !== null || soFar.length > 0) {
        await w.done("ann", stopRun, { run });
        return wentWith({ calls, stopped: null, end: null, shown: null }, "old");
      }
      const n = calls + 1;
      const name = `${id}-${n}`;
      const sends = new TextEncoder().encode(told + asked).length;
      const leave = await desk.leave(held(run), { id: name, step, sends });
      if ("halt" in leave) break;
      calls = n;
      const put: Put = { question: id, n, told, asked, effort: effortIn(ai.adapter.settings), room: leave.mostWritten };
      const came = await this.env.SENDER.fetch("http://sender/", { method: "POST", body: JSON.stringify(put) });
      if (!came.ok) {
        // Else it stays open, and a member may have only so many open at once. Begun again it is another run, with the same replies.
        await w.done("ann", stopRun, { run });
        return wentWith({ calls: n - 1, stopped: await came.text(), end: null, shown: null });
      }
      const said = (await came.json()) as Said;
      const callTold = call(name, { input: said.input, output: said.output });
      const ended = said.cut ? "cut_short" : "answered";
      if ("halt" in (await desk.told(held(run), step, { ...callTold, ended }))) break;
      did = { step, answer: said.text, cut: said.cut };
    }
    const { end, work } = kept(run);
    const shown = (await w.done("ann", runProgress, { run })).result;
    const stopped = end === null ? `it waits: ${JSON.stringify(work)}` : null;
    return wentWith(JSON.parse(JSON.stringify({ calls, stopped, end, shown })));
  }
}

type Turns = readonly SaidBefore[];
/** The former question and its answer as the panel of `ui/ai` gives them back with the next question: by its own code, so that the
 *  lines stand in the order shown, each with the document that it is quoted of. `null` where no line was shown. */
function turnsOf(run: string, asked: string, shown: unknown): Turns | null {
  const over = { kind: "record", item: null } as const;
  const turn = {
    ...{ shown: { run, over }, asked: { is: "ask", words: asked, before: [] } },
    ...{ isAgain: false, came: { result: shown } },
  };
  const { before } = saidBefore([turn as unknown as Turn], over as never);
  return before.some(({ quotes = [] }) => quotes.length > 0) ? before : null;
}

/** The assistant over a world of its own, whose documents stand for those of the record, each for one: it is asked about the
 *  record's own by their ids there, and answers by those here. */
async function asksOver(
  state: DurableObjectState,
  env: Env,
  theirs: readonly string[],
  look: (op: OpOf, args: string) => Promise<string>,
) {
  const d = driver(state, env as never);
  const { w, own: started } = d;
  await w.ready();
  const ours: string[] = [];
  try {
    for (const [n, one] of theirs.entries()) {
      // The assistant too puts pages that weigh the same in the order of their ids.
      drawnBy = n + 1;
      ours.push((await bring(w, `This stands for ${one}.`)).document);
    }
  } finally {
    drawnBy = null;
  }
  const mapped = (text: string, from: readonly string[], to: readonly string[]): string => {
    const all = new Map(from.map((one, n) => [one, to[n] ?? one] as const));
    return text.replace(DOCUMENT, (one) => all.get(one) ?? one);
  };
  const held = new Set(ours);
  const named = (op: unknown): string => describeOp(op as never).name;
  const wanted = new Map(Object.entries(OPS).map(([name, op]) => [named(op), name as OpOf] as const));
  const tools = toolsGiven(
    {
      ...{ isHeld: (id) => held.has(id), workOf: () => null, goneLately: () => new Set(), limitAsGone: () => null },
      ...{ behindKey: () => [], holding: () => [] },
    },
    () => new Date(w.clock.now()).toISOString() as never,
  ).filter(({ op }) => wanted.has(named(op)));
  assert.equal(tools.length, wanted.size);
  const gate = assistantGate(w.assistant);
  const door: AssistantStart["door"] = async ({ op, args, credential }) => {
    const admitted = await admitPackageCaller(started.given.ops, credential);
    const tool = tools.find((one) => named(one.op) === op);
    const judged = admitted.ok && tool !== undefined ? gate(admitted.value, describeOp(tool.op as never)) : null;
    const name = wanted.get(String(op));
    if (judged === null || !judged.ok || name === undefined)
      return { ok: false, code: "assistant_gate_refused" as never };
    return JSON.parse(mapped(await look(name, mapped(JSON.stringify(args), ours, theirs)), theirs, ours));
  };
  const others = started.given.tools.filter(({ op }) => !wanted.has(named(op)));
  Object.assign(started, {
    given: {
      ...started.given,
      tools: [...others, ...tools],
      door,
      jobs: ["answer_from_record"],
    } satisfies AssistantStart,
  });
  return { ...d, ours };
}
