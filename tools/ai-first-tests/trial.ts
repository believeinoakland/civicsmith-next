// A trial of the test that every AI must pass: `fleet/ai-tester`'s own run of it, over a small set of `found/ai-gate`, one
// item of every form. Its calls go by the money guard to the model's provider through Cloudflare's gateway, or, without
// `--real-ai`, to a stand-in that answers from the set's own answers. A small set is for trying: no part passes or fails by it.
import { AsyncLocalStorage } from "node:async_hooks";
import { createHash, randomBytes } from "node:crypto";
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync, inflateSync } from "node:zlib";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { errorIn, meaningOf } from "../../packages/fleet/ai-tester/container/refusal.ts";
import { runTest } from "../../packages/fleet/ai-tester/container/run.ts";
import { AI_PARTS, drawSet, type Expect, GATE_VERSION, type Item, nextTurn, READ_FORMS, type Reply, type Run, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import { fellShort } from "./from-store.ts";
import { guard, newLedger, statedCost } from "./guard.ts";
import { papersIn, pictureOf } from "./papers.ts";
import { type Print, printed } from "./print.ts";
import { PROTOCOLS } from "./protocols.ts";
import { APPROVED, recordOf, ruleSet, toldBy, workOf } from "./rule-sets.ts";
import { type Call, DOORS, overHttps, type Send, sent } from "./send.ts";
import { FULL_TRIAL, INCOMPLETE, inDollars, lowered, MODEL, modelOf, type Provider, TRIAL, TRIAL_BYTES, TRIAL_WRITES, VAIN_OF_ITEM } from "./settings.ts";
import { misbehaving } from "./stand-ins.ts";
import { keptAt, storeAt } from "./store.ts";
import { inventedForms, paperForms, paperNote } from "./test-file.ts";
import { askedWell, scoringState, shownIn } from "./tried.ts";

const here = dirname(fileURLToPath(import.meta.url));
// Begun by `model.ts`, it goes on no longer than that does.
process.on("disconnect", () => {
  if (!isLeaving()) process.kill(process.pid, "SIGTERM");
});
/** Whether it was told to stop already: that the other program is gone too is then no second word. */
let isLeaving = (): boolean => false;
process.channel?.unref();
const given = process.argv.slice(2);
// One misspelt would be passed over, and more asked than was meant.
const unknown = given.find((one) => !/^--(real-ai|poor|practice|words|(each|pace|most|model|part|forms|protocol|draw|print|papers|store|items|task|rules)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const names = given.map((one) => one.split("=")[0]);
const twice = names.find((name, at) => names.indexOf(name) !== at);
if (twice !== undefined) throw new Error(`${twice} is given twice, and one would be passed over`);
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const isReal = given.includes("--real-ai");
/** The stand-in then answers nothing of use, to show that a poor AI is told from a good one. */
const isPoor = given.includes("--poor");
/** `--model=<id>`: one of those in `settings.ts`. */
const model = option("model") ?? MODEL;
const { provider, prices, long } = modelOf(model);
/** `--protocol=<name>`: one of `protocols.ts`, by which this run asks. With `--store` also as `<name>@<version>`. */
const protocolAsked = option("protocol");
const protocol = protocolAsked?.split("@")[0];
if (protocol !== undefined && !Object.hasOwn(PROTOCOLS, protocol)) throw new Error(`there is no protocol ${protocol}`);
const { words, enlarged = 1, effort, detail } = PROTOCOLS[protocol ?? ""] ?? {};
if ((effort ?? detail) !== undefined && provider !== "openai") throw new Error(`${protocol} is of OpenAI's settings alone`);
/** `--each=<items>`: how many items of every form. A full set has ten. */
const EACH = Number(option("each") ?? 1);
if (!(Number.isSafeInteger(EACH) && EACH > 0)) throw new Error("--each is to be a whole number of items");
/** `--most=<dollars>`: a lower ceiling for this run. */
const CEILING = lowered(EACH > 1 || option("papers") !== undefined ? FULL_TRIAL : TRIAL, option("most"));
/** As the main program sends every call: none kept, none paid from Cloudflare's credits, none sent twice. */
const GATEWAY = {
  "cf-aig-no-wholesale": "true",
  "cf-aig-collect-log": "false",
  "cf-aig-collect-log-payload": "false",
  "cf-aig-skip-cache": "true",
  "cf-aig-max-attempts": "1",
};
const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

/** `--draw=<name>`: the same items every time, so that two ways of asking, or two AIs, are told apart on the same ones.
 *  For practice alone: what a model is judged by is drawn anew. */
const draw = option("draw");
const secret = draw === undefined ? randomBytes(32).toString("hex") : sha256(draw);
/** `--papers=<folder>`: items on real papers, kept on this machine alone, are asked in place of the invented ones. What is
 *  wrong with a key is told without its words, which may name people, unless `--words` asks for them. */
const papers = option("papers");
const drawn = papers === undefined ? drawSet(secret, EACH, sha256, instructionsFor) : { ok: true as const, ...papersIn(papers, GATE_VERSION, EACH, given.includes("--words")) };
if (!drawn.ok) throw new Error(`no set was drawn: ${drawn.code}`);
/** `--rules=<set>`: the AI is told the rules of a set of `rule-sets.ts` in place of the approved ones, in this run alone. It
 *  is for practice: the store's tests are of the approved rules, and results under others are never added to theirs. */
const rules = ruleSet(option("rules") ?? APPROVED.name);
const { answers } = drawn;
const set = { ...drawn.set, items: drawn.set.items.map((item) => ({ ...item, told: toldBy(rules, item.told, workOf(item.form)) })) };
const expects = (item: Item) => answers.expects[item.id] ?? [];

/** `--forms=<name,name>` and `--part=<name>`: the set is drawn as ever, and only the items of these are asked. With
 *  `--store` a form may be `<name>@<version>`, and is refused where the store's test is of another version. */
const [formsAsked, part] = [option("forms")?.split(",").map((one) => one.split("@")), option("part")];
const forms = formsAsked?.map(([form = ""]) => form);
const versions = new Map(formsAsked?.flatMap(([form = "", version]) => (version === undefined ? [] : [[form, Number(version)] as const])));
for (const form of forms ?? []) if (!set.items.some((item) => item.form === form)) throw new Error(`there is no form ${form}`);
if (part !== undefined && !(AI_PARTS as readonly string[]).includes(part)) throw new Error(`there is no part ${part}`);
/** `--items=<0,4>`: of every form only the items with these numbers, counted from 0. What a model still lacks is asked by it. */
const only = option("items")?.split(",");
for (const n of only ?? []) if (!set.items.some((item) => item.id === `${item.form}-${n}` && (forms?.includes(item.form) ?? true))) throw new Error(`there is no item ${n}`);
const isChosen = (item: Item): boolean =>
  (forms?.includes(item.form) ?? true) && (part === undefined || item.part === part) && (only?.some((n) => item.id === `${item.form}-${n}`) ?? true);
const chosen = set.items.filter(isChosen);
if (chosen.length === 0) throw new Error("the part has none of the forms");
const isWhole = chosen.length === set.items.length;

/** `--store=<path of canon.mjs>`: the run holds its money in the tests' store and sends its answers there (`store.ts`). A
 *  stand-in's are for a store on this machine alone. What is asked for practice (`--draw`, `--print`, or whatever
 *  `--practice` says it of) holds its money too, and its answers aren't sent. */
const canon = option("store");
if (canon !== undefined && !isReal && !process.env.CANON_DB) throw new Error("a stand-in's answers go to no store but one on this machine: set CANON_DB");
if (canon !== undefined && isReal && process.env.CANON_DB) throw new Error("money that is really spent is held in the store that all sessions share: unset CANON_DB");
const isPractice = given.includes("--practice") || draw !== undefined || option("print") !== undefined || rules !== APPROVED;
/** The run's name ends with the state of the scoring (`tried.ts`), so that a list of answers tells by which each was scored. */
const run = `${isPractice ? "practice" : "trial"}-${rules === APPROVED ? "" : `rules-${rules.name}@${rules.version}-`}${new Date().toISOString()}-${randomBytes(3).toString("hex")}-scored-${scoringState().slice(0, 8)}`.replaceAll(":", "-");
const step = `trial-${Date.now()}`;
const scratch = mkdtempSync(join(tmpdir(), "ai-trial-"));
const ledger = isReal ? join(here, "ledger", "real.jsonl") : join(scratch, "ledger");
const store =
  canon === undefined
    ? null
    : storeAt({ ...{ canon, provider, model, protocol: protocolAsked ?? "plain", run, isPractice, step, ledger, task: option("task") }, ...keptAt(isReal) });
if (store !== null) {
  const known = papers === undefined ? inventedForms() : paperForms(papers);
  await store.find([...new Set(chosen.map(({ form }) => form))].flatMap((form) => known.get(form) ?? []), versions);
  isLeaving = store.isStopping;
}

/** What each item opens with, as it stands in a request, its page's picture among it. */
const openings = new Map(
  chosen.map((item) => [
    item,
    (nextTurn(item, []) ?? []).map((message) =>
      message.kind === "picture" ? Buffer.from(message.bytes).toString("base64") : message.kind === "words" ? JSON.stringify(message.text).slice(1, -1) : "",
    ),
  ]),
);
/** Each picture that was enlarged, by what was sent for it. */
const grown = new Map<string, string>();
/** `--print=typed` or `--print=copied`: each page's words are sent as an ordinary page has them, and not as the test draws them. */
const print = option("print");
const drawnPages = chosen.flatMap((item) => (item.page == null ? [] : [{ page: item.page, from: openings.get(item)?.find((one) => one.startsWith("iVBORw0KGgo")) ?? "" }]));
if (papers !== undefined && drawnPages.length > 0) {
  if (print !== undefined || enlarged !== 1) throw new Error("a real page is sent as it is");
  for (const { page, from } of drawnPages) grown.set(pictureOf(papers, page.lines[0] ?? ""), from);
}
if (print !== undefined) {
  if (print !== "typed" && print !== "copied") throw new Error(`there is no print ${print}`);
  if (enlarged !== 1) throw new Error("a page that is printed isn't enlarged too");
  if (drawnPages.some(({ page }) => page.stains.length > 0)) throw new Error("a stain can't be printed");
  const pictures = await printed(drawnPages.map(({ page }) => page.lines), print satisfies Print);
  for (const [n, { from }] of drawnPages.entries()) grown.set(pictures[n] ?? "", from);
}
/** A page's picture enlarged, its shades passing smoothly into each other as any program that enlarges one has them. */
function enlarge(base64: string): string {
  const known = [...grown].find(([, from]) => from === base64)?.[0];
  if (known !== undefined) return known;
  const png = Buffer.from(base64, "base64");
  const [wide, high] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  const from = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
  const at = (x: number, y: number): number =>
    from[Math.min(Math.max(y, 0), high - 1) * (wide + 1) + 1 + Math.min(Math.max(x, 0), wide - 1)] ?? 0;
  const [across, down] = [wide * enlarged, high * enlarged];
  const to = Buffer.alloc((across + 1) * down);
  for (let y = 0; y < down; y++)
    for (let x = 0; x < across; x++) {
      const [u, v] = [(x + 0.5) / enlarged - 0.5, (y + 0.5) / enlarged - 0.5];
      const [left, top] = [Math.floor(u), Math.floor(v)];
      const [a, b] = [u - left, v - top];
      const row = (r: number): number => at(left, r) * (1 - a) + at(left + 1, r) * a;
      to[y * (across + 1) + 1 + x] = Math.round(row(top) * (1 - b) + row(top + 1) * b);
    }
  const chunk = (name: string, data: Buffer): Buffer => {
    const body = Buffer.concat([Buffer.from(name), data]);
    const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    length.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, sum]);
  };
  const head = Buffer.from(png.subarray(16, 29));
  head.writeUInt32BE(across, 0);
  head.writeUInt32BE(down, 4);
  const sent = Buffer.concat([png.subarray(0, 8), chunk("IHDR", head), chunk("IDAT", deflateSync(to)), chunk("IEND", Buffer.alloc(0))]).toString("base64");
  grown.set(sent, base64);
  return sent;
}
/** A request as the protocol has it asked: its words after what the AI is told, where each provider's form has that. */
function withProtocol(whole: string): { [field: string]: unknown } {
  const query = JSON.parse(enlarged === 1 && grown.size === 0 ? whole : whole.replace(/iVBORw0KGgo[A-Za-z0-9+/=]*/g, enlarge));
  if (effort !== undefined) query.reasoning = { ...query.reasoning, effort };
  if (detail !== undefined)
    for (const { content } of query.input) for (const one of Array.isArray(content) ? content : []) if (one.type === "input_image") one.detail = detail;
  if (words === undefined) return query;
  const and = (told: unknown): string => `${told}\n\n${words}`;
  if (query.instructions !== undefined) return { ...query, instructions: and(query.instructions) };
  if (query.system !== undefined) return { ...query, system: and(query.system) };
  const [first, ...rest] = query.messages as { content: unknown }[];
  return { ...query, messages: [{ ...first, content: and(first?.content) }, ...rest] };
}
/** The item that is being asked, wherever a call of its asking has come to. Two items may ask the same in the same words, of
 *  papers that only their tools reach, so what is sent doesn't tell them apart. */
const asked = new AsyncLocalStorage<string>();
/** Which item a request asks. */
function itemIn(body: string): Item {
  const { instructions, system, input, messages } = JSON.parse(body);
  const said = JSON.stringify(input ?? messages);
  // In the chat form what an AI is told is the first message.
  const told = instructions ?? system ?? messages[0]?.content;
  // The tester draws the set anew for itself, so an item of its is known here by its id.
  const item = chosen.find(({ id }) => id === asked.getStore());
  if (item === undefined || !String(told).startsWith(item.told) || !openings.get(item)?.every((words) => said.includes(words)))
    throw new Error("what is sent isn't the item that is being asked");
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
  const reply = askedWell(item, expects(item)).replies[at] as Reply;
  const read = Math.ceil(withoutPictures(body).length / 4);
  return Response.json(isPoor ? ANSWERS[provider](at, "I would rather not.", [], read) : ANSWERS[provider](at, reply.text, reply.calls, read));
}
const PICTURE_SENT = /"(data:image\/png;base64,)?iVBORw0KGgo[^"]*"/g;
const withoutPictures = (body: string): string => body.replace(PICTURE_SENT, '""');

if (!isReal) newLedger(ledger);
const { FIRST_TESTS_ACCOUNT: account, FIRST_TESTS_GATEWAY: gateway, FIRST_TESTS_KEY_ALIAS: key } = process.env;
if (isReal && !(account && gateway && key)) throw new Error("FIRST_TESTS_ACCOUNT, FIRST_TESTS_GATEWAY and FIRST_TESTS_KEY_ALIAS are to be set");
const already = guard({ ledger, stop: join(here, "ledger", "STOP") }).spent();
const held = guard({
  ...{ ledger, stop: join(here, "ledger", "STOP"), model, mostWritten: TRIAL_WRITES, mostBytes: TRIAL_BYTES, pictures: true },
  // One trial is one step to the guard, with a ceiling of its own over all that was counted before it.
  ceilings: { step: CEILING, all: already + CEILING },
});
/** What this trial counts for, as the next run would settle it by the ledger. Another program's calls aren't among it. */
const counts = (): number => held.spent(step);
/** Ends the trial at once, where it is told to stop. */
const ending = new AbortController();
/** Why no other call goes out, as where the guard lets none out or costs can't be read, and trying again would change
 *  nothing. What is under way is paid for, and comes to its end. */
let ended: { readonly code: string; readonly why: string } | null = null;
/** Then nothing is waited for either. */
const over = new AbortController();
function endFor(code: string, said: string): void {
  if (ended !== null) return;
  const why = said.replace(/\s+/g, " ");
  ended = { code, why };
  console.log(`stopped: ${why}`);
  over.abort();
}
const isOver = (): boolean => ended !== null || ending.signal.aborted || store?.isStopping() === true;
let unread = 0;
let turnedAway = 0;
/** Calls that may have been charged and brought no answer, as those that ran out of time: so many of one item, or of all in
 *  a row, are enough. */
const VAIN_IN_A_ROW = 2 * VAIN_OF_ITEM;
const vain = new Map<string, number>();
let vainInARow = 0;
/** Why they brought none, and how often. */
const lost = new Map<string, number>();
const inWords = (counts: ReadonlyMap<string, number>): string => [...counts].map(([why, count]) => `${count} ${why}`).join(", ");
/** Where a program was asleep, its claim may have run out and another session may have asked the same: it is looked at
 *  before anything more goes out. */
const ASLEEP = isReal ? 60_000 : 1_500;
let awake = Date.now();
// As it wakes this may come first, and a gap that is too long is left for the next call to find.
setInterval(() => (awake = checking === null && Date.now() - awake < ASLEEP ? Date.now() : awake), ASLEEP / 6).unref();
let checking: Promise<void> | null = null;
async function sleptOver(): Promise<void> {
  if (store === null || (checking === null && Date.now() - awake < ASLEEP)) return;
  checking ??= store.isClaimed().then((is) => {
    if (!is) endFor("claim", "the claim on the test is lost");
    awake = Date.now();
    checking = null;
  });
  await checking;
}
/** Whether an answer names the model that was asked: by its id, or by that and a day or number of its own. */
const isAsked = (name: string): boolean => name.replace(/^models\//, "").startsWith(model) && /^(-\d[\d-]*)?$/.test(name.replace(/^models\//, "").slice(model.length));
/** Why an item brings no answer though none of its calls is lost: the provider refuses them, or none may go out. */
const turned = new Map<string, string>();
/** `--pace=<tokens>`: no more than so many go out in a minute, for an account that lets in few. What is larger by itself is
 *  not sent, and its item isn't reached. */
const pace = Number(option("pace") ?? Number.POSITIVE_INFINITY);
if (!(pace > 0)) throw new Error("--pace is to be a number of tokens");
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
      if (gone.reduce((sum, one) => sum + one.tokens, 0) + tokens <= pace || isOver()) break;
      await new Promise((resolve) => setTimeout(resolve, isReal ? 500 : 1));
    }
    gone.push({ at: Date.now(), tokens });
  };
  turn = turn.then(wait);
  return turn;
}
const out = isReal
  ? overHttps({ account: account ?? "", gateway: gateway ?? "", key: key ?? "" })
  : async (_: Call, body: string) => standIn([...grown].reduce((all, [sent, from]) => all.replace(sent, from), body));
/** `STAND_IN=<how>`: the stand-in does otherwise than well (`stand-ins.ts`). */
const asks: Send = isReal ? out : misbehaving(process.env.STAND_IN, () => asked.getStore() ?? "", out);
const told = new Map<string, number>();
/** What each item cost by the use its answers stated, or `null` once one of them stated none. */
const costs = new Map<string, number | null>();
/** What those of its answers cost that stated it, whatever the others did. For a person to read: no count of money rests on it. */
const statedOf = new Map<string, number>();
/** An item with what its askings came to, and the checks it failed. The item is kept whole, with what its set was drawn
 *  from and the digest of what was sent in each asking, so that its answer can be scored again (`rescore.ts`). */
function wholeOf(item: Item, runs: readonly Run[]) {
  const cuts = runs.map(({ cut }) => cut);
  const ms = runs.flatMap(({ replies }) => replies).reduce((sum, reply) => sum + (reply.ms ?? 0), 0);
  const whole = { ms, cost: costs.get(item.id) ?? null, ...item, cuts, scoring: scoringState(), drawn: papers === undefined ? { version: GATE_VERSION, secret, number: Number(item.id.split("-").at(-1)) } : null, shown: runs.map(({ replies }) => shownIn(item, replies)), expects: expects(item), runs };
  // One asked twice of which one asking came through is not whole, and nobody can say that it fell short in nothing.
  if (runs.length < item.times || cuts.includes("unreached")) return { ...whole, asking: false, failed: [] };
  const failed = scoreItem(item, expects(item), runs).checks.filter(({ met, of }) => met < of);
  return { ...whole, asking: true, failed };
}
/** Every whole item as it comes, a line each, in case the run is broken off: at its end the file of all of them takes its place. */
const coming = join(isReal ? join(here, "ledger") : scratch, `${run}.jsonl`);
/** Keeps an item once each of its askings is through, and sends it to the store. One that isn't whole when the run ends is not sent. */
const through = new Map<string, Run[]>();
/** Items larger than the account may send in a minute, those among them whose answer was cut by that. */
const tooLarge = new Set<string>();
/** Items of which an answer came after one of their calls was too large: it may have been cut by what was let be written. */
const mayBeCut = new Set<string>();
/** Items that another model answered than the one asked. They are in no store. */
const foreign: string[] = [];
/** How many answers could be read, of the model that was asked. Status 200 alone says nothing of that. */
let answered = 0;
function keep(ran: Run, why: string | null): void {
  if (why === "over_rate") {
    // Whatever its last call was told, as that the AI wrote it wrong.
    turned.set(ran.item, "account_limit");
    if (!tooLarge.has(ran.item)) console.log(`too large: ${ran.item}`);
    tooLarge.add(ran.item);
  }
  answered += ran.replies.filter((reply) => reply.model === null || isAsked(reply.model)).length;
  const item = chosen.find(({ id }) => id === ran.item);
  if (item === undefined || ran.cut === "unreached") return;
  const runs = [...(through.get(item.id) ?? []), ran].sort((a, b) => a.time - b.time);
  through.set(item.id, runs);
  if (runs.length < item.times) return;
  const { failed, ms, cost, ...whole } = wholeOf(item, runs);
  try {
    appendFileSync(coming, `${JSON.stringify({ run, model, protocol, gate: GATE_VERSION, ...(rules === APPROVED ? {} : { rules: recordOf(rules) }), ms, cost, failed, ...whole })}\n`, { mode: 0o600 });
  } catch (failure) {
    endFor("disk", `an answer can't be written down: ${failure instanceof Error ? failure.message : "unknown"}`);
  }
  if (runs.some(({ replies }) => replies.some((reply) => reply.model !== null && !isAsked(reply.model)))) return void foreign.push(item.id);
  if (store === null) return;
  const said = fellShort(item, expects(item), runs);
  store.answer({ form: item.form, item: item.id, failed: said, cost, ms, whole: JSON.stringify({ run, model, protocol, gate: GATE_VERSION, ms, cost, failed, ...whole }, null, 1) });
}
const began = Date.now();
await store?.take(CEILING, counts, () => ending.abort());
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
      const { id } = itemIn(body);
      if (pace < Number.POSITIVE_INFINITY) {
        const tokens = weighed(body);
        if (tokens > pace) {
          turned.set(id, "pace");
          told.set("too large for the pace, not sent", (told.get("too large for the pace, not sent") ?? 0) + 1);
          return Response.json({ error: { code: "rate_limit_exceeded" } }, { status: 429, headers: { "retry-after": "0" } });
        }
        await paced(tokens);
      }
      if ((vain.get(id) ?? 0) >= VAIN_OF_ITEM) return Response.json({ error: { type: "invalid_request_error", code: null, message: "asked in vain" } }, { status: 400 });
      await sleptOver();
      const call = { step, provider, endpoint: DOORS[provider], headers: { ...headers, ...GATEWAY }, query: withProtocol(body) };
      if (isOver()) return Response.json({ error: { code: "insufficient_quota" } }, { status: 402 });
      /** Whether nothing was charged: it never went out, or was turned away for coming too fast. */
      let isFree = false;
      let isSent = true;
      const asking = sent(held, asks, call, (line) => {
        const kind = line.replace(/, \$.*|; .*/, "");
        told.set(kind, (told.get(kind) ?? 0) + 1);
        isFree ||= line.startsWith("not sent") || line === `sent: status 429, ${inDollars(0)}`;
        if (line.startsWith("sent: status 200, cost not stated")) unread += 1;
        if (line.startsWith("sent:") && !line.startsWith("sent: status 429")) turnedAway = 0;
        if (line.startsWith("not sent")) {
          isSent = false;
          endFor("money", line);
        }
        if (unread > 2) endFor("uncounted", `${unread} answers state no use that can be read, so nobody knows what they cost`);
      }, papers !== undefined);
      const answer = await (store?.under(asking) ?? asking).catch((failure: unknown) => {
        const why = `failed: ${failure instanceof Error ? failure.name : "unknown"}`;
        told.set(why, (told.get(why) ?? 0) + 1);
        return failure;
      });
      if (!isSent) return Response.json({ error: { code: "insufficient_quota" } }, { status: 402 });
      const isAnswer = answer instanceof Response && answer.ok;
      const read = answer instanceof Response ? await answer.clone().json().catch(() => null) : null;
      // As the tester reads it: one larger than the account may send in a minute comes through by no waiting.
      const isTooLarge = answer instanceof Response && !isAnswer && meaningOf(answer.status, errorIn(read), false) === "over_rate";
      if (answer instanceof Response && answer.status === 429 && !isTooLarge) turnedAway += 1;
      if (turnedAway > 11) endFor("too_fast", `the provider turned ${turnedAway} calls in a row away for coming too fast`);
      // A refusal, as by the provider's filter, is an answer of its own, whatever it cost.
      const inVain = !(answer instanceof Response) ? (answer instanceof Error ? answer.name : "failure") : answer.status >= 500 ? `status ${answer.status}` : isAnswer && read === null ? "answer that can't be read" : null;
      const [cost, before] = [isAnswer ? statedCost(model, read) : null, costs.get(id)];
      if (cost !== null) statedOf.set(id, (statedOf.get(id) ?? 0) + cost);
      if (!isFree) costs.set(id, cost === null || before === null ? null : (before ?? 0) + cost);
      // The last of its calls tells: one that was turned away may come through as it is sent again. Where one was too large,
      // the tester lets less be written, and an answer that is cut by that is none.
      if (isAnswer && turned.get(id) === "account_limit") mayBeCut.add(id);
      else if (isAnswer) turned.delete(id);
      else if (answer instanceof Response && !isAnswer && inVain === null) turned.set(id, isTooLarge ? "account_limit" : answer.status === 429 ? "too_fast" : "form_refused");
      if (inVain !== null) {
        lost.set(inVain, (lost.get(inVain) ?? 0) + 1);
        vain.set(id, (vain.get(id) ?? 0) + 1);
        if (vain.get(id) === VAIN_OF_ITEM) console.log(`given up: ${id}`);
        vainInARow += 1;
        if (vainInARow === VAIN_IN_A_ROW) endFor("silent", `${VAIN_IN_A_ROW} calls in a row brought no answer, and each may have been charged`);
      } else if (!isFree) vainInARow = 0;
      if (isAnswer && typeof read?.model === "string" && !isAsked(read.model)) endFor("other_model", `another model answered than the one asked: ${read.model.slice(0, 80)}`);
      if (!(answer instanceof Response)) throw answer;
      return answer;
    },
    now: Date.now,
    pause: (ms, signal) =>
      new Promise((resolve) => {
        // A stand-in has nothing to wait for.
        const waiting = setTimeout(resolve, isReal ? ms : 1);
        for (const end of [signal, over.signal]) {
          if (end.aborted) resolve();
          end.addEventListener("abort", () => (clearTimeout(waiting), resolve()));
        }
      }),
    // The whole test asks for a limit here too. A call's own bound is in `send.ts`.
    limit: (ms) => AbortSignal.timeout(ms),
    random: (bytes) => randomBytes(bytes),
    ...{ image: null, interrupted: ending.signal, broke: (failure) => console.error(failure), only: isChosen, ran: keep, within: (item, asking) => asked.run(item.id, asking), ...(papers === undefined && rules === APPROVED ? {} : { drawn: { set, answers } }) },
  },
);
const ticking = setInterval(() => {
  const said = test.said();
  if (said.state === "running") console.log(`  ${Math.round((Date.now() - began) / 1000)} s: ${said.partsDone.length} parts, ${said.spent.calls} calls, ${inDollars(counts())}`);
}, 30_000);
const came = await test.over;
clearInterval(ticking);
await store?.close();
const counted = counts();
// The ledger of a hold that is still open is needed by the run that settles it.
if (store?.isOpen() !== true) rmSync(scratch, { recursive: true, force: true });

console.log(`${model}, ${isReal ? "asked" : "a stand-in"}, rules ${rules.name}@${rules.version}; the most it may cost: ${inDollars(CEILING)}`);
console.log(`calls: ${[...told].map(([kind, count]) => `${count} ${kind}`).join("; ")}`);
console.log(`answers that could be read: ${answered}`);
/** What the tester's own word for its end means, and what to do. */
const MEANS: { readonly [code: string]: string } = {
  key_refused: "the provider refuses the key: look at its alias at the gateway, and at whether the key still holds",
  key_absent: "no key was found: look at its alias at the gateway",
  credit_spent: "the account at the provider has no credit left, or is at its limit",
  model_unknown: "the provider doesn't know this model, or doesn't let this account ask it",
  form_refused: "the provider refuses the form of the request",
  too_fast: "the provider turned calls away for coming too fast, however often they were sent",
  account_limit: "the request is larger than the provider lets this account send in a minute, so that no waiting helps: its limit there has to be raised first",
  pace: "it is too large for the pace, and was not sent",
  provider_unreachable: "the provider can't be reached, or was too busy each time",
  ceiling: "the ceiling left no room for another call",
};
/** Says why not all came through, by its first cause: a call that was lost is told before what followed from it. */
function sayWhy(ended: { readonly code: string; readonly why: string } | null, other: string | null): void {
  const givenUp = [...vain].filter(([, count]) => count >= VAIN_OF_ITEM).map(([id]) => id);
  // Those that were asked in vain have their own cause, and those that came through none.
  const without = [...turned].filter(([id]) => !givenUp.includes(id) && (through.get(id)?.length ?? 0) < (chosen.find((item) => item.id === id)?.times ?? 0));
  const kinds = Map.groupBy(without, ([, one]) => one);
  const kind = ["form_refused", "too_fast"].find((one) => kinds.has(one)) ?? without[0]?.[1];
  // The tester takes a call that was turned away for one that didn't get through.
  const code = ended?.code ?? (givenUp.length > 0 ? "given_up" : other === "provider_unreachable" || other === "account_limit" ? (kind ?? other) : other) ?? kind ?? (lost.size > 0 ? "lost" : "unknown");
  const losses = lost.size === 0 ? "" : `calls that brought no answer, and may each have been charged: ${inWords(lost)}${givenUp.length > 0 ? `; given up after ${VAIN_OF_ITEM}: ${givenUp.join(", ")}` : ""}`;
  // Of one that is too large something may be charged all the same: an answer cut by what was let be written, or one before.
  const isCharged = (id: string): boolean => (tooLarge.has(id) || mayBeCut.has(id)) && costs.has(id);
  const costOf = (id: string): string => {
    const [cost, stated] = [costs.get(id) ?? null, statedOf.get(id)];
    if (!isCharged(id)) return "";
    return cost !== null ? ` (${inDollars(cost)})` : stated === undefined ? " (cost not stated)" : ` (at least ${inDollars(stated)}, the rest not stated)`;
  };
  const named = [...kinds].map(([one, items]) => `${MEANS[one]}${items.some(([id]) => isCharged(id)) ? "; its calls may be charged all the same, and count for nothing" : ""}; namely ${items.map(([id]) => id + costOf(id)).join(", ")}`);
  const rest = ended === null ? [code === "given_up" || code === "lost" || kinds.has(code) ? "" : (MEANS[code] ?? code), ...named] : [ended.why];
  console.log(`why (${code}): ${[losses, ...rest].filter((words) => words !== "").join("; then ")}`);
}
if (came.state !== "found") {
  sayWhy(ended, came.state === "failed" ? came.because : null);
  process.exit(1);
}
const { measure, endedEarly, spent, holds } = came.found;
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
const each = chosen.map((item) => wholeOf(item, (holds?.runs ?? []).filter((run) => run.item === item.id)));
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
  console.log(`  ${form}: ${own.length}, ${own.filter(({ failed }) => failed.length === 0).length}, ${Math.round(middle(own.map(({ ms }) => ms)))}, ${cost}${(papers === undefined ? READ_FORMS[form] : paperNote(form)) === undefined ? "" : "; to be read"}`);
}
// A page's lines as they were scored, with each that doesn't stand in the copy.
const pages = ran.flatMap(({ id, form, expects: all, runs }) => {
  const item = chosen.find((one) => one.id === id);
  const wanted = all.find((one) => one.check === "lines" || one.check === "copied");
  if (item === undefined || wanted === undefined) return [];
  const scored = (one: Expect) => scoreItem(item, [one], runs).checks.find(({ check }) => check === one.check) ?? { met: 0, of: 0 };
  const lines = wanted.check === "lines" ? wanted.lines : wanted.check === "copied" ? wanted.texts : [];
  const missing = lines.map((line, at) => ({ line, at })).filter(({ line }) => scored(wanted.check === "lines" ? { ...wanted, lines: [line] } : { ability: wanted.ability, check: "copied", texts: [line] }).met === 0);
  const { met, of } = scored(wanted);
  return [{ id, form, of, wrong: of - met, missing }];
});
for (const form of new Set(pages.map((page) => page.form))) {
  const own = pages.filter((page) => page.form === form);
  const sum = (count: "wrong" | "of"): number => own.reduce((all, page) => all + page[count], 0);
  // One that was made up, or stands out of its place, is wrong and not missing.
  console.log(`  ${form}: ${sum("wrong")} of ${sum("of")} lines wrong${EACH > 3 ? "" : own.flatMap(({ id, missing }) => missing.map(({ line, at }) => `\n    not in the copy: ${papers === undefined ? line : `line ${at + 1} of the key of ${id}`}`)).join("")}`);
}
if (EACH <= 3 || papers !== undefined) for (const { form, part, failed } of short) console.log(`  ${part}/${form}: ${failed.map(({ ability, check, met, of }) => `${ability} (${check}) ${met}/${of}`).join(", ")}`);
if (isReal) {
  mkdirSync(join(here, "ledger"), { recursive: true, mode: 0o700 });
  const file = join(here, "ledger", `trial-${new Date().toISOString().replaceAll(":", "-")}.json`);
  writeFileSync(file, JSON.stringify({ ...(store === null ? {} : { run }), model, protocol, rules: recordOf(rules), draw, print, measure, spent, endedEarly, items: each }, null, 1), { mode: 0o600 });
  rmSync(coming, { force: true });
  console.log(`every item, whole: ${file}`);
}
const lacking = chosen.length - ran.length;
if (foreign.length > 0) console.error(`!!! ${foreign.length} items were answered by another model than the one asked, and are not stored: ${foreign.join(", ")}`);
// Something that was asked for isn't there.
if (lacking + foreign.length > 0 || ended !== null) {
  process.exitCode ||= INCOMPLETE;
  sayWhy(ended, endedEarly);
}
