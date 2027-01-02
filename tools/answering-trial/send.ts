// Puts the drawn questions through the product's own modules, from `quoteRun` to `runProgress`, and scores what comes out. Only this
// program asks an AI: through Claude Code, by the subscription of whoever runs it, as `tools/ai-first-tests` did (item 1353).
//
//   node tools/answering-trial/send.ts <set.json> <folder> --print [--only=a01,a02]
//   node tools/answering-trial/send.ts <set.json> <folder> --by-hand=<replies.json> [--only=...]
//   node tools/answering-trial/send.ts <set.json> <folder> --ask --model=<exact id> --most=<calls> [--only=...] [--retry]
//   node tools/answering-trial/send.ts <set.json> <folder> --score [--only=...]
//
// --only     takes these questions alone, and --without leaves these out, as in --without=a01,a02. Each goes with every way to begin,
//            also together; with both, what either leaves out is out.
// --print    the dry pass: brings the papers in, writes each question's first messages, and says which needed lines are in none of
//            them and which follow-ups can't be asked. Nobody is asked.
// --by-hand  takes the replies from a file, `{ "a01": ["<first reply>", ...] }`, each as an AI would write it, or with the words of a
//            line in place of its number. Nobody is asked.
// --ask      asks this model, at most so many times in all of the folder's life, earlier runs counted in. The same command goes on
//            where a run stopped.
// --score    judges the questions that are over, by their replies and answers as they are kept. Nobody is asked.
//
// The former question of a follow-up is asked of nobody: its reply is the lines that the set says were shown for it. A request
// (`way` "old") is begun, and stopped before anybody is asked: it counts only that it goes the way of before.
//
// The folder stands outside the repository, which is public. Each message and its raw reply are a file in `calls/`, written before
// the message goes out. Begun again with the same folder, the program goes on: a message that has its reply isn't asked again, one
// that left and got none is asked again only with `--retry`, and one that reads otherwise than before stops its question. One that
// nobody answered, as at a limit, is as if it had never left. A limit of the subscription ends it all at once. Ctrl-C, or `kill` with
// the number in `lock`, sends nothing more and waits for the replies that are on their way; a second one doesn't wait.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve } from "node:path";
import type { RunResult } from "../../packages/slice/answer-check/contract.ts";
import { byClaudeCode, type Came, EFFORT, endAll } from "./claude-code.ts";
import type { Drawn, Paper, Question } from "./draw.ts";
import { pdfOf } from "./pdf.ts";
import type { Cases, Put, Said, Went } from "./product.cases.ts";
import { type Beside, isRight, keyOf, type ToRead } from "./judge.ts";
import { piecesIn } from "./runs.ts";
import { foundNothing, inLine, linesIn, type Scored, scored, scoredByWay } from "./scored.ts";

/** So many questions are asked side by side, and so many calls in a row without a reply end it all. */
const AT_ONCE = 6;
const FAILED_IN_A_ROW = 3;
/** So many papers go over to the record at once: what goes at once has a greatest size. */
const TOGETHER = 10;

const [setFile = "", folder = "", ...given] = process.argv.slice(2);
const option = (name: string): string | null =>
  given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const unknown = given.find((one) => !/^--(print|ask|score|retry|(by-hand|only|without|model|most)=.+)$/.test(one));
const byHand = option("by-hand");
const isAsking = given.includes("--ask");
const isScoring = given.includes("--score");
const modes = [given.includes("--print"), isAsking, isScoring, byHand !== null].filter((one) => one);
const USE =
  "send.ts <set.json> <folder> --print | --by-hand=<file> | --ask --model=<exact id> --most=<calls> [--retry] | --score [--only=a01,a02] [--without=a03]";
if (folder === "" || unknown !== undefined || modes.length !== 1) throw new Error(USE);
const root = join(import.meta.dirname, "../..");
if (!relative(root, resolve(folder)).startsWith("..")) throw new Error("a folder outside the repository");
const model = option("model");
const most = Number(option("most") ?? Number.NaN);
// A short name such as "haiku" would be whichever model Claude Code takes it for.
if (isAsking ? !/^claude-[a-z]+(?:-\d+)+$/.test(model ?? "") || !(Number.isInteger(most) && most > 0) : (model ?? option("most")) !== null)
  throw new Error(`--ask goes with the model's exact id and the most calls, and only it does: ${USE}`);
const by = isAsking ? (model ?? "") : byHand !== null ? "hand" : "nobody";

const text = readFileSync(setFile, "utf8");
const set = JSON.parse(text) as Drawn;
const only = option("only")?.split(",") ?? null;
const without = option("without")?.split(",") ?? [];
const lost = [...(only ?? []), ...without].find((id) => !set.questions.some((one) => one.id === id));
if (lost !== undefined) throw new Error(`the set has no question ${lost}`);
const questions = set.questions.filter(({ id }) => (only?.includes(id) ?? true) && !without.includes(id));
if (questions.length === 0) throw new Error("no question is left");
const replies: Readonly<Record<string, readonly string[]>> =
  byHand === null ? {} : JSON.parse(readFileSync(byHand, "utf8"));

// ---- the ledger ----

type Call = Put &
  Came & {
    readonly key: string;
    /** How often it left. */
    readonly sent: number;
    readonly at: string;
  };
const sha = (words: string): string => createHash("sha256").update(words).digest("hex");
const kept = join(folder, "calls");
mkdirSync(kept, { recursive: true });
const about = join(folder, "about.json");
const isOf = JSON.stringify({ by, ...(isAsking ? { effort: EFFORT } : {}), set: sha(text) });
if (isScoring) {
  if (!existsSync(about)) throw new Error("the folder has nothing to judge");
  if (JSON.parse(readFileSync(about, "utf8")).set !== sha(text)) throw new Error("the folder is of another set");
} else {
  if (!existsSync(about)) writeFileSync(about, isOf);
  if (readFileSync(about, "utf8") !== isOf) throw new Error("the folder is of another set, or of another one who answers");
}
const lock = join(folder, "lock");
const isAlive = (id: number): boolean => {
  try {
    return process.kill(id, 0);
  } catch {
    return false;
  }
};
// One that was killed leaves its lock behind.
if (existsSync(lock) && !isAlive(Number(readFileSync(lock, "utf8")))) rmSync(lock);
writeFileSync(lock, String(process.pid), { flag: "wx" });
process.on("exit", () => rmSync(lock, { force: true }));
/** Why nothing more goes out. */
let ended: string | null = null;
let isStopped = false;
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () => {
    if (isStopped) {
      endAll();
      process.exit(1);
    }
    isStopped = true;
    ended ??= "it was stopped by hand";
    console.log("stopping: the replies that are on their way are waited for");
  });
const git = (...args: readonly string[]): string => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
/** One line for each run: with which model, by which code and which Claude Code. */
const run = {
  ...{ at: new Date().toISOString(), mode: given.join(" "), by, head: git("rev-parse", "HEAD") },
  isChanged: git("status", "--porcelain") !== "",
  ...(isAsking ? { effort: EFFORT, claudeCode: execFileSync("claude", ["--version"], { encoding: "utf8" }).trim() } : {}),
};
const tellsRun = (more: object): void => appendFileSync(join(folder, "runs.jsonl"), `${JSON.stringify({ ...run, ...more })}\n`);
tellsRun({ is: "begun" });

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
/** The reply to a follow-up's former question: the lines that the set says were shown for it, by their numbers in this message. They
 *  are found by their words, and where one is several here, such as the rows of a table, it is all of them. */
function fromSet({ question, n, asked }: Put): Said | string {
  const former = set.questions.find(({ id }) => `${id}${FORMER}` === question)?.before;
  const lines = [...linesIn(asked)];
  // It is asked for other words first, where not everything fits one message: none are given.
  if (lines.length === 0) return NO_WORDS;
  const named = former?.lines.map(({ line }) => {
    const wanted = inLine(line);
    const same = lines.find(([, one]) => one === wanted) ?? lines.find(([, one]) => one.includes(wanted));
    if (same !== undefined) return [same[0]];
    const pieces = new Set(piecesIn(lines.map(([, one]) => one), wanted));
    return lines.flatMap(([at, one]) => (pieces.has(one) ? [at] : []));
  });
  if (n > 2 || named === undefined || named.length === 0 || named.some((one) => one.length === 0))
    return "the lines shown for it are in no message of its own";
  const parts = [{ asked: former?.asks ?? "", lines: [...new Set(named.flat())], whole: true }];
  const text = JSON.stringify({ parts, with: [], differ: [] });
  return { text, cut: false, input: null, output: null };
}

let inRow = 0;
/** The reply to a message: as it is kept, or asked for now. Whatever else stops its question, in words. */
async function replyTo(put: Put): Promise<Said | string> {
  if (put.question.endsWith(FORMER)) return fromSet(put);
  const name = `${put.question}-${put.n}`;
  const key = sha(JSON.stringify([put.told, put.asked, put.effort, put.room]));
  const before = ledger.get(name);
  if (before !== undefined && before.key !== key && before.sent > 0) {
    writeFileSync(join(kept, `${name}.now`), JSON.stringify(put, null, 1));
    return "its message, or the way it is to be asked, is another than the one that was asked";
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
  if (isAsking && callsMade() >= most) {
    ended = `the ${most} calls allowed are made`;
    return ended;
  }
  const left = { ...call, sent: call.sent + 1 };
  // Counted and kept before it leaves, with nothing awaited between.
  keeps(name, left);
  const came = by === "hand" ? fromHand(put) : await byClaudeCode(by, put);
  keeps(name, { ...left, ...came, ...(came.isUnused === true ? { sent: call.sent } : {}) });
  if (came.stops !== undefined) ended ??= came.stops;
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
  nodePaths: ["slice/assistant", "slice/find", "app/plane", "found/ai-jobs", "ui/ai"].map((name) =>
    join(root, "packages", name, "node_modules"),
  ),
  alias: { "@civicsmith/slice-find": join(root, "packages/slice/find/contract.ts") },
});
const code = sha(outputFiles[0]?.text ?? "");
/** How a question went to its end, kept so that a run that goes on, or that only judges, doesn't take it through the product again. */
type Over = { readonly code: string; readonly went: Went; readonly papers: { readonly [document: string]: string } };
const wentTo = join(folder, "went");
mkdirSync(wentTo, { recursive: true });
/** A run goes on only with what came of the product as it is now; whoever judges, with what came. */
function overAlready(id: string): Over | null {
  const file = join(wentTo, `${id}.json`);
  if (!existsSync(file)) return null;
  const one = JSON.parse(readFileSync(file, "utf8")) as Over;
  return isScoring || one.code === code ? one : null;
}
const toGo = isScoring ? [] : questions.filter(({ id }) => overAlready(id) === null);
const opens = () => new Miniflare(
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
const runtime = toGo.length === 0 ? null : opens();
const objects = await runtime?.getDurableObjectNamespace("CASES");
const newObject = () => {
  if (objects === undefined) throw new Error("nothing is left to ask");
  const id = objects.newUniqueId();
  return { id: id.toString(), stub: objects.get(id) as unknown as Stub };
};
const begun = Date.now();
const seconds = (): number => Math.round((Date.now() - begun) / 1000);
type Assistant = { readonly stub: Stub; readonly papers: Over["papers"] };
/** An assistant over a record of its own, whose ids are drawn by this name. */
async function over(name: string, papers: readonly Paper[]): Promise<Assistant> {
  const [record, assistant] = [newObject(), newObject()];
  const ids: string[] = [];
  for (let from = 0; from < papers.length; from += TOGETHER) {
    const files = papers
      .slice(from, from + TOGETHER)
      .map(({ title, pages }) => ({ title, bytes: new Uint8Array(pdfOf(pages)) }));
    ids.push(...(await record.stub.holds(Number.parseInt(sha(name).slice(0, 8), 16), files, from)));
    if (papers.length > TOGETHER) console.log(`${ids.length} of ${papers.length} papers are in after ${seconds()} s`);
  }
  const ours = await assistant.stub.starts(record.id, ids);
  const named = ours.flatMap((document, n) => (papers[n]?.id === undefined ? [] : [[document, papers[n].id] as const]));
  return { stub: assistant.stub, papers: Object.fromEntries(named) };
}

// ---- the trial ----

type Result = { readonly id: string; readonly kind: string; readonly form: string; readonly record: string } & Went &
  Scored & {
    /** Each of its messages, with the effort that the product stated for it and its room, whether its reply was cut, and what Claude Code
     *  took otherwise. */
    readonly asking: readonly (Pick<Call, "n" | "effort" | "room"> & { readonly isCut: boolean; readonly otherwise: readonly string[] })[];
  };
const results: Result[] = [];
async function asks({ id, asks, before, way }: Question, { stub, papers }: Assistant): Promise<void> {
  const went = await stub.answers(id, asks, before?.asks ?? null).catch(
    (error: unknown): Went => ({
      ...{ calls: 0, stopped: String(error).slice(0, 300), end: null, shown: null, way: way ?? "exchange" },
    }),
  );
  // Kept first, so that a fault in the judging costs no call.
  if (went.stopped === null && by !== "nobody") writeFileSync(join(wentTo, `${id}.json`), JSON.stringify({ code, went, papers }));
  judges(id, { went, papers });
}
function judges(of: string, { went, papers }: Pick<Over, "went" | "papers">): void {
  const { id, kind, form, record, key, way } = questions.find((one) => one.id === of) as Question;
  const calls = [...ledger.values()].filter((one) => one.question === id).sort((one, other) => one.n - other.n);
  const messages = calls.map(({ asked, said }) => ({ asked, reply: said?.text ?? null }));
  const asking = calls.map(({ n, effort, room, said, otherwise = [] }) => ({ n, effort, room, isCut: said?.cut === true, otherwise }));
  const paperOf = (document: string): string | null => papers[document] ?? null;
  const score =
    scoredByWay(way ?? "exchange", went.way) ?? scored(keyOf({ kind, key }), messages, went.shown as RunResult | null, paperOf);
  results.push({ id, kind, form, record, ...went, ...score, asking });
}
for (const { id, way } of questions) {
  const over = overAlready(id);
  if (over !== null) judges(id, over);
  else if (isScoring)
    judges(id, { went: { calls: 0, stopped: "it isn't over", end: null, shown: null, way: way ?? "exchange" }, papers: {} });
}
try {
  const ready: (() => Promise<void>)[] = [];
  const ofLarge = toGo.filter(({ record }) => record === "large");
  if (ofLarge.length > 0) {
    const assistant = await over("large", set.large);
    ready.push(...ofLarge.map((one) => () => asks(one, assistant)));
  }
  // One after another, since the ids of a record are drawn in the order in which its papers come in.
  for (const one of toGo.filter(({ record }) => record === "small")) {
    const assistant = await over(one.id, one.papers);
    ready.push(() => asks(one, assistant));
  }
  console.log(`${toGo.length} of ${questions.length} questions ready after ${seconds()} s`);
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let one = ready.shift(); one !== undefined; one = ready.shift()) await one();
    }),
  );
  console.log(`over after ${seconds()} s`);
} finally {
  await runtime?.dispose();
}
results.sort((one, other) => (one.id < other.id ? -1 : 1));
writeFileSync(join(folder, "results.json"), JSON.stringify(results, null, 1));
const count = (of: (call: Call) => number): number => [...ledger.values()].reduce((sum, call) => sum + of(call), 0);
const servedBy = [...new Set([...ledger.values()].flatMap(({ served = [] }) => served))];
const thrownOut = [...ledger.values()].filter(({ failed }) => failed?.startsWith("thrown out"));
tellsRun({
  ...{ is: "ended", overAt: new Date().toISOString(), why: ended, callsMade: callsMade(), servedBy, thrownOut: thrownOut.length },
  tokens: { in: count(({ said }) => said?.input ?? 0), out: count(({ said }) => said?.output ?? 0) },
});
const wentOver = results.filter(({ stopped }) => stopped === null);
const faultsOf = (of: Omit<Scored["last"], "answer"> | null): string =>
  of === null
    ? "-"
    : `${of.faults.join("+") || (of.isOpen ? "open, for a reader" : of.isCrowded ? "crowded" : "right")}${of.unmarked === undefined ? "" : ` (light: left standing, though ${of.unmarked.join(" and ")})`}${of.hasLapse ? " (lapse)" : ""}${of.hasOldAsDiffering ? " (lapse: what was changed told as differing)" : ""}`;
/** Crowded, or hanging on a line that only a reader can judge, and nothing else: neither right nor a fault until it is read. */
const isApart = (of: Omit<Scored["last"], "answer"> | null): boolean =>
  of !== null && of.faults.length === 0 && !isRight(of);
const readIn = ({ first, last }: Pick<Scored, "first" | "last">): readonly ToRead[] => [
  ...new Map([...(first?.toRead ?? []), ...(last.toRead ?? [])].map((one) => [`${one.why} ${one.line}`, one])).values(),
];
/** What is told beside a mark, in words. */
const besideIn = (of: Beside | null): readonly string[] =>
  of === null
    ? []
    : [
        ...of.openButAnswered.map((asked) => `said to be open, though a needed line answers it: "${asked}"`),
        ...(of.firstNeeded === null || of.firstNeeded.at === 1 ? [] : [`the first needed line is number ${of.firstNeeded.at} of ${of.firstNeeded.of}`]),
      ];
const foldedIn = ({ last }: Pick<Scored, "last">): number => last.answer?.namedAtFirst?.length ?? 0;
for (const { id, form, record, stopped, first, last, filler, apart, causes, isHanded, way, shown, beside, asking } of results) {
  const notes = [
    stopped ?? `first ${faultsOf(first)}; shown ${faultsOf(last)}`,
    ...causes.flatMap(({ fault, by }) => (stopped === null ? [`${fault} by the ${by.replace("_", " ")}`] : [])),
    ...(filler.length > 0 ? [`the product added ${filler.length} idle line(s), a lapse`] : []),
    ...(isHanded ? [] : ["a needed line was in no message"]),
    ...(apart.length > 0 ? [`${apart.length} line(s) set apart behind a named one`] : []),
    ...asking.flatMap(({ n, effort, room, isCut, otherwise }) => [
      ...(isCut ? [`reply ${n} was CUT, asked with the effort ${effort ?? `${EFFORT}, as none is stated`} and room for ${room} tokens`] : []),
      ...otherwise.map((one) => `message ${n}: ${one}`),
    ]),
    ...(foldedIn({ last }) > 0 ? [`${foldedIn({ last })} line(s) folded as named at first`] : []),
    ...(last.isWrongFoldedAlone ? ["the wrong line stands folded alone"] : []),
    ...besideIn(beside.last).map((one) => `beside the mark: ${one}`),
    ...(foundNothing(shown as RunResult | null) ? ["no page was found, so that no AI was asked, and the member reads that nothing was found"] : []),
    ...(way === "old" ? ["it went the way of before"] : []),
    ...readIn({ first, last }).map((line) => `TO READ, ${line.why}: ${line.line.slice(0, 160)}`),
  ];
  const isPlain = stopped === null && first !== null && [first, last].every((of) => faultsOf(of) === "right");
  if (!isPlain || notes.length > 1) console.log(`${id} ${form} ${record}: ${notes.join("; ")}`);
}
const many = (is: (one: Result) => boolean): number => wentOver.filter(is).length;
const kinds = [...new Set(results.map(({ kind }) => kind))];
for (const kind of kinds) {
  const of = wentOver.filter((one) => one.kind === kind);
  console.log(`${kind}: answer shown right ${of.filter(({ last }) => isRight(last)).length} of ${of.length}, for a reader ${of.filter(({ last }) => isApart(last)).length}`);
}
console.log(
  `of ${wentOver.length}: first reply right ${many(({ first }) => first !== null && isRight(first))}, answer shown right ${many(({ last }) => isRight(last))}; crowded or open, for a reader: first reply ${many(({ first }) => isApart(first))}, answer shown ${many(({ last }) => isApart(last))}; what was changed told as differing ${many(({ last }) => last.hasOldAsDiffering === true)}; a needed line only folded ${many(({ last }) => last.faults.includes("needed_set_apart"))}, a wrong one only folded ${many(({ last }) => last.isWrongFoldedAlone === true)}, one replaced or repeated left standing ${many(({ last }) => last.unmarked !== undefined)}; a fault by the first reply ${many(({ causes }) => causes.some(({ by }) => by === "first_reply"))}, by a later one ${many(({ causes }) => causes.some(({ by }) => by === "later_reply"))}, by the product ${many(({ causes }) => causes.some(({ by }) => by === "product"))}; idle lines named by the AI ${many(({ last }) => last.hasLapse)}, added by the product ${many(({ filler }) => filler.length > 0)}; answers with lines that somebody has to read first ${many((one) => readIn(one).length > 0)}`,
);
console.log(
  `beside the marks, of the answers shown: a part said to be open that a needed line answers ${many(({ beside }) => (beside.last?.openButAnswered.length ?? 0) > 0)}; the first needed line stands first ${many(({ beside }) => beside.last?.firstNeeded?.at === 1)}, further down ${many(({ beside }) => (beside.last?.firstNeeded?.at ?? 0) > 1)}; lines folded as named at first ${many((one) => foldedIn(one) > 0)}`,
);
const cutsIn = ({ asking }: Result): number => asking.filter(({ isCut }) => isCut).length;
console.log(`replies cut ${results.reduce((sum, one) => sum + cutsIn(one), 0)}, in ${results.filter((one) => cutsIn(one) > 0).length} questions`);
console.log(`${results.length - wentOver.length} not over; ${callsMade()} calls made in all; ${join(folder, "results.json")}`);
if (servedBy.length > 0) console.log(`served by ${servedBy.join(", ")}; thrown out ${thrownOut.length}`);
if (ended !== null) console.log(`ENDED EARLY: ${ended}`);
