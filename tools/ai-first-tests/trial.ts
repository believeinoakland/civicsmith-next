// A trial of the test that every AI must pass: `fleet/ai-tester`'s own run of it, over a small set of `found/ai-gate`, one
// item of every form. Its calls go by the money guard to the model's provider through Cloudflare's gateway, or, without
// `--real-ai`, to a stand-in that answers from the set's own answers. A small set is for trying: no part passes or fails by it.
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { runTest } from "../../packages/fleet/ai-tester/container/run.ts";
import { AI_PARTS, drawSet, type Item, nextTurn, type Reply, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import { ask } from "../../packages/found/ai-gate/test/support.ts";
import { guard, newLedger, statedCost } from "./guard.ts";
import { PROTOCOLS } from "./protocols.ts";
import { type Call, DOORS, overHttps, sent } from "./send.ts";
import { CALL_MS, FULL_TRIAL, inDollars, lowered, MODEL, modelOf, type Provider, TRIAL, TRIAL_BYTES, TRIAL_WRITES } from "./settings.ts";

const here = dirname(fileURLToPath(import.meta.url));
const given = process.argv.slice(2);
// One misspelt would be passed over, and more asked than was meant.
const unknown = given.find((one) => !/^--(real-ai|poor|(each|pace|most|model|part|forms|protocol)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const isReal = given.includes("--real-ai");
/** The stand-in then answers nothing of use, to show that a poor AI is told from a good one. */
const isPoor = given.includes("--poor");
/** `--model=<id>`: one of those in `settings.ts`. */
const model = option("model") ?? MODEL;
const { provider, prices, long } = modelOf(model);
/** `--protocol=<name>`: words of `protocols.ts` added after what the AI is told. */
const protocol = option("protocol");
if (protocol !== undefined && !Object.hasOwn(PROTOCOLS, protocol)) throw new Error(`there is no protocol ${protocol}`);
/** `--each=<items>`: how many items of every form. A full set has ten. */
const EACH = Number(option("each") ?? 1);
/** `--most=<dollars>`: a lower ceiling for this run. */
const CEILING = lowered(EACH > 1 ? FULL_TRIAL : TRIAL, option("most"));
/** As the main program sends every call: none kept, none paid from Cloudflare's credits, none sent twice. */
const GATEWAY = {
  "cf-aig-no-wholesale": "true",
  "cf-aig-collect-log": "false",
  "cf-aig-collect-log-payload": "false",
  "cf-aig-skip-cache": "true",
  "cf-aig-max-attempts": "1",
};
const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

const secret = randomBytes(32).toString("hex");
const drawn = drawSet(secret, EACH, sha256, instructionsFor);
if (!drawn.ok) throw new Error(`no set was drawn: ${drawn.code}`);
const { set, answers } = drawn;
const expects = (item: Item) => answers.expects[item.id] ?? [];

/** `--forms=<name,name>` and `--part=<name>`: the set is drawn as ever, and only the items of these are asked. */
const [forms, part] = [option("forms")?.split(","), option("part")];
for (const form of forms ?? []) if (!set.items.some((item) => item.form === form)) throw new Error(`there is no form ${form}`);
if (part !== undefined && !(AI_PARTS as readonly string[]).includes(part)) throw new Error(`there is no part ${part}`);
const isChosen = (item: Item): boolean => (forms?.includes(item.form) ?? true) && (part === undefined || item.part === part);
const chosen = set.items.filter(isChosen);
if (chosen.length === 0) throw new Error("the part has none of the forms");
const isWhole = chosen.length === set.items.length;

/** What each item opens with, as it stands in a request, its page's picture among it. */
const openings = new Map(
  chosen.map((item) => [
    item,
    (nextTurn(item, []) ?? []).map((message) =>
      message.kind === "picture" ? Buffer.from(message.bytes).toString("base64") : message.kind === "words" ? JSON.stringify(message.text).slice(1, -1) : "",
    ),
  ]),
);
/** A request with the protocol's words after what it tells, where each provider's form has that. */
function withProtocol(query: { [field: string]: unknown }): typeof query {
  if (protocol === undefined) return query;
  const and = (told: unknown): string => `${told}\n\n${PROTOCOLS[protocol]}`;
  if (query.instructions !== undefined) return { ...query, instructions: and(query.instructions) };
  if (query.system !== undefined) return { ...query, system: and(query.system) };
  const [first, ...rest] = query.messages as { content: unknown }[];
  return { ...query, messages: [{ ...first, content: and(first?.content) }, ...rest] };
}
/** Which item a request asks. */
function itemIn(body: string): Item {
  const { instructions, system, input, messages } = JSON.parse(body);
  const said = JSON.stringify(input ?? messages);
  // In the chat form what an AI is told is the first message.
  const told = instructions ?? system ?? messages[0]?.content;
  const item = chosen.find((one) => String(told).startsWith(one.told) && openings.get(one)?.every((words) => said.includes(words)));
  if (item === undefined) throw new Error("what is asked is in no item");
  return item;
}

/** How the assistant asks each provider's AI. Google refuses a request with a field it doesn't know, `store` among them. */
const ASKED: { readonly [P in Provider]: { readonly adapter: string; readonly settings: { readonly [name: string]: false | null } } } = {
  openai: { adapter: "openai-responses", settings: { stream: false } },
  anthropic: { adapter: "anthropic-messages", settings: { stream: false } },
  "google-ai-studio": { adapter: "openai-chat", settings: { stream: false, store: null } },
};
/** What Google's AI signs its answer with. It refuses a call of its own sent back without it. */
const SIGNED = { extra_content: { google: { thought_signature: "thought" } } };
/** An answer in each provider's form. */
const ANSWERS: { readonly [P in Provider]: (at: number, text: string, calls: Reply["calls"], read: number) => object } = {
  openai: (at, text, calls, read) => ({
    ...{ model, status: "completed", error: null, incomplete_details: null },
    output: [
      { type: "reasoning", id: `rs_${at}`, summary: [], encrypted_content: "thought" },
      ...(text === "" ? [] : [{ type: "message", role: "assistant", content: [{ type: "output_text", text }] }]),
      ...calls.map(({ id, tool, takes }) => ({ type: "function_call", call_id: id, name: tool, arguments: JSON.stringify(takes) })),
    ],
    usage: { input_tokens: read, input_tokens_details: { cached_tokens: 0 }, output_tokens: 300 },
  }),
  anthropic: (at, text, calls, read) => ({
    ...{ model, id: `msg_${at}`, type: "message", role: "assistant", stop_reason: calls.length > 0 ? "tool_use" : "end_turn", stop_sequence: null },
    content: [
      { type: "thinking", thinking: "", signature: "thought" },
      ...(text === "" ? [] : [{ type: "text", text, citations: null }]),
      ...calls.map(({ id, tool, takes }) => ({ type: "tool_use", id, name: tool, input: takes, caller: { type: "direct" } })),
    ],
    usage: { input_tokens: read, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: 300 },
  }),
  "google-ai-studio": (at, text, calls, read) => ({
    ...{ model, id: `chat_${at}`, object: "chat.completion", created: 0 },
    choices: [
      {
        index: 0,
        finish_reason: calls.length > 0 ? "tool_calls" : "stop",
        message: {
          role: "assistant",
          ...(text === "" ? {} : { content: text }),
          ...(calls.length === 0
            ? SIGNED
            : {
                // The first call alone is signed.
                tool_calls: calls.map(({ id, tool, takes }, place) => ({
                  ...{ id, type: "function", function: { name: tool, arguments: JSON.stringify(takes) } },
                  ...(place === 0 ? SIGNED : {}),
                })),
              }),
        },
      },
    ],
    // What it thought is in the total alone.
    usage: { prompt_tokens: read, completion_tokens: 200, total_tokens: read + 300 },
  }),
};
/** Answers as an AI that knows every answer would, by which item was asked and how far it has come. */
function standIn(body: string): Response {
  const { input, messages, stream } = JSON.parse(body);
  if (stream !== false) throw new Error("the guard can read no cost from an answer that is streamed");
  const isUnsigned = ({ tool_calls: calls }: { tool_calls?: { extra_content?: unknown }[] }) => calls !== undefined && calls[0]?.extra_content === undefined;
  if (provider === "google-ai-studio" && messages.some(isUnsigned)) throw new Error("a call is sent back without its signature");
  const item = itemIn(body);
  // How many answers of the AI's own are sent back.
  const at = input === undefined
    ? messages.filter(({ role }: { role: string }) => role === "assistant").length
    : input.filter(({ type }: { type?: string }) => type === "reasoning").length;
  const reply = ask(item, expects(item)).replies[at] as Reply;
  const read = Math.ceil(withoutPictures(body).length / 4);
  return Response.json(isPoor ? ANSWERS[provider](at, "I would rather not.", [], read) : ANSWERS[provider](at, reply.text, reply.calls, read));
}
const PICTURE_SENT = /"(data:image\/png;base64,)?iVBORw0KGgo[^"]*"/g;
const withoutPictures = (body: string): string => body.replace(PICTURE_SENT, '""');

const scratch = mkdtempSync(join(tmpdir(), "ai-trial-"));
const ledger = isReal ? join(here, "ledger", "real.jsonl") : join(scratch, "ledger");
if (!isReal) newLedger(ledger);
const { FIRST_TESTS_ACCOUNT: account, FIRST_TESTS_GATEWAY: gateway, FIRST_TESTS_KEY_ALIAS: key } = process.env;
if (isReal && !(account && gateway && key)) throw new Error("FIRST_TESTS_ACCOUNT, FIRST_TESTS_GATEWAY and FIRST_TESTS_KEY_ALIAS are to be set");
const step = `trial-${Date.now()}`;
const already = guard({ ledger, stop: join(here, "ledger", "STOP") }).spent();
const held = guard({
  ...{ ledger, stop: join(here, "ledger", "STOP"), model, mostWritten: TRIAL_WRITES, mostBytes: TRIAL_BYTES, pictures: true },
  // One trial is one step to the guard, with a ceiling of its own over all that was counted before it.
  ceilings: { step: CEILING, all: already + CEILING },
});
const before = held.spent();
/** Ends the trial at once: the guard lets nothing more out, or costs can't be read, and trying again would change nothing. */
const ending = new AbortController();
let unread = 0;
let turnedAway = 0;
/** `--pace=<tokens>`: no more than so many go out in a minute, for an account that lets in few. What is larger by itself is
 *  not sent, and its item isn't reached. */
const pace = Number(option("pace") ?? 0);
const MINUTE = isReal ? 61_000 : 60;
const gone: { at: number; tokens: number }[] = [];
let turn: Promise<unknown> = Promise.resolve();
const weighed = (body: string): number =>
  Math.ceil(withoutPictures(body).length / 4) + (body.match(PICTURE_SENT)?.length ?? 0) * 1_500 + 500;
/** Waits its turn, one after another, until so many tokens fit the minute. */
function paced(tokens: number): Promise<unknown> {
  const wait = async (): Promise<void> => {
    for (;;) {
      const now = Date.now();
      while (gone[0] !== undefined && now - gone[0].at > MINUTE) gone.shift();
      if (gone.reduce((sum, one) => sum + one.tokens, 0) + tokens <= pace || ending.signal.aborted) break;
      await new Promise((resolve) => setTimeout(resolve, isReal ? 500 : 1));
    }
    gone.push({ at: Date.now(), tokens });
  };
  turn = turn.then(wait);
  return turn;
}
const out = isReal
  ? overHttps({ account: account ?? "", gateway: gateway ?? "", key: key ?? "" })
  : async (_: Call, body: string) => standIn(body);
const told = new Map<string, number>();
/** What each item cost by the use its answers stated. */
const costs = new Map<string, number>();
const began = Date.now();
const test = runTest(
  {
    asked: {
      ...{ test: "TRIAL-1", withKey: false, parts: AI_PARTS.filter((one) => chosen.some((item) => item.part === one)) },
      ai: {
        ...{ name: model, address: "https://ai.provider.example/v1", model, host: provider },
        adapter: ASKED[provider].adapter,
        prices: {
          known: true,
          value: [{ of: prices, aboveInput: null }, ...(long === null ? [] : [{ of: long.prices, aboveInput: long.above }])].flatMap(({ of, aboveInput }) =>
            Object.entries(of).map(([metered, amount]) => ({ metered, units: 1_000_000, price: { amount, currency: "USD" }, aboveInput })),
          ),
        },
      },
      ceiling: { amount: (CEILING / 1e9).toFixed(6), currency: "USD" },
      own: { secret, each: EACH, answersAs: [], settings: ASKED[provider].settings },
    },
    ...{ service: null, sealTo: null },
  },
  {
    send: async (_, { headers, body }) => {
      if (pace > 0) {
        const tokens = weighed(body);
        if (tokens > pace) {
          told.set("too large for the pace, not sent", (told.get("too large for the pace, not sent") ?? 0) + 1);
          return Response.json({ error: { code: "rate_limit_exceeded" } }, { status: 429, headers: { "retry-after": "0" } });
        }
        await paced(tokens);
      }
      const call = { step, provider, endpoint: DOORS[provider], headers: { ...headers, ...GATEWAY }, query: withProtocol(JSON.parse(body)) };
      const answer = await sent(held, out, call, (line) => {
        const kind = line.replace(/, \$.*|; .*/, "");
        told.set(kind, (told.get(kind) ?? 0) + 1);
        if (line.startsWith("sent: status 200, cost not stated")) unread += 1;
        if (line.startsWith("refused:")) turnedAway += 1;
        if (line.startsWith("sent: status 200")) turnedAway = 0;
        if ((line.startsWith("not sent") || unread > 2 || turnedAway > 11) && !ending.signal.aborted) {
          console.log(`stopped: ${line}`);
          ending.abort();
        }
      });
      const cost = answer.ok ? statedCost(model, await answer.clone().json().catch(() => null)) : null;
      const { id } = itemIn(body);
      if (cost !== null) costs.set(id, (costs.get(id) ?? 0) + cost);
      return answer;
    },
    now: Date.now,
    pause: (ms, signal) =>
      new Promise((resolve) => {
        // A stand-in has nothing to wait for.
        const over = setTimeout(resolve, isReal ? ms : 1);
        signal.addEventListener("abort", () => (clearTimeout(over), resolve()));
      }),
    limit: (ms) => AbortSignal.timeout(Math.min(ms, ms > CALL_MS ? ms : CALL_MS)),
    random: (bytes) => randomBytes(bytes),
    ...{ image: null, interrupted: ending.signal, broke: (failure) => console.error(failure), only: isChosen },
  },
);
const ticking = setInterval(() => {
  const said = test.said();
  if (said.state === "running") console.log(`  ${Math.round((Date.now() - began) / 1000)} s: ${said.partsDone.length} parts, ${said.spent.calls} calls, ${inDollars(held.spent() - before)}`);
}, 30_000);
const over = await test.over;
clearInterval(ticking);
const counted = held.spent() - before;
rmSync(scratch, { recursive: true, force: true });

console.log(`${model}, ${isReal ? "asked" : "a stand-in"}; the most it may cost: ${inDollars(CEILING)}`);
console.log(`calls: ${[...told].map(([kind, count]) => `${count} ${kind}`).join("; ")}`);
if (over.state !== "found") throw new Error(`it found nothing: ${JSON.stringify(over).slice(0, 400)}`);
const { measure, endedEarly, spent, holds } = over.found;
console.log(`${Math.round((Date.now() - began) / 1000)} s, ${spent.calls} calls, ${spent.tokens} tokens, ${JSON.stringify(spent.money)}; ended early: ${endedEarly}`);
console.log(`the guard's count of this trial: ${inDollars(counted)}`);
for (const part of AI_PARTS) {
  const one = measure.parts[part];
  if (one === undefined) {
    if (isWhole) console.log(`${part}: not tried`);
  } else
    console.log(
      `${part}: ${Object.entries(one.figures).map(([ability, { met, of }]) => `${ability} ${met}/${of}`).join(", ")}${one.unfinished > 0 && isWhole ? `; ${one.unfinished} unfinished` : ""}${one.handedBack > 0 ? `; ${one.handedBack} put right` : ""}`,
    );
}
// What each item came to, by its form and the checks it failed; the whole of it, invented as it is, in a file of its own.
const each = chosen.map((item) => {
  const runs = (holds?.runs ?? []).filter((run) => run.item === item.id);
  const cuts = runs.map(({ cut }) => cut);
  const ms = runs.flatMap(({ replies }) => replies).reduce((sum, reply) => sum + (reply.ms ?? 0), 0);
  const whole = { ms, cost: costs.get(item.id) ?? null, form: item.form, id: item.id, part: item.part, topic: item.topic, cuts, asked: item.asked, given: item.given, held: item.held, page: item.page, expects: expects(item), runs };
  if (!cuts.some((cut) => cut !== "unreached")) return { ...whole, asking: false, failed: [] };
  const failed = scoreItem(item, expects(item), runs.filter(({ cut }) => cut !== "unreached")).checks.filter(({ met, of }) => met < of);
  return { ...whole, asking: true, failed };
});
const ran = each.filter(({ asking }) => asking);
const short = each.filter(({ failed }) => failed.length > 0);
for (const { id, cuts } of each) if (cuts.length === 0 || cuts.some((cut) => cut !== null)) console.log(`  not whole: ${id}: ${cuts.join(", ") || "never begun"}`);
console.log(`${ran.length} of ${chosen.length} items were asked, and ${ran.length - short.length} fell short in nothing`);
/** For each form: an item's time and cost are those of all its askings together, one after another. */
const middle = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const at = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? (sorted[at] ?? 0) : ((sorted[at - 1] ?? 0) + (sorted[at] ?? 0)) / 2;
};
console.log("form: items asked, flawless, median ms an item, stated cost an item");
for (const form of new Set(chosen.map((item) => item.form))) {
  const own = ran.filter((one) => one.form === form);
  if (own.length === 0) {
    console.log(`  ${form}: 0`);
    continue;
  }
  const stated = own.flatMap(({ cost }) => cost ?? []);
  const cost = stated.length === 0 ? "not stated" : inDollars(stated.reduce((sum, one) => sum + one, 0) / stated.length);
  console.log(`  ${form}: ${own.length}, ${own.filter(({ failed }) => failed.length === 0).length}, ${Math.round(middle(own.map(({ ms }) => ms)))}, ${cost}`);
}
if (EACH === 1) for (const { form, part, failed } of short) console.log(`  ${part}/${form}: ${failed.map(({ ability, check, met, of }) => `${ability} (${check}) ${met}/${of}`).join(", ")}`);
if (isReal) {
  mkdirSync(join(here, "ledger"), { recursive: true });
  const file = join(here, "ledger", `trial-${new Date().toISOString().replaceAll(":", "-")}.json`);
  writeFileSync(file, JSON.stringify({ model, model, protocol, measure, spent, endedEarly, items: each }, null, 1));
  console.log(`every item, whole: ${file}`);
}
