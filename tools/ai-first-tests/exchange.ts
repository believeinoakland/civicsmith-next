// The trial of the exchange with an AI (item 1312): six tests asked by `found/ai-exchange`, through the same guard, adapters,
// settings and prices as `trial.ts`, and scored by the tests' own keys and scoring, unchanged: the first try by itself, what
// stood after each later one, and the end. Without `--real-ai` nothing leaves this machine, and a stand-in answers.
//
//   node --no-warnings tools/ai-first-tests/exchange.ts --material=<file>,<file> --out=<folder outside the repository>
//        [--model=<id>] [--way=exchange|plain] [--forms=<a,b>] [--items=<0,4>] [--rules=<set>] [--steps=<a,b>|none] [--stand-in=good|mends|never|gives_up|odd|differs|slips] [--draw=<name>] [--most=<dollars>] [--print] [--real-ai] [--store=<path of canon.mjs>]
//
// `--material`: the materials of the tests on papers, each a file as `canon ai-tests material <digest> --out <file>` gives it.
//   `hard_sides` may have several, of ten questions each, which are then numbered through.
// `--draw=<name>`: the draw of the tests on invented matters, `exchange-1` where none is named.
// `--most=<dollars>`: this run's share of the limit (`ALL`), which it can only lower. Runs side by side keep one ledger, so
//   that the limit holds for all of them together, and each is let spend its share.
// `--steps=<a,b>`: what is asked beside the first message and the faults that go back (`STEPS`): `open_again` and
//   `both_again` where it isn't given, `result` and `twice`.
// `--rules=<set>` tells the AI the rules of a set of `rule-sets.ts` in place of the approved ones, in this run alone.
// `--way=plain` asks the same items in the old way, by `trial.ts` itself, one test after another, within the same ceiling.
import { AsyncLocalStorage } from "node:async_hooks";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { adapterOf } from "../../packages/fleet/ai-tester/src/adapters.ts";
import { type Conversation, Caller } from "../../packages/fleet/ai-tester/container/caller.ts";
import { Purse } from "../../packages/fleet/ai-tester/container/money.ts";
import { begin, beginTwice, CODES_VERSION, type Limits, type Message, next, outcomeOf, outcomeOfTwice, stagesOf, type State, take, takeTwice, type Twice, type TwiceKind, type TwiceOutcome, type Values, valuesAfter } from "../../packages/found/ai-exchange/contract.ts";
import { drawSet, type Expect, GATE_VERSION, type Item, nextTurn, type Reply, type Run } from "../../packages/found/ai-gate/contract.ts";
import { jsonOf } from "../../packages/found/ai-exchange/src/read.ts";
import { walk } from "../../packages/found/ai-gate/src/walk.ts";
import { accountOf, editionsOf, normOf, recipeOf, sideOf, sidesOf, type Steps, STEPS, type Trialled, USUAL } from "./exchange-kinds.ts";
import { APPROVED, recordOf, ruleSet, toldBy, workOf } from "./rule-sets.ts";
import { ANSWERERS, type Asked, isAnswerer } from "./exchange-stand-ins.ts";
import { fellShort } from "./from-store.ts";
import { guard, newLedger, statedCost } from "./guard.ts";
import { papersIn } from "./papers.ts";
import { type Call, DOORS, overHttps, sent } from "./send.ts";
import { inDollars, lowered, MODEL as LUNA, modelOf, TRIAL_BYTES, TRIAL_WRITES } from "./settings.ts";
import { keptAt, storeAt } from "./store.ts";

const PROTOCOL = "exchange-5";
/** The most that one run of one test in the old way may count for. */
const PLAIN_MOST = 0.25;
const LIMITS: Limits = { tries: 6, idle: 3 };
const EACH = 10;
const EXCHANGES_AT_ONCE = 4;
const ON_PAPERS = ["real_norm", "hard_editions", "table_recipe", "hard_sides"];
const LOOKED_INTO = ["investigate_no_account", "investigate_account"];
const FORMS = [...ON_PAPERS, ...LOOKED_INTO];
/** The materials that `hard_sides` may be asked from: that of its version 4, whose seventh question is mended (item 1315),
 *  and the fresh sets a and b on invented matters. */
const SIDES_FROM = [
  "966db8c3fe94b9d9d96f6f0e95522c1ce44290a535e31654b115aea18d42a3ca",
  "5af5bd8b06025742e200abedf8b5aae3101f2e01f07a9c4458eaecdf2b8fb765",
  "d4ad39d60e5bc7ba2b999a3f780201649d8a434131e9ea486e29ef493e24b09f",
  "b8161a9e35705b860ec09c940c426d8b9e5a31b8958c88bdbd131ec154621f53",
  "aec322a6064e54b7d9cfd1c7ae555c7ea3e70628f3ea0d8747f6018788ac99fd",
  "5edd71e84950e08601936770737ab32a07945f4fb2ae2ac98c1a728518d4474a",
  "eea3b6a045e5980b8add4d9443e675f634b625c74975703dfd4a49d8e8ec7194",
];

const here = dirname(fileURLToPath(import.meta.url));
const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(real-ai|print|claude-code|(model|material|out|way|forms|items|stand-in|store|rules|draw|most|steps)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const isReal = given.includes("--real-ai");
/** Asks through Claude Code, by the subscription that whoever runs this is signed in with, as members' own would be. It costs
 *  no money by the call, so the ledger isn't touched. Only for work without tools: each message is one fresh asking. */
const isClaudeCode = given.includes("--claude-code");
if (isClaudeCode && isReal) throw new Error("one way of asking, and not both");
/** The most that all runs of this trial may cost together, the old way's among them. For an AI it is nothing until Bob gives
 *  leave for a run: that of item 1312 is used up. */
const ALL = isReal ? 0 : 3e9;
/** The part of it that this run may spend. */
const SHARE = lowered(ALL, option("most"));
const DRAW = option("draw") ?? "exchange-1";
/** The rules that this run tells. */
const rules = ruleSet(option("rules") ?? APPROVED.name);
const [out, way = "exchange"] = [option("out"), option("way")];
if (out === undefined) throw new Error("--out is to be given");
if (way !== "exchange" && way !== "plain") throw new Error(`there is no way ${way}`);
mkdirSync(out, { recursive: true, mode: 0o700 });
if (!relative(realpathSync(join(here, "../..")), realpathSync(out)).startsWith("..")) throw new Error("what is asked and answered is never written into the repository");
const forms = option("forms")?.split(",") ?? FORMS;
for (const form of forms) if (!FORMS.includes(form)) throw new Error(`${form} is no test of this trial`);
const only = option("items")?.split(",");
const named = option("steps") === "none" ? [] : (option("steps")?.split(",") ?? USUAL);
for (const one of named) if (!STEPS.includes(one as Steps[number])) throw new Error(`there is no step ${one}`);
const steps = named as Steps;
const standIn = option("stand-in") ?? "good";
if (!isAnswerer(standIn)) throw new Error(`there is no stand-in ${standIn}`);
if (isReal && option("stand-in") !== undefined) throw new Error("a stand-in or an AI, and not both");
/** The model asked: one of `settings.ts`, Luna where none is named. The way of asking is the same for each. */
const MODEL = option("model") ?? LUNA;
if (way === "plain" && MODEL !== LUNA) throw new Error("the old way asks other models by `trial.ts` itself");
const [canon, { provider, prices, long }] = [option("store"), modelOf(MODEL)];
if (canon !== undefined && isReal !== !process.env.CANON_DB) throw new Error("money really spent is held in the store of all sessions, and a stand-in's only in one on this machine (CANON_DB)");
if (isReal && canon === undefined) throw new Error("a real run holds its money in the store of all sessions: --store=<path of canon.mjs>");
// Before any money is held.
const { FIRST_TESTS_ACCOUNT: account, FIRST_TESTS_GATEWAY: gateway, FIRST_TESTS_KEY_ALIAS: key } = process.env;
if (isReal && !(account && gateway && key)) throw new Error("FIRST_TESTS_ACCOUNT, FIRST_TESTS_GATEWAY and FIRST_TESTS_KEY_ALIAS are to be set");

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
const drawn = drawSet(sha256(DRAW), EACH, sha256, instructionsFor);
if (!drawn.ok) throw new Error(`no set was drawn: ${drawn.code}`);
const materials = [...new Set(option("material")?.split(",") ?? [])].map((path) => {
  const text = readFileSync(path, "utf8");
  return { digest: sha256(text), files: Object.entries(JSON.parse(text) as { readonly [name: string]: string }) };
});
/** What each test is built from: materials of the store, by their digests, or the set that was drawn, by its name. */
const builtFrom = new Map(
  forms.map((form) => {
    if (!ON_PAPERS.includes(form)) return [form, { sets: [], drawn: drawn.set.name }] as const;
    const sets = materials.map(({ digest, files }) => ({ material: digest, files: files.filter(([name]) => name.startsWith(`${form}/`)) })).filter(({ files, material }) => files.length > 0 && (form !== "hard_sides" || SIDES_FROM.includes(material)));
    if (sets.length === 0) throw new Error(form === "hard_sides" ? `hard_sides is asked from the materials ${SIDES_FROM.join(", ")} alone, and --material gives none of them` : `--material gives nothing of ${form}`);
    if (new Set(sets.map(({ material }) => material)).size < sets.length || (sets.length > 1 && (form !== "hard_sides" || way === "plain"))) throw new Error(`--material gives ${form} twice`);
    return [form, { sets, drawn: null }] as const;
  }),
);
for (const [form, { sets, drawn: name }] of builtFrom) console.log(`${form}: built from ${name === null ? sets.map(({ material }, n) => `the material ${material} (questions ${n * EACH} to ${(n + 1) * EACH - 1})`).join(" and ") : `the drawn set ${name} (${DRAW})`}`);

// ---- Money: one ledger with `trial.ts`, and one ceiling over all that this trial ever counted in it.
const scratch = mkdtempSync(join(tmpdir(), "ai-exchange-"));
/** The folder of a test's material: the first, or another beside it. */
const folderOf = (form: string, n = 0): string => join(scratch, "material", String(n), form);
for (const { sets } of builtFrom.values())
  for (const [name, text, n] of sets.flatMap(({ files }, n) => files.map(([name, text]) => [name, text, n] as const))) {
    const folder = join(scratch, "material", String(n));
    const path = join(folder, name);
    if (relative(folder, path).startsWith("..")) throw new Error("a material names a file outside its folder");
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    writeFileSync(path, text, { mode: 0o600 });
  }
const [ledger, stop, begun] = [isReal ? join(here, "ledger", "real.jsonl") : join(scratch, "ledger"), join(here, "ledger", "STOP"), join(here, "ledger", `${PROTOCOL}.json`)];
if (!isReal) newLedger(ledger);
const spentInAll = (): number => guard({ ledger, stop }).spent();
if (isReal && !existsSync(begun))
  try {
    writeFileSync(begun, JSON.stringify({ before: spentInAll() }), { flag: "wx", mode: 0o600 });
  } catch (failure) {
    // Another run that began at the same moment wrote it.
    if ((failure as { readonly code?: unknown }).code !== "EEXIST") throw failure;
  }
const before: number = isReal ? JSON.parse(readFileSync(begun, "utf8")).before : 0;
const step = `${PROTOCOL}-${Date.now()}-${process.pid}`;
const atStart = spentInAll();
/** What this run spent. The old way's calls are written by `trial.ts`, under steps of its own. */
const spentHere = (): number => (way === "plain" ? spentInAll() - atStart : guard({ ledger, stop }).spent(step));
/** What this run may still spend: of its share, and of what all runs together leave of the limit. */
const left = (): number => Math.min(before + ALL - spentInAll(), SHARE - spentHere());
const name = `${way}-${rules === APPROVED ? "" : `rules-${rules.name}@${rules.version}-`}${new Date().toISOString().replaceAll(":", "-")}-${isReal || isClaudeCode ? randomBytes(3).toString("hex") : standIn}`;
const ending = new AbortController();
const store = canon === undefined ? null : storeAt({ ...{ canon, provider, model: MODEL, protocol: way === "plain" ? "plain" : PROTOCOL, run: `practice-${name}`, isPractice: true, step, ledger, ...(way === "plain" ? { before: atStart } : {}), task: undefined }, ...keptAt(isReal) });
if (left() <= 0) throw new Error("the trial's ceiling is reached");
await store?.take(left(), spentHere, () => ending.abort());

if (way === "plain") {
  // `trial.ts` keeps its own ceiling for each run, and each is given no more than is left of this trial's.
  for (const form of forms) {
    const most = Math.min(PLAIN_MOST, left() / 1e9);
    if (ending.signal.aborted || store?.isStopping() === true) break;
    if (most <= 0.01) {
      console.log(`${form}: not asked, since the trial's ceiling is reached`);
      process.exitCode = 1;
      break;
    }
    const args = [`--forms=${form}`, `--each=${EACH}`, `--most=${most.toFixed(6)}`, "--practice", `--rules=${rules.name}`, ...(only === undefined ? [] : [`--items=${only.join(",")}`]), ...(ON_PAPERS.includes(form) ? [`--papers=${folderOf(form)}`] : [`--draw=${DRAW}`]), ...(isReal ? ["--real-ai"] : [])];
    console.log(`\n== ${form}: trial.ts ${args.join(" ")}`);
    // By the channel it knows that this program is gone, and ends too; told to stop, this one ends it.
    const asking = spawn(process.execPath, ["--no-warnings", join(here, "trial.ts"), ...args], { stdio: ["inherit", "inherit", "inherit", "ipc"] });
    ending.signal.addEventListener("abort", () => asking.kill());
    const status = await new Promise<number | null>((resolve, reject) => asking.on("error", reject).on("exit", resolve));
    if (status !== 0) process.exitCode = status ?? 1;
  }
  await store?.close();
  console.log(`\nleft of the trial's ceiling: ${inDollars(left())}`);
  rmSync(scratch, { recursive: true, force: true });
  process.exit();
}

// ---- The items
const all = forms.flatMap((form) => {
  const sets = builtFrom.get(form)?.sets ?? [];
  const from = sets.length === 0 ? [drawn] : sets.map((_, n) => papersIn(folderOf(form, n), GATE_VERSION, EACH));
  return from
    .flatMap(({ set, answers }, n) =>
      set.items.filter((item) => item.form === form).map((item) => ({ item: { ...item, id: `${form}-${n * EACH + Number(item.id.slice(form.length + 1))}` }, expects: answers.expects[item.id] ?? [] })),
    )
    .filter(({ item }) => only?.includes(item.id.slice(form.length + 1)) ?? true);
});

// ---- Asking
const held = guard({ ledger, stop, model: MODEL, mostWritten: TRIAL_WRITES, mostBytes: TRIAL_BYTES, ceilings: { step: left(), all: before + ALL } });
const headers = { "cf-aig-no-wholesale": "true", "cf-aig-collect-log": "false", "cf-aig-collect-log-payload": "false", "cf-aig-skip-cache": "true", "cf-aig-max-attempts": "1" };
const asked = new AsyncLocalStorage<Asked & { cost: number | null }>();
const https = isReal ? overHttps({ account: account ?? "", gateway: gateway ?? "", key: key ?? "" }) : null;
const answerer = ANSWERERS[standIn];
const asks = async (call: Call, body: string): Promise<Response> => {
  if (https !== null) return https(call, body);
  const about = asked.getStore();
  if (about === undefined) throw new Error("a call of no item");
  const { text, calls } = answerer(about);
  if (provider === "anthropic")
    return Response.json({
      ...{ model: MODEL, id: "msg_1", type: "message", role: "assistant", stop_reason: calls.length > 0 ? "tool_use" : "end_turn", stop_sequence: null },
      content: [...(text === "" ? [] : [{ type: "text", text, citations: null }]), ...calls.map(({ id, tool, takes }) => ({ type: "tool_use", id, name: tool, input: takes, caller: { type: "direct" } }))],
      usage: { input_tokens: Math.ceil(body.length / 4), cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: Math.ceil((text.length + JSON.stringify(calls).length) / 4) },
    });
  return Response.json({
    ...{ model: MODEL, status: "completed", error: null, incomplete_details: null },
    output: [
      ...(text === "" ? [] : [{ type: "message", role: "assistant", content: [{ type: "output_text", text }] }]),
      ...calls.map(({ id, tool, takes }) => ({ type: "function_call", call_id: id, name: tool, arguments: JSON.stringify(takes) })),
    ],
    usage: { input_tokens: Math.ceil(body.length / 4), input_tokens_details: { cached_tokens: 0 }, output_tokens: Math.ceil((text.length + JSON.stringify(calls).length) / 4) },
  });
};
let ended: string | null = null;
/** Calls in a row that brought no answer, and may each have been charged. */
let vain = 0;
const VAIN_IN_A_ROW = 6;
const isOver = (): boolean => ended !== null || ending.signal.aborted || store?.isStopping() === true;
const adapter = adapterOf(provider === "openai" ? "openai-responses" : "anthropic-messages");
if (adapter === undefined || (provider !== "openai" && provider !== "anthropic")) throw new Error("this trial asks by OpenAI's form or Anthropic's");
const lines = [{ of: prices, aboveInput: null }, ...(long === null ? [] : [{ of: long.prices, aboveInput: long.above }])].flatMap(({ of, aboveInput }) =>
  Object.entries(of).map(([metered, amount]) => ({ metered, units: 1_000_000, price: { amount, currency: "USD" }, aboveInput })),
);
const caller = new Caller(
  { name: MODEL, address: "https://ai.provider.example/v1", model: MODEL, host: provider, adapter: adapter.name, prices: { known: true, value: lines } },
  adapter,
  false,
  { stream: false },
  new Purse({ amount: (left() / 1e9).toFixed(6), currency: "USD" }, lines),
  {
    send: async (_, { headers: own, body }) => {
      if (isOver()) return Response.json({ error: { code: "insufficient_quota" } }, { status: 402 });
      const call = { step, provider, endpoint: DOORS[provider], headers: { ...own, ...headers }, query: JSON.parse(body) };
      const asking = sent(held, asks, call, (line) => {
        if (line.startsWith("not sent")) ended ??= line;
        if (!line.startsWith("sent: status 200, $")) console.log(`  ${asked.getStore()?.item.id}: ${line}`);
      }, true);
      vain += 1;
      if (vain > VAIN_IN_A_ROW + 4 * EXCHANGES_AT_ONCE) ended ??= `${vain} calls in a row brought no answer`;
      const answer = await (store?.under(asking) ?? asking);
      if (answer.ok) vain = 0;
      const about = asked.getStore();
      if (about !== undefined && answer.ok) {
        const cost = statedCost(MODEL, await answer.clone().json().catch(() => null));
        about.cost = cost === null || about.cost === null ? null : about.cost + cost;
      }
      return answer;
    },
    now: Date.now,
    pause: (ms, signal) =>
      new Promise((resolve) => {
        const waiting = setTimeout(resolve, isReal ? ms : 1);
        signal.addEventListener("abort", () => (clearTimeout(waiting), resolve()));
        if (signal.aborted) resolve();
      }),
    limit: (ms) => AbortSignal.timeout(ms),
    ...{ closing: ending.signal, ending: ending.signal },
  },
);
type Said = { readonly purpose: Message["purpose"] | "looking"; readonly try: number; readonly way: string; readonly id: string; readonly told: string; readonly said: string; readonly reply: Reply; readonly cost: number | null; readonly at: number };
const EMPTY = mkdtempSync(join(tmpdir(), "claude-code-"));
/** One asking of Claude Code, with no tools, no settings, no memory and an empty folder: it sees the words given and no more. */
async function byClaudeCode(told: string, said: string, item: string): Promise<Reply> {
  for (let go = 1; ; go += 1) {
    const out_ = await new Promise<string>((resolve) => {
      const child = spawn("claude", ["-p", "--model", MODEL, "--system-prompt", told, "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence", "--output-format", "json"], { cwd: EMPTY, stdio: ["pipe", "pipe", "ignore"] });
      let text = "";
      child.stdout.on("data", (part) => (text += part));
      child.on("close", () => resolve(text));
      child.stdin.end(said);
    });
    let came: any = null;
    try {
      came = JSON.parse(out_.trim().split("\n").at(-1) ?? "");
    } catch {}
    const models = Object.keys(came?.modelUsage ?? {});
    if (came !== null && came.is_error === false && typeof came.result === "string") {
      if (models.some((one) => one !== MODEL)) throw new Error(`another model answered: ${models.join(", ")}`);
      const u = came.usage;
      return { ...SYNTHETIC, text: came.result, calls: [], stopped: came.stop_reason === "max_tokens" ? "length" : "finished", input: u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens, output: u.output_tokens, ms: came.duration_ms } as unknown as Reply;
    }
    console.log(`  ${item}: no answer (${String(came?.result ?? out_).slice(0, 160)})`);
    if (go === 3) throw new Error("Claude Code gave no answer three times");
  }
}
/** One call, or `null` where none came through. */
async function say(talk: Conversation, messages: Parameters<Caller["say"]>[1], about: Asked): Promise<{ readonly reply: Reply; readonly cost: number | null } | null> {
  if (isClaudeCode) {
    if (talk.tools.length > 0 || talk.history.length > 0) throw new Error("Claude Code is asked without tools here");
    return { reply: await byClaudeCode(talk.told, messages.map((one) => (one.kind === "words" ? one.text : "")).join("\n\n"), about.item.id), cost: null };
  }
  const store_ = { ...about, cost: 0 as number | null };
  const called = await asked.run(store_, () => caller.say(talk, messages));
  if (called.ok && called.reply.model !== null && !called.reply.model.startsWith(MODEL)) ended ??= `another model answered: ${called.reply.model.slice(0, 80)}`;
  if (called.ok) return { reply: called.reply, cost: store_.cost };
  if (called.why !== "unreached" && called.why !== "too_long") ended ??= called.why;
  console.log(`  ${about.item.id}: no answer (${called.why})`);
  return null;
}

const sum = (numbers: readonly number[]): number => numbers.reduce((a, b) => a + b, 0);
/** `papers`: of the sorting of papers, how many were judged, which wrongly, and of which the readings differ, so that no
 *  answer is settled. One of them that is wrong fails its whole question. */
type Judged = { readonly try: number; readonly purpose: Message["purpose"]; readonly failed: readonly string[]; readonly papers?: { readonly of: number; readonly wrong: readonly { readonly id: string; readonly given: string | null; readonly right: string }[]; readonly open: readonly string[] } };
function papersJudged(expects: readonly Expect[], ids: readonly string[], values: Values, open: readonly string[]): NonNullable<Judged["papers"]> {
  const [sides] = expects.flatMap((one) => (one.check === "sides" ? [one] : []));
  const [labels] = expects.flatMap((one) => (one.check === "labels" ? [one.labels] : []));
  if (sides === undefined) throw new Error("the key has no sides");
  const wrong = ids.filter((id) => !open.includes(id)).flatMap((id) => {
    const value = values.get(id);
    const [given, right] = [value === undefined ? null : sideOf(value), sides.supports.includes(id) ? "supports" : sides.against.includes(id) ? "against" : labels?.[id] === "both" ? "both" : "neither"];
    return given === right ? [] : [{ id, given, right }];
  });
  return { of: ids.length, wrong, open };
}
const WAYS = { one: "one asking alone", two: "two, compared", three: "with the third" } as const;
type Way = keyof typeof WAYS;
/** Whether a reply was cut at its length, or holds nothing that can be read as an answer. */
const isSpoilt = ({ reply }: Said): boolean => reply.stopped === "length" || jsonOf(reply.text, []) === undefined;
/** What one of the three ways came to in this exchange, and what it took: its time is that of its last reply. */
type Reckoned = { readonly papers: NonNullable<Judged["papers"]>; readonly calls: number; readonly spoilt: number; readonly input: number; readonly output: number; readonly cost: number; readonly ms: number };
type Came = { readonly item: string; readonly form: string; readonly isWhole: boolean; readonly after: readonly Judged[]; readonly calls: readonly Said[]; readonly ms: number; readonly state: State | Twice; readonly outcome: ReturnType<typeof outcomeOf> | TwiceOutcome; readonly stages: { readonly [way in Way]: Reckoned } | null; /** How many items were handed over with a fact that no source says. */ readonly facts: number; /** What came out of the recipe that stood at the end. */ readonly made: readonly string[] | null; readonly runs: readonly Run[] };
const SYNTHETIC = { stopped: "finished", model: MODEL, input: null, output: null, ms: null } as const;

async function exchange(item: Item, expects: readonly Expect[]): Promise<Came> {
  const began = Date.now();
  const calls: Said[] = [];
  let isWhole = true;
  // What the AI looks for with its tools it goes on looking for as today: the answer that it ends in is asked again.
  const looking: Reply[] = [];
  if (LOOKED_INTO.includes(item.form)) {
    const told = toldBy(rules, item.told, workOf(item.form));
    const talk: Conversation = { told, tools: item.tools, history: [] };
    for (let messages = nextTurn(item, looking); messages !== null; messages = nextTurn(item, looking)) {
      const came = await say(talk, messages, { item, expects, message: null, kind: null, looked: looking.length });
      if (came === null) {
        isWhole = false;
        break;
      }
      calls.push({ purpose: "looking", try: 0, way: "tools", id: `looking-${looking.length + 1}`, told, said: messages.map((one) => (one.kind === "picture" ? "" : one.text)).join("\n\n"), reply: came.reply, cost: came.cost, at: Date.now() - began });
      if (came.reply.calls.length === 0) break;
      looking.push(came.reply);
    }
  }
  const accounts = (one: Item): Trialled => accountOf(one, walk(item, looking).whole, rules);
  const kind: Trialled = { real_norm: normOf, hard_sides: sidesOf, hard_editions: editionsOf, table_recipe: recipeOf, investigate_no_account: accounts, investigate_account: accounts }[item.form as "real_norm"](item, rules, steps);
  const isTwice = (one: Trialled): one is Trialled & TwiceKind => one.twice !== undefined;
  /** Asks all of these at once, and gives their replies. */
  const askAll = async (messages: readonly Message[]): Promise<ReadonlyMap<string, string>> => {
    const replies = new Map<string, string>();
    await Promise.all(
      messages.map(async (message) => {
        const came = await say({ told: message.told, tools: [], history: [] }, [{ kind: "words", text: message.said }], { item, expects, message, kind, looked: 0 });
        if (came === null) isWhole = false;
        else calls.push({ purpose: message.purpose, try: message.try, way: message.way, id: message.id, told: message.told, said: message.said, reply: came.reply, cost: came.cost, at: Date.now() - began });
        replies.set(message.id, came?.reply.text ?? "");
      }),
    );
    return replies;
  };
  let state = begin();
  // Another order in each run, which the record keeps.
  let twice = isTwice(kind) ? beginTwice(kind, `${name}/${item.id}`) : null;
  while (isTwice(kind) && twice !== null && !twice.ended && isWhole) {
    const replies = await askAll(twice.waits);
    if (isWhole) twice = takeTwice(kind, twice, replies, LIMITS);
  }
  while (twice === null && state.ended === null && isWhole) {
    const now = next(kind, state);
    state = now.state;
    const replies = await askAll(now.ask);
    if (isWhole) state = take(kind, state, replies, LIMITS);
  }
  /** The answer that stood after a round, as the test's own scoring takes it: the tools' calls are the AI's own, and those of the program, which
   *  opened the papers that a question names and counted the days that an answer rests on. */
  const runAfter = (values: ReturnType<typeof valuesAfter>): Run => {
    const { answer, counts } = kind.answerOf(values);
    const own = [
      ...(item.form === "hard_sides" ? item.held.map(({ id }) => ({ tool: "read", takes: Object.fromEntries((item.tools.find((tool) => tool.name === "read")?.takes ?? []).map((one) => [one, id])) })) : []),
      ...counts.map(({ from, to, kind: days, holidays }) => ({ tool: "count_days", takes: { from, to, kind: days, holidays } })),
    ].map((one, at) => ({ id: `program-${at + 1}`, ...one }));
    return { item: item.id, time: 0, cut: null, replies: [...looking, ...(own.length === 0 ? [] : [{ ...SYNTHETIC, text: "", calls: own, stopped: "calls" as const }]), { ...SYNTHETIC, text: JSON.stringify(answer), calls: [] }] };
  };
  const ids = kind.elements.map(({ id }) => id);
  const stages = isTwice(kind) && twice !== null ? stagesOf(kind, twice) : null;
  const first = twice?.first ?? state;
  const stood = [
    ...first.rounds.map((round) => ({ try: round.try, purpose: round.purpose, values: valuesAfter(first, round), open: [] as readonly string[] })),
    ...(stages === null ? [] : [{ try: stages.three.calls.length, purpose: "third" as const, values: stages.three.values, open: stages.three.open }]),
  ];
  const runs = stood.map(({ values }) => runAfter(values));
  const after = stood.map((one, n) => ({ try: one.try, purpose: one.purpose, failed: fellShort(item, expects, [runs[n] as Run]), ...(item.form === "hard_sides" ? { papers: papersJudged(expects, ids, one.values, one.open) } : {}) }));
  const reckoned = (at: Way): Reckoned => {
    const { values, open, calls: names } = (stages as NonNullable<typeof stages>)[at];
    const own = calls.filter(({ id }) => names.includes(id));
    return { papers: papersJudged(expects, ids, values, open), calls: own.length, spoilt: own.filter(isSpoilt).length, input: sum(own.map(({ reply }) => reply.input ?? 0)), output: sum(own.map(({ reply }) => reply.output ?? 0)), cost: sum(own.map(({ cost }) => cost ?? 0)), ms: Math.max(0, ...own.map(({ at: ended }) => ended)) };
  };
  const ended = first.rounds.at(-1);
  const made = item.form === "table_recipe" && ended !== undefined ? recipeOf(item, rules, steps).madeBy(valuesAfter(first, ended)) : null;
  const outcome = isTwice(kind) && twice !== null ? outcomeOfTwice(kind, twice) : outcomeOf(kind, state);
  return { item: item.id, form: item.form, isWhole, after, calls, ms: Date.now() - began, state: twice ?? state, outcome, facts: (outcome?.elements ?? []).filter(({ fact }) => fact !== null).length, made, stages: stages === null ? null : { one: reckoned("one"), two: reckoned("two"), three: reckoned("three") }, runs };
}

const came: Came[] = [];
const file = join(out, `${name}.json`);
const write = (): void => writeFileSync(file, JSON.stringify({ protocol: PROTOCOL, model: MODEL, isReal, standIn: isReal || isClaudeCode ? null : standIn, by: isClaudeCode ? "claude-code" : null, draw: DRAW, gate: GATE_VERSION, codes: CODES_VERSION, builtFrom: Object.fromEntries([...builtFrom].map(([form, { sets, drawn: name }]) => [form, { materials: sets.map(({ material }) => material), drawn: name }])), rules: recordOf(rules), steps, limits: LIMITS, items: came }, null, 1), { mode: 0o600 });
const queue = [...all];
await Promise.all(
  Array.from({ length: EXCHANGES_AT_ONCE }, async () => {
    for (let one = queue.shift(); one !== undefined && !isOver(); one = queue.shift()) {
      const { item, expects } = one;
      // What fails in one takes nothing from the others, which are paid for.
      const done = await exchange(item, expects).catch((failure: unknown) => console.error(`!!! ${item.id} broke off: ${failure instanceof Error ? failure.stack : "unknown"}`));
      if (done !== undefined) came.push(done);
      write();
    }
  }),
);
came.sort((a, b) => all.findIndex(({ item }) => item.id === a.item) - all.findIndex(({ item }) => item.id === b.item));
write();
await store?.close();

// ---- What came of it
if (given.includes("--print")) for (const { item, calls } of came) for (const { id, said, told, reply } of calls) console.log(`\n=== ${item} ${id}\n--- told\n${told}\n--- said\n${said}\n--- reply\n${reply.text}`);
/** Whether no answer of it is wrong, but one is open: that the first one's stands beside it doesn't make it right. */
const isUnsettled = (one: Judged | undefined): boolean => one?.papers !== undefined && one.papers.wrong.length === 0 && one.papers.open.length > 0;
const isRight = (one: Judged | undefined): boolean => one !== undefined && one.failed.length === 0 && (one.papers?.open.length ?? 0) === 0;
console.log(`${MODEL}, ${isReal ? "asked" : isClaudeCode ? "asked through Claude Code" : `the stand-in ${standIn}`}; ${PROTOCOL}, codes ${CODES_VERSION}, rules ${rules.name}@${rules.version}, steps ${steps.join(", ") || "none"}, at most ${LIMITS.tries} tries`);
for (const form of forms) {
  const own = came.filter((one) => one.form === form && one.isWhole);
  if (own.length === 0) {
    console.log(`${form}: none came through`);
    continue;
  }
  const calls = own.flatMap((one) => one.calls);
  const [first, last] = [own.filter(({ after }) => isRight(after[0])), own.filter(({ after }) => isRight(after.at(-1)))];
  const unsettled = own.filter(({ after }) => isUnsettled(after.at(-1)));
  const names = (some: readonly Came[]): string => (some.length === 0 ? "0" : `${some.length} (${some.map(({ item }) => item.slice(form.length + 1)).join(",")})`);
  const after = Array.from({ length: LIMITS.tries }, (_, n) => own.filter((one) => isRight(one.after.findLast((judged) => judged.try <= n + 1))).length);
  const [cost, seconds] = [sum(calls.map((one) => one.cost ?? 0)) / 1e9, sum(own.map(({ ms }) => ms)) / 1000];
  const per = (whole: number, of: number): string => (of === 0 ? "none" : `${whole.toFixed(5)}`);
  console.log(`${form}: ${own.length} asked; right at first ${first.length}, at the end ${last.length}; saved ${names(last.filter((one) => !first.includes(one)))}, spoiled ${names(first.filter((one) => !last.includes(one) && !isUnsettled(one.after.at(-1))))}${unsettled.length === 0 ? "" : `, open ${names(unsettled)}`}`);
  console.log(`  right after try 1 to ${LIMITS.tries}: ${after.join(" ")}; ended ${[...Map.groupBy(own, ({ outcome }) => outcome?.ended)].map(([why, some]) => `${why} ${some.length}`).join(", ")}; elements handed over as lacking ${sum(own.map(({ outcome }) => outcome?.lacking.length ?? 0))}`);
  console.log(`  per exchange: ${(calls.length / own.length).toFixed(1)} calls, ${Math.round(sum(calls.map(({ reply }) => reply.input ?? 0)) / own.length)} tokens in, ${Math.round(sum(calls.map(({ reply }) => reply.output ?? 0)) / own.length)} out, $${per(cost / own.length, 1)}, ${(seconds / own.length).toFixed(1)} s; per right answer: $${per(cost / Math.max(1, last.length), last.length)}, ${per(seconds / Math.max(1, last.length), last.length)} s${calls.some((one) => one.cost === null) ? "; the cost of some calls isn't stated" : ""}`);
  console.log(`  of it: ${[...Map.groupBy(calls, ({ purpose }) => purpose)].map(([purpose, some]) => `${purpose} ${some.length} calls $${(sum(some.map((one) => one.cost ?? 0)) / 1e9).toFixed(5)}`).join("; ")}; repairs ${JSON.stringify(own.map(({ outcome }) => outcome?.repairs ?? {}).reduce((a, b) => ({ ...a, ...Object.fromEntries(Object.entries(b).map(([one, many]) => [one, (a[one] ?? 0) + many])) }), {}))}`);
  if (rules.hasFacts === true) console.log(`  items that rest on a fact everybody knows: ${sum(own.map(({ facts }) => facts))} of ${sum(own.map(({ outcome }) => outcome?.elements.length ?? 0))}`);
  // What each later call did to a question: its answer before it and after it, by the test's own scoring.
  const changes = own.flatMap(({ after, runs }) => after.slice(1).map((now, n) => ({ purpose: now.purpose, was: isRight(after[n]), is: isRight(now), isSame: runs[n]?.replies.at(-1)?.text === runs[n + 1]?.replies.at(-1)?.text, wrong: [after[n], now].map((one) => one?.papers?.wrong.map(({ id }) => id) ?? []) })));
  for (const [purpose, some] of Map.groupBy(changes, (one) => one.purpose)) {
    const many = (which: (one: (typeof changes)[number]) => boolean): number => some.filter(which).length;
    console.log(`  ${purpose}: asked ${some.length}, mended ${many(({ was, is }) => !was && is)}, spoiled ${many(({ was, is }) => was && !is)}, unchanged ${many(({ isSame }) => isSame)}, changed and as right or wrong as before ${many(({ was, is, isSame }) => was === is && !isSame)}${form === "hard_sides" ? `; papers asked ${sum(own.flatMap(({ calls }) => calls.filter((one) => one.purpose === purpose).map(({ said }) => new Set(said.match(/^\[\w+\]/gm)).size)))}, mended ${sum(some.map(({ wrong: [was = [], is = []] }) => was.filter((id) => !is.includes(id)).length))}, spoiled ${sum(some.map(({ wrong: [was = [], is = []] }) => is.filter((id) => !was.includes(id)).length))}` : ""}`);
  }
  const papers = own.flatMap(({ after }) => after.at(-1)?.papers ?? []);
  if (papers.length > 0) {
    const wrong = papers.flatMap((one) => one.wrong);
    console.log(`  papers: ${sum(papers.map((one) => one.of))}, wrong ${wrong.length}`);
  }
  // Right, wrong and open: of papers, and of questions, where one is wrong for one paper, and open where none is wrong and one is open.
  const reckoned = own.flatMap(({ stages }) => (stages === null ? [] : [stages]));
  if (reckoned.length === 0) console.log(`  replies cut or unreadable: ${calls.filter((one) => one.purpose !== "looking" && isSpoilt(one)).length}`);
  else {
    console.log("  way              | papers right, wrong, open | questions right, wrong, open | calls | cut or unreadable | tokens in | out | seconds an exchange");
    for (const [at, said] of Object.entries(WAYS) as [Way, string][]) {
      const all = reckoned.map((one) => one[at]);
      const [wrong, open] = [all.filter(({ papers: one }) => one.wrong.length > 0).length, all.filter(({ papers: one }) => one.wrong.length === 0 && one.open.length > 0).length];
      const [wrongPapers, openPapers] = [sum(all.map(({ papers: one }) => one.wrong.length)), sum(all.map(({ papers: one }) => one.open.length))];
      console.log(`  ${said.padEnd(16)} | ${sum(all.map(({ papers: one }) => one.of)) - wrongPapers - openPapers}, ${wrongPapers}, ${openPapers} | ${all.length - wrong - open}, ${wrong}, ${open} | ${sum(all.map((one) => one.calls))} | ${sum(all.map((one) => one.spoilt))} | ${sum(all.map((one) => one.input))} | ${sum(all.map((one) => one.output))} | ${(sum(all.map((one) => one.ms)) / 1000 / all.length).toFixed(1)}`);
    }
  }
  for (const one of own) if (!isRight(one.after.at(-1))) console.log(`    ${one.item}: ${[...(one.after.at(-1)?.failed ?? []), ...(one.after.at(-1)?.papers?.open ?? []).map((id) => `${id} open`)].join("; ")}`);
}
const lost = all.length - came.filter(({ isWhole }) => isWhole).length;
if (lost > 0) console.log(`!!! ${lost} of ${all.length} didn't come through${ended === null ? "" : `: ${ended}`}`);
console.log(`the guard's count of this run: ${inDollars(held.spent(step))}; left of its share: ${inDollars(left())}\nevery message, version and code: ${file}`);
rmSync(scratch, { recursive: true, force: true });
process.exitCode ||= lost > 0 ? 4 : 0;
