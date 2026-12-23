// A stretch set over an object's own storage, with a clock that is moved by hand, a desk that plays a run through, and
// a provider behind the platform's gateway that answers what a case has it answer.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import {
  ADAPTERS,
  type AiAsked,
  answerDesk,
  type CallTold,
  type CallToldNow,
  type Desk,
  type Halt,
  type Held,
  type Leave,
  type StepOrder,
} from "../../contract.ts";
import { deskOver } from "../../src/desk.ts";
import type { Storage } from "../../src/worker/kept.ts";
import { type AiBinding, type SendDeps, sender } from "../../src/worker/send.ts";
import { Stretch } from "../../src/worker/stretch.ts";

export const HELD: Held = { run: "RUN-1", segment: "SEG-1", bearer: "planted-bearer" };
export const HALT: Halt = { halt: true };
export const PLACE = "planted-place";
export const AI: AiAsked = {
  model: "model-1",
  adapter: { name: "openai-responses", settings: { stream: false } },
  address: null,
  door: "openai" as NonNullable<AiAsked["door"]>,
  endUser: "opaque-1",
};
export const SCHEMA: JsonValue = {
  type: "object",
  properties: { text: { type: "string" } },
  required: ["text"],
  additionalProperties: false,
};
export const order = (more: Partial<StepOrder> = {}): StepOrder => ({
  step: "STEP-1",
  part: "ask",
  name: "look",
  ai: AI,
  told: "TOLD",
  asked: "ASKED",
  soFar: [{ found: "EARLIER" }],
  tools: [{ name: "find", purpose: "Finds.", takes: { type: "object" }, whole: false }],
  answer: SCHEMA,
  ...more,
});
export const LEAVE: Leave = {
  presents: { by: "gateway", place: PLACE },
  connecting: 7,
  opening: null,
  mostWritten: 500,
  mostSearches: 0,
};

/** What the provider answers. */
export const says = (text: string, more: object = {}): object => ({
  status: "completed",
  model: "model-1",
  output: [{ type: "message", content: [{ type: "output_text", text }] }],
  usage: { input_tokens: 10, output_tokens: 5 },
  ...more,
});
export const calls = (...words: readonly string[]): object => ({
  ...says(""),
  // The provider gives every call one id, as some do.
  output: words.map((one) => ({
    type: "function_call",
    call_id: "same",
    name: "find",
    arguments: `{"words":"${one}"}`,
  })),
});
export const DONE = '{"text":"done"}';

export type Heard = {
  readonly provider: string;
  readonly endpoint: string;
  readonly headers: Record<string, string>;
  readonly body: { readonly [field: string]: JsonValue };
};
export type Answers = (heard: Heard, n: number) => Response | object | Promise<Response | object>;

/** The platform's AI binding, whose gateway answers as `answers` says. */
export function gateway(answers: Answers) {
  const heard: Heard[] = [];
  const logs: { of: (log: string) => "written" | "not_written" | "fails" } = { of: () => "not_written" };
  const ai: AiBinding = {
    run: async () => new Response(null, { status: 500 }),
    gateway: () => ({
      run: async ({ provider, endpoint, headers, query }, { extraHeaders }) => {
        const one = { provider, endpoint, headers: { ...headers, ...extraHeaders }, body: query as Heard["body"] };
        heard.push(one);
        const answer = await answers(one, heard.length - 1);
        return answer instanceof Response
          ? answer
          : Response.json(answer, { headers: { "cf-aig-log-id": `log-${heard.length}` } });
      },
      getLog: async (log) => {
        const came = logs.of(log);
        if (came === "written") return { id: log };
        const failure = new Error("not found");
        failure.name = came === "not_written" ? "AiGatewayLogNotFound" : "AiGatewayInternalError";
        throw failure;
      },
    }),
  };
  return { ai, heard, logs };
}

export type Asked =
  | { readonly ask: "next"; readonly did: Parameters<Desk["next"]>[1] }
  | { readonly ask: "leave"; readonly id: string; readonly sends: number }
  | { readonly ask: "told"; readonly call: CallToldNow }
  | { readonly ask: "use"; readonly id: string; readonly takes: JsonValue }
  | { readonly ask: "toldLater"; readonly call: CallTold };

/** A desk that orders the steps given, one after another, and then halts; and remembers all it was asked. */
export function desk(orders: readonly StepOrder[], more: Partial<Desk> = {}) {
  const asked: Asked[] = [];
  const as: Desk = {
    next: async (held, did) => {
      asked.push({ ask: "next", did });
      if (more.next !== undefined) return more.next(held, did);
      const at = did === null ? 0 : orders.findIndex(({ step }) => step === did.step) + 1;
      return orders[at] ?? HALT;
    },
    leave: async (held, call) => {
      asked.push({ ask: "leave", id: call.id, sends: call.sends });
      return (await more.leave?.(held, call)) ?? LEAVE;
    },
    told: async (held, step, call) => {
      asked.push({ ask: "told", call });
      return (await more.told?.(held, step, call)) ?? { go: true };
    },
    use: async (held, step, call) => {
      asked.push({ ask: "use", id: call.id, takes: call.takes });
      return (await more.use?.(held, step, call)) ?? { said: `FOUND ${JSON.stringify(call.takes)}` };
    },
    toldLater: async (call) => {
      asked.push({ ask: "toldLater", call });
      return (await more.toldLater?.(call)) ?? { known: true };
    },
  };
  return { as, asked };
}
export const only = <A extends Asked["ask"]>(asked: readonly Asked[], ask: A) =>
  asked.filter((one): one is Extract<Asked, { readonly ask: A }> => one.ask === ask);

const START = Date.parse("2026-12-23T10:00:00.000Z");

export type Given = {
  readonly desk: Desk;
  readonly ai: AiBinding | null;
  readonly send?: Partial<SendDeps>;
};

/** The stretch over the object's storage. `anew` is this program woken again after the platform stopped it. */
export function world(state: DurableObjectState, given: Given) {
  const clock = { ms: START };
  const alarm: { at: number | null } = { at: null };
  const written: string[] = [];
  const left: Promise<unknown>[] = [];
  let drawn = 0;
  const { storage: own } = state;
  const storage: Storage = {
    get: own.get.bind(own),
    list: own.list.bind(own),
    delete: own.delete.bind(own),
    put: ((...one: [never, never]) => {
      written.push(JSON.stringify(one));
      return own.put(...one);
    }) as Storage["put"],
    setAlarm: async (at) => {
      alarm.at = Number(at);
    },
    deleteAlarm: async () => {
      alarm.at = null;
    },
  };
  const sending = sender({
    fetch: async () => new Response(null, { status: 500 }),
    ai: given.ai,
    gateway: "team",
    keyholder: { call: async () => ({ ok: false, code: "keyholder-absent" }) },
    programs: { ask: async () => ({ ok: false, code: "worker-absent" }) },
    accounts: new Map(),
    now: () => clock.ms,
    limit: () => new AbortController().signal,
    claim: async () => true,
    release: async () => undefined,
    ...given.send,
  });
  const over = (as: Desk): Stretch =>
    new Stretch({
      storage,
      // By the door's two sides, as the platform joins them.
      desk: deskOver({ fetch: (url, init) => answerDesk(as, new Request(url, init)) }),
      sender: sending,
      adapters: ADAPTERS,
      now: () => clock.ms,
      draw: () => `drawn-${++drawn}`,
      later: (work) => void left.push(work),
    });
  let stretch = over(given.desk);
  return {
    clock,
    alarm,
    storage,
    sending,
    written,
    /** What went on after nobody waited for it. */
    settled: () => Promise.all(left),
    takeUp: (held: Held = HELD) => stretch.takeUp(held),
    drop: () => stretch.drop(),
    get stretch() {
      return stretch;
    },
    anew: (as: Desk = given.desk) => {
      stretch = over(as);
    },
    wake: () => stretch.wake(),
    /** Wakes the object each time its alarm comes, for as long as one does within so many minutes. */
    async run(minutes = 60) {
      const until = clock.ms + minutes * 60_000;
      for (let times = 0; alarm.at !== null && alarm.at <= until; times++) {
        if (times > 500) throw new Error("the stretch does not come to rest");
        clock.ms = Math.max(clock.ms, alarm.at);
        alarm.at = null;
        await stretch.wake();
      }
    },
    keys: async () => [...(await own.list()).keys()].sort(),
  };
}
export type World = ReturnType<typeof world>;
