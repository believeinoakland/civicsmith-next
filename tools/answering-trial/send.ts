// Puts the drawn questions through the product's own modules, from `quoteRun` to `runProgress`, and scores what comes out. Only this
// program asks an AI: through Claude Code, by the subscription of whoever runs it, as `tools/ai-first-tests` did (item 1353).
//
//   node tools/answering-trial/send.ts <set.json> <folder> --print | --by-hand=<replies.json> | --ask  [--only=a01,a02] [--retry]
//
// --print    brings the papers in, and writes each question's first message. Nobody is asked.
// --by-hand  takes the replies from a file, `{ "a01": ["<first reply>", ...] }`, each as an AI would write it, or with the words of a
//            line in place of its number. Nobody is asked.
// --ask      asks `MODEL`, at most `MOST_CALLS` times in all of the folder's life.
//
// The former question of a follow-up is asked of nobody: its reply is the lines that the set says were shown for it. A request
// (`way` "old") is begun, and stopped before anybody is asked: it counts only that it goes the way of before.
//
// The folder stands outside the repository, which is public. Each message and its raw reply are a file in `calls/`, written before
// the message goes out. Begun again with the same folder, the program goes on: a message that has its reply isn't asked again, one
// that left and got none is asked again only with `--retry`, and one that reads otherwise than before stops its question.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import type { RunResult } from "../../packages/slice/answer-check/contract.ts";
import type { Drawn, Paper, Question } from "./draw.ts";
import { pdfOf } from "./pdf.ts";
import type { Cases, Put, Said, Went } from "./product.cases.ts";
import { isRight, keyOf } from "./judge.ts";
import { inLine, linesIn, type Scored, scored, scoredByWay } from "./scored.ts";

/** The most calls that one folder ever makes. It is 0 wherever it is committed: whoever has the leave to ask sets it for the run. */
const MOST_CALLS = 0;
const MODEL = "claude-opus-5-6";
/** So many questions are asked side by side, and so many calls in a row without a reply end it all. */
const AT_ONCE = 6;
const FAILED_IN_A_ROW = 3;
/** As long as the product gives one call. */
const CALL_MS = 10 * 60_000;

const [setFile = "", folder = "", ...given] = process.argv.slice(2);
const option = (name: string): string | null =>
  given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const unknown = given.find((one) => !/^--(print|ask|retry|(by-hand|only)=.+)$/.test(one));
const byHand = option("by-hand");
const modes = [given.includes("--print"), given.includes("--ask"), byHand !== null].filter((one) => one);
if (folder === "" || unknown !== undefined || modes.length !== 1)
  throw new Error("send.ts <set.json> <folder> --print | --by-hand=<file> | --ask [--only=a01,a02] [--retry]");
const root = join(import.meta.dirname, "../..");
if (!relative(root, resolve(folder)).startsWith("..")) throw new Error("a folder outside the repository");
const by = given.includes("--print") ? "nobody" : byHand !== null ? "hand" : MODEL;
if (by === MODEL && MOST_CALLS === 0) throw new Error("MOST_CALLS is 0: nobody may be asked");

const text = readFileSync(setFile, "utf8");
const set = JSON.parse(text) as Drawn;
const only = option("only")?.split(",") ?? null;
const lost = only?.find((id) => !set.questions.some((one) => one.id === id));
if (lost !== undefined) throw new Error(`the set has no question ${lost}`);
const questions = set.questions.filter(({ id }) => only?.includes(id) ?? true);
const replies: Readonly<Record<string, readonly string[]>> =
  byHand === null ? {} : JSON.parse(readFileSync(byHand, "utf8"));

// ---- the ledger ----

type Call = Put & {
  readonly key: string;
  /** How often it left. */
  readonly sent: number;
  readonly at: string;
  readonly said: Said | null;
  /** All that the one who was asked gave back, as it came. */
  readonly raw: string | null;
  readonly failed: string | null;
};
const sha = (words: string): string => createHash("sha256").update(words).digest("hex");
const kept = join(folder, "calls");
mkdirSync(kept, { recursive: true });
const about = join(folder, "about.json");
const isOf = JSON.stringify({ by, set: sha(text) });
if (!existsSync(about)) writeFileSync(about, isOf);
if (readFileSync(about, "utf8") !== isOf) throw new Error("the folder is of another set, or of another one who answers");
const lock = join(folder, "lock");
closeSync(openSync(lock, "wx"));
process.on("exit", () => rmSync(lock, { force: true }));
for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => process.exit(1));

const ledger = new Map<string, Call>(
  readdirSync(kept)
    .filter((name) => name.endsWith(".json"))
    .map((name) => [name.slice(0, -5), JSON.parse(readFileSync(join(kept, name), "utf8")) as Call] as const),
);
function keeps(name: string, call: Call): void {
  ledger.set(name, call);
  writeFileSync(join(kept, `${name}.part`), JSON.stringify(call, null, 1));
  renameSync(join(kept, `${name}.part`), join(kept, `${name}.json`));
}
const callsMade = (): number => [...ledger.values()].reduce((sum, { sent }) => sum + sent, 0);

// ---- who answers ----

type Came = Pick<Call, "said" | "raw" | "failed">;
const EMPTY = mkdtempSync(join(tmpdir(), "claude-code-"));
/** One asking of Claude Code, with no tools, no settings, no memory and an empty folder: it sees the words given and no more. */
async function byClaudeCode({ told, asked }: Put): Promise<Came> {
  const raw = await new Promise<string>((done) => {
    const args = ["-p", "--model", MODEL, "--system-prompt", told, "--tools", "", "--setting-sources", ""];
    args.push("--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence", "--output-format", "json");
    const child = spawn("claude", args, { cwd: EMPTY, stdio: ["pipe", "pipe", "ignore"], timeout: CALL_MS });
    let all = "";
    child.stdout.on("data", (part) => (all += part));
    child.on("error", (error) => done(String(error)));
    child.on("close", () => done(all));
    child.stdin.on("error", () => {});
    child.stdin.end(asked);
  });
  const failed = (why: string): Came => ({ said: null, raw, failed: why });
  try {
    const came = JSON.parse(raw.trim().split("\n").at(-1) ?? "");
    if (came.is_error !== false || typeof came.result !== "string") return failed(String(came.result).slice(0, 200));
    const other = Object.keys(came.modelUsage ?? {}).find((model) => model !== MODEL);
    if (other !== undefined) return failed(`another model answered: ${other}`);
    const { input_tokens, cache_creation_input_tokens, cache_read_input_tokens, output_tokens } = came.usage;
    const input = input_tokens + cache_creation_input_tokens + cache_read_input_tokens;
    const said = { text: came.result, cut: came.stop_reason === "max_tokens", input, output: output_tokens };
    return { said, raw, failed: null };
  } catch {
    return failed("nothing came that can be read");
  }
}
/** A reply by hand, in which the words of a line stand for its number. */
function fromHand({ question, n, asked }: Put): Came {
  const reply = replies[question]?.[n - 1];
  if (reply === undefined) return { said: null, raw: null, failed: "no reply by hand is left" };
  const numbers = [...linesIn(asked)];
  const words = reply.replace(/"((?:[^"\\]|\\.)+)"/g, (all, line: string) => {
    const at = numbers.find(([, one]) => one === line)?.[0];
    return at === undefined ? all : `"${at}"`;
  });
  return { said: { text: words, cut: false, input: null, output: null }, raw: words, failed: null };
}

/** As `FORMER` of `product.cases.ts`, which only workerd can read. */
const FORMER = "-before";
const NO_WORDS: Said = { text: '{"words": []}', cut: false, input: null, output: null };
/** The reply to a follow-up's former question: the lines that the set says were shown for it, by their numbers in this message. */
function fromSet({ question, n, asked }: Put): Said | string {
  const former = set.questions.find(({ id }) => `${id}${FORMER}` === question)?.before;
  const lines = [...linesIn(asked)];
  // It is asked for other words first, where not everything fits one message: none are given.
  if (lines.length === 0) return NO_WORDS;
  const named = former?.lines.map(({ line }) => lines.find(([, one]) => one === inLine(line))?.[0]) ?? [];
  if (n > 2 || named.length === 0 || named.includes(undefined)) return "the lines shown for it are in no message of its own";
  const text = JSON.stringify({ answers: "all", sentences: named, differ: [], not_answered: "" });
  return { text, cut: false, input: null, output: null };
}

let inRow = 0;
let ended: string | null = null;
/** The reply to a message: as it is kept, or asked for now. Whatever else stops its question, in words. */
async function replyTo(put: Put): Promise<Said | string> {
  if (put.question.endsWith(FORMER)) return fromSet(put);
  const name = `${put.question}-${put.n}`;
  const key = sha(JSON.stringify([put.told, put.asked]));
  const before = ledger.get(name);
  if (before !== undefined && before.key !== key && before.sent > 0) {
    writeFileSync(join(kept, `${name}.now`), JSON.stringify(put, null, 1));
    return "its message reads otherwise than the one that was asked";
  }
  if (before?.said) return before.said;
  if (before !== undefined && before.sent > 0 && !given.includes("--retry"))
    return `it was asked and no reply came: ${before.failed ?? "it was cut off"}`;
  const call: Call = { ...put, key, sent: before?.sent ?? 0, at: new Date().toISOString(), said: null, raw: null, failed: null };
  if (by === "nobody") {
    keeps(name, call);
    if (linesIn(put.asked).size === 0) return NO_WORDS;
    return "only its first message was asked for";
  }
  if (ended !== null) return ended;
  if (by === MODEL && callsMade() >= MOST_CALLS) {
    ended = `the ${MOST_CALLS} calls allowed are made`;
    return ended;
  }
  const left = { ...call, sent: call.sent + 1 };
  // Counted and kept before it leaves, with nothing awaited between.
  keeps(name, left);
  const came = by === "hand" ? fromHand(put) : await byClaudeCode(put);
  keeps(name, { ...left, ...came });
  if (came.said !== null) {
    inRow = 0;
    return came.said;
  }
  inRow += 1;
  if (inRow >= FAILED_IN_A_ROW) ended ??= `${inRow} calls in a row got no reply, the last: ${came.failed}`;
  return came.failed ?? "no reply came";
}

// ---- the product, in workerd ----

const require = createRequire(join(root, "tools/workers-test/suite.ts"));
const { build } = require("esbuild") as typeof import("esbuild");
const { convertV4MiniflareOptions, Miniflare, Response } = require("miniflare") as typeof import("miniflare");
const { outputFiles } = await build({
  stdin: {
    contents: `export { Cases } from ${JSON.stringify(join(import.meta.dirname, "product.cases.ts"))};\nexport default { fetch: () => new Response(null, { status: 404 }) };`,
    resolveDir: import.meta.dirname,
    loader: "ts",
  },
  ...{ bundle: true, write: false, format: "esm", platform: "neutral", target: "es2023" },
  conditions: ["workerd", "worker", "import"],
  external: ["cloudflare:*", "node:*"],
  nodePaths: ["slice/assistant", "slice/find", "app/plane", "found/ai-jobs"].map((name) =>
    join(root, "packages", name, "node_modules"),
  ),
  alias: { "@civicsmith/slice-find": join(root, "packages/slice/find/contract.ts") },
});
const runtime = new Miniflare(
  convertV4MiniflareOptions({
    modules: [{ type: "ESModule", path: "script.js", contents: outputFiles[0]?.text ?? "" }],
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    cf: false,
    // What an object holds stands in its memory, while it waits for a reply too.
    durableObjects: { CASES: { className: "Cases", useSQLite: true, unsafePreventEviction: true } },
    r2Buckets: ["FILES"],
    serviceBindings: {
      SENDER: async (request) => {
        const said = await replyTo((await request.json()) as Put);
        return typeof said === "string" ? new Response(said, { status: 409 }) : Response.json(said);
      },
    },
  }),
);
type Stub = Pick<Cases, "holds" | "starts" | "answers">;
const objects = await runtime.getDurableObjectNamespace("CASES");
const newObject = () => {
  const id = objects.newUniqueId();
  return { id: id.toString(), stub: objects.get(id) as unknown as Stub };
};
/** An assistant over a record of its own, whose ids are drawn by this name. */
async function over(name: string, papers: readonly Paper[]): Promise<Stub> {
  const [record, assistant] = [newObject(), newObject()];
  const files = papers.map(({ title, pages }) => ({ title, bytes: new Uint8Array(pdfOf(pages)) }));
  const ids = await record.stub.holds(Number.parseInt(sha(name).slice(0, 8), 16), files);
  await assistant.stub.starts(record.id, ids);
  return assistant.stub;
}

// ---- the trial ----

type Result = { readonly id: string; readonly kind: string; readonly form: string; readonly record: string } & Went &
  Scored;
const results: Result[] = [];
async function asks({ id, kind, form, record, asks, key, before, way }: Question, assistant: Stub): Promise<void> {
  const meant = way ?? "exchange";
  const went = await assistant
    .answers(id, asks, before?.asks ?? null)
    .catch(
      (error: unknown): Went => ({ calls: 0, stopped: String(error).slice(0, 300), end: null, shown: null, way: meant }),
    );
  const messages = [...ledger.values()]
    .filter((one) => one.question === id)
    .sort((one, other) => one.n - other.n)
    .map(({ asked, said }) => ({ asked, reply: said?.text ?? null }));
  const score = scoredByWay(meant, went.way) ?? scored(keyOf({ kind, key }), messages, went.shown as RunResult | null);
  results.push({ id, kind, form, record, ...went, ...score });
}
try {
  const begun = Date.now();
  const ready: (() => Promise<void>)[] = [];
  const ofLarge = questions.filter(({ record }) => record === "large");
  if (ofLarge.length > 0) {
    const assistant = await over("large", set.large);
    ready.push(...ofLarge.map((one) => () => asks(one, assistant)));
  }
  // One after another, since the ids of a record are drawn in the order in which its papers come in.
  for (const one of questions.filter(({ record }) => record === "small")) {
    const assistant = await over(one.id, one.papers);
    ready.push(() => asks(one, assistant));
  }
  console.log(`${questions.length} questions ready after ${Math.round((Date.now() - begun) / 1000)} s`);
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let one = ready.shift(); one !== undefined; one = ready.shift()) await one();
    }),
  );
} finally {
  await runtime.dispose();
}
results.sort((one, other) => (one.id < other.id ? -1 : 1));
writeFileSync(join(folder, "results.json"), JSON.stringify(results, null, 1));
const wentOver = results.filter(({ stopped }) => stopped === null);
const faultsOf = (of: Omit<Scored["last"], "answer"> | null): string =>
  of === null
    ? "-"
    : `${of.faults.join("+") || (of.isCrowded ? "crowded" : "right")}${of.hasLapse ? " (lapse)" : ""}${of.hasOldAsDiffering ? " (lapse: what was changed told as differing)" : ""}`;
/** Crowded and nothing else: neither right nor a fault, until somebody has read it. */
const isApart = (of: Omit<Scored["last"], "answer"> | null): boolean =>
  of !== null && of.faults.length === 0 && of.isCrowded === true;
const readIn = ({ first, last }: Pick<Scored, "first" | "last">): readonly string[] => [
  ...new Set([...(first?.toRead ?? []), ...(last.toRead ?? [])]),
];
for (const { id, form, record, stopped, first, last, filler, apart, causes, isHanded, way } of results) {
  const notes = [
    stopped ?? `first ${faultsOf(first)}; shown ${faultsOf(last)}`,
    ...causes.flatMap(({ fault, by }) => (stopped === null ? [`${fault} by the ${by.replace("_", " ")}`] : [])),
    ...(filler.length > 0 ? [`the product added ${filler.length} idle line(s), a lapse`] : []),
    ...(isHanded ? [] : ["a needed line was in no message"]),
    ...(apart.length > 0 ? [`${apart.length} line(s) set apart behind a named one`] : []),
    ...(way === "old" ? ["it went the way of before"] : []),
    ...readIn({ first, last }).map((line) => `TO READ, in no key: ${line.slice(0, 160)}`),
  ];
  const isPlain = stopped === null && first !== null && [first, last].every((of) => faultsOf(of) === "right");
  if (!isPlain || notes.length > 1) console.log(`${id} ${form} ${record}: ${notes.join("; ")}`);
}
const many = (is: (one: Result) => boolean): number => wentOver.filter(is).length;
const kinds = [...new Set(results.map(({ kind }) => kind))];
for (const kind of kinds) {
  const of = wentOver.filter((one) => one.kind === kind);
  console.log(`${kind}: answer shown right ${of.filter(({ last }) => isRight(last)).length} of ${of.length}, crowded ${of.filter(({ last }) => isApart(last)).length}`);
}
console.log(
  `of ${wentOver.length}: first reply right ${many(({ first }) => first !== null && isRight(first))}, answer shown right ${many(({ last }) => isRight(last))}; crowded, for a reader: first reply ${many(({ first }) => isApart(first))}, answer shown ${many(({ last }) => isApart(last))}; what was changed told as differing ${many(({ last }) => last.hasOldAsDiffering === true)}; a fault by the first reply ${many(({ causes }) => causes.some(({ by }) => by === "first_reply"))}, by a later one ${many(({ causes }) => causes.some(({ by }) => by === "later_reply"))}, by the product ${many(({ causes }) => causes.some(({ by }) => by === "product"))}; idle lines named by the AI ${many(({ last }) => last.hasLapse)}, added by the product ${many(({ filler }) => filler.length > 0)}; answers with lines that somebody has to read first ${many((one) => readIn(one).length > 0)}`,
);
console.log(`${results.length - wentOver.length} not over; ${callsMade()} calls made in all; ${join(folder, "results.json")}`);
