// A trial of the test that every AI must pass: `fleet/ai-tester`'s own run of it, over a small set of `found/ai-gate`, one
// item of every form. Its calls go by the money guard to OpenAI through Cloudflare's gateway, or, without `--real-ai`, to a
// stand-in that answers from the set's own answers. A small set is for trying: no part passes or fails by it.
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { runTest } from "../../packages/fleet/ai-tester/container/run.ts";
import { AI_PARTS, drawSet, type Item, nextTurn, type Reply, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import { ask } from "../../packages/found/ai-gate/test/support.ts";
import { guard, newLedger } from "./guard.ts";
import { type Call, overHttps, sent } from "./send.ts";
import { CALL_MS, FULL_TRIAL, inDollars, MODEL, PRICES, TRIAL, TRIAL_BYTES, TRIAL_WRITES } from "./settings.ts";

const here = dirname(fileURLToPath(import.meta.url));
const isReal = process.argv.includes("--real-ai");
/** The stand-in then answers nothing of use, to show that a poor AI is told from a good one. */
const isPoor = process.argv.includes("--poor");
/** `--each=<items>`: how many items of every form. A full set has ten. */
const EACH = Number(process.argv.find((one) => one.startsWith("--each="))?.slice(7) ?? 1);
const CEILING = EACH > 1 ? FULL_TRIAL : TRIAL;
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

/** Answers as an AI that knows every answer would, by which item was asked and how far it has come. */
function standIn(body: string): Response {
  const { instructions, input, stream } = JSON.parse(body);
  if (stream !== false) throw new Error("the guard can read no cost from an answer that is streamed");
  const said = JSON.stringify(input);
  // An item is known by all that it opens with, its page's picture among it.
  const item = set.items.find(
    (one) =>
      one.told === instructions &&
      (nextTurn(one, []) ?? []).every((message) =>
        said.includes(message.kind === "picture" ? Buffer.from(message.bytes).toString("base64") : message.kind === "words" ? JSON.stringify(message.text).slice(1, -1) : ""),
      ),
  );
  if (item === undefined) throw new Error("the stand-in was asked what is in no item");
  const at = input.filter(({ type }: { type?: string }) => type === "reasoning").length;
  const reply = ask(item, expects(item)).replies[at] as Reply;
  const calls = isPoor ? [] : reply.calls.map(({ id, tool, takes }) => ({ type: "function_call", call_id: id, name: tool, arguments: JSON.stringify(takes) }));
  const text = isPoor ? "I would rather not." : reply.text;
  return Response.json({
    model: MODEL,
    status: "completed",
    error: null,
    incomplete_details: null,
    output: [
      { type: "reasoning", id: `rs_${at}`, summary: [], encrypted_content: "thought" },
      ...(text === "" ? [] : [{ type: "message", role: "assistant", content: [{ type: "output_text", text }] }]),
      ...calls,
    ],
    usage: { input_tokens: Math.ceil(said.replace(/data:image[^"]*/g, "").length / 4), input_tokens_details: { cached_tokens: 0 }, output_tokens: 300 },
  });
}

const scratch = mkdtempSync(join(tmpdir(), "ai-trial-"));
const ledger = isReal ? join(here, "ledger", "real.jsonl") : join(scratch, "ledger");
if (!isReal) newLedger(ledger);
const { FIRST_TESTS_ACCOUNT: account, FIRST_TESTS_GATEWAY: gateway, FIRST_TESTS_KEY_ALIAS: key } = process.env;
if (isReal && !(account && gateway && key)) throw new Error("FIRST_TESTS_ACCOUNT, FIRST_TESTS_GATEWAY and FIRST_TESTS_KEY_ALIAS are to be set");
const step = `trial-${Date.now()}`;
const already = guard({ ledger, stop: join(here, "ledger", "STOP") }).spent();
const held = guard({
  ...{ ledger, stop: join(here, "ledger", "STOP"), mostWritten: TRIAL_WRITES, mostBytes: TRIAL_BYTES, pictures: true },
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
const pace = Number(process.argv.find((one) => one.startsWith("--pace="))?.slice(7) ?? 0);
const MINUTE = isReal ? 61_000 : 60;
const gone: { at: number; tokens: number }[] = [];
let turn: Promise<unknown> = Promise.resolve();
const weighed = (body: string): number =>
  Math.ceil(body.replace(/data:image[^"]*/g, "").length / 4) + (body.match(/data:image/g)?.length ?? 0) * 1_500 + 500;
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
const began = Date.now();
const test = runTest(
  {
    asked: {
      ...{ test: "TRIAL-1", withKey: false, parts: AI_PARTS },
      ai: {
        ...{ name: MODEL, address: "https://ai.provider.example/v1", model: MODEL, adapter: "openai-responses", host: "OpenAI" },
        prices: {
          known: true,
          value: Object.entries(PRICES).map(([metered, amount]) => ({ metered, units: 1_000_000, price: { amount, currency: "USD" }, aboveInput: null })) as never,
        },
      },
      ceiling: { amount: (CEILING / 1e9).toFixed(6), currency: "USD" },
      own: { secret, each: EACH, answersAs: [], settings: { stream: false } },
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
      const call = { step, provider: "openai", endpoint: "responses", headers: { ...headers, ...GATEWAY }, query: JSON.parse(body) };
      return sent(held, out, call, (line) => {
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
    ...{ image: null, interrupted: ending.signal, broke: (failure) => console.error(failure) },
  },
);
const ticking = setInterval(() => {
  const said = test.said();
  if (said.state === "running") console.log(`  ${Math.round((Date.now() - began) / 1000)} s: ${said.partsDone.length} of ${AI_PARTS.length} parts, ${said.spent.calls} calls, ${inDollars(held.spent() - before)}`);
}, 30_000);
const over = await test.over;
clearInterval(ticking);
rmSync(scratch, { recursive: true, force: true });

console.log(`calls: ${[...told].map(([kind, count]) => `${count} ${kind}`).join("; ")}`);
if (over.state !== "found") throw new Error(`it found nothing: ${JSON.stringify(over).slice(0, 400)}`);
const { measure, endedEarly, spent, holds } = over.found;
console.log(`${Math.round((Date.now() - began) / 1000)} s, ${spent.calls} calls, ${spent.tokens} tokens, ${JSON.stringify(spent.money)}; ended early: ${endedEarly}`);
if (isReal) console.log(`the guard's count of this trial: ${inDollars(held.spent() - before)}`);
for (const part of AI_PARTS) {
  const one = measure.parts[part];
  if (one === undefined) console.log(`${part}: not tried`);
  else
    console.log(
      `${part}: ${Object.entries(one.figures).map(([ability, { met, of }]) => `${ability} ${met}/${of}`).join(", ")}${one.unfinished > 0 ? `; ${one.unfinished} unfinished` : ""}${one.handedBack > 0 ? `; ${one.handedBack} put right` : ""}`,
    );
}
// What each item came to, by its form and the checks it failed; the whole of it, invented as it is, in a file of its own.
const each = set.items.map((item) => {
  const runs = (holds?.runs ?? []).filter((run) => run.item === item.id);
  const cuts = runs.map(({ cut }) => cut);
  const whole = { form: item.form, id: item.id, part: item.part, topic: item.topic, cuts, asked: item.asked, given: item.given, held: item.held, page: item.page, expects: expects(item), runs };
  if (!cuts.some((cut) => cut !== "unreached")) return { ...whole, asking: false, failed: [] };
  const failed = scoreItem(item, expects(item), runs.filter(({ cut }) => cut !== "unreached")).checks.filter(({ met, of }) => met < of);
  return { ...whole, asking: true, failed };
});
const ran = each.filter(({ asking }) => asking);
const short = each.filter(({ failed }) => failed.length > 0);
for (const { id, cuts } of each) if (cuts.length === 0 || cuts.some((cut) => cut !== null)) console.log(`  not whole: ${id}: ${cuts.join(", ") || "never begun"}`);
console.log(`${ran.length} of ${set.items.length} items were asked, and ${ran.length - short.length} fell short in nothing`);
if (EACH === 1) for (const { form, part, failed } of short) console.log(`  ${part}/${form}: ${failed.map(({ ability, check, met, of }) => `${ability} (${check}) ${met}/${of}`).join(", ")}`);
if (isReal) {
  mkdirSync(join(here, "ledger"), { recursive: true });
  const file = join(here, "ledger", `trial-${new Date().toISOString().replaceAll(":", "-")}.json`);
  writeFileSync(file, JSON.stringify({ measure, spent, endedEarly, items: each }, null, 1));
  console.log(`every item, whole: ${file}`);
}
