// The workflow for one model: asks it every test that has no ten answers of it in the tests' store, and stores what it says.
// Several sessions may run it at once, on as many accounts: a test is claimed before it is asked, so they share the tests.
//   node --no-warnings tools/ai-first-tests/model.ts --model=<id> --store=<path of canon.mjs>
//     --most=<dollars for the whole of it> [--drafts] [--only=<test,test>] [--first=<1-10>] [--anew] [--dry]
// It asks the real model, for money, unless `CANON_DB` names a store on this machine: then a stand-in answers.
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { askOf, formsIn, inTurn, type Listed, once, presentOf, Refused, sayOtherwise, scoredOtherwise, scoringAgain, Stop, type Test, type Whole } from "./from-store.ts";
import { PROTOCOLS, saidOf } from "./protocols.ts";
import { FULL_TRIAL, INCOMPLETE, inDollars, lowered, modelOf, PICTURE, type Provider, TRIAL_WRITES, VAIN_OF_ITEM } from "./settings.ts";
import { commandOf, keptAt, NAMED, runsOn, settleLeft, UNREACHED } from "./store.ts";
import type { FormAsked } from "./test-file.ts";

const here = dirname(fileURLToPath(import.meta.url));
/** How many answers the store wants of a test. */
const ENOUGH = 10;
const AT_ONCE = 8;
/** So many of the passages that an item can reach are reckoned as read at once. */
const MOST_REACHED = 8;
const ALIAS: { readonly [P in Provider]: string } = { openai: "first-tests", anthropic: "default", "google-ai-studio": "default" };

const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(drafts|anew|dry|(model|store|only|most|first)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const names = given.map((one) => one.split("=")[0]);
if (new Set(names).size !== names.length) throw new Error("an option is given twice, and one would be passed over");
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const [model, canon, only, isDry] = [option("model"), option("store"), option("only")?.split(","), given.includes("--dry")];
if (model === undefined || canon === undefined) throw new Error("give --model=<id> and --store=<path of canon.mjs>");
const { provider, prices, long } = modelOf(model);
const most = lowered(Number.POSITIVE_INFINITY, option("most"));
/** `--first=<n>`: of each test only its first items, and a test that has those is done for this run. */
const FIRST = Number(option("first") ?? ENOUGH);
if (!(Number.isSafeInteger(FIRST) && FIRST >= 1 && FIRST <= ENOUGH)) throw new Error(`--first is to be a whole number of items, 1 to ${ENOUGH}`);
/** Whether this run counts an item: each, or with `--first` those alone. */
const isMeant = (item: string): boolean => FIRST === ENOUGH || Number(item.split("-").at(-1)) < FIRST;
const isReal = !process.env.CANON_DB;
if (isReal && !isDry && most === Number.POSITIVE_INFINITY) throw new Error("it asks for money: give the most that all of it may cost, --most=<dollars>");
/** How long is waited for a place or for money that others hold: between two looks, and in the whole run. */
const [PAUSE, WAITS] = isReal ? [30_000, 30 * 60_000] : [200, 5_000];
/** After so long an answer that is kept here and doesn't say whose it is is on its way from no other run. */
const OLD = isReal ? 2 * 60_000 : 2_000;
/** A claim holds for twenty minutes. */
const [RENEWS, LAPSES] = [isReal ? 5 * 60_000 : 2_000, 15 * 60_000];
/** Where `trial.ts` keeps an answer until the store has it, and what holds it left open. */
const { folder: KEPT, holds: HOLDS } = keptAt(isReal);
process.env.NODE_USE_ENV_PROXY ??= "1";
if (isReal && process.env.CLOUDFLARE_ACCOUNT_ID) process.env.FIRST_TESTS_ACCOUNT ??= process.env.CLOUDFLARE_ACCOUNT_ID;

// ---------- the store ----------

type Money = {
  readonly providers: readonly { readonly provider: string; readonly remains: number; readonly held: number; readonly at_once: number }[];
  readonly open_holds: readonly { readonly id: string; readonly provider: string; readonly amount: number; readonly by: string; readonly at: string }[];
};
type Queue = readonly { readonly kind: string; readonly provider: string; readonly claimed: number | null }[];
/** `cleared_counted`: how many of the flawless the program failed and a reader cleared. `by_code`: passed by the program, and its sentences wait for a reader. `cost`: of one item, by the mean of them. `counts`: of
 *  what was brought in, whether it counts for the test's present version (`import --as-counted`). */
type Group = { readonly test: string; readonly version: number; readonly protocol: string; readonly items: number; readonly flawless: number; readonly cleared_counted?: number; readonly unread: number; readonly by_code?: number; readonly cost: number | null; readonly counts?: number };
type Status = { readonly answers: readonly Group[]; readonly imported: readonly Group[]; readonly queue: Queue; readonly money: Money };
type Task = { readonly id: string; readonly kind: string; readonly test: string; readonly version: number; readonly model: string; readonly protocol: string };
type Missing = { readonly test: string; readonly version: number; readonly state: string; readonly set_aside: string | null };

const codeOf = (failure: unknown): string => {
  if (failure instanceof Refused) return failure.code;
  throw failure;
};
const command = commandOf(resolve(canon));
const ask = askOf(canon, () => sleep(PAUSE / 10));
const status = (): Promise<Status> => ask("status", model);

// ---------- what a stop does ----------

let stopped: string | null = null;
let child: ReturnType<typeof spawn> | null = null;
let wake = (): void => {};
/** Ends early where the run is stopped. */
const sleep = (ms: number): Promise<void> =>
  new Promise((done) => {
    const over = setTimeout(done, ms);
    wake = () => (clearTimeout(over), done());
  });
/** Tells the program that asks to end, once: a second signal is taken for impatience, and cuts off what is under way. */
function tellToStop(): boolean {
  return child !== null && !child.killed && child.kill("SIGTERM");
}
/** Lets nothing more begin. What is being asked settles its own hold, once it is told (`store.ts`). */
function stop(why: string): void {
  if (stopped !== null) return;
  stopped = why;
  process.exitCode ||= 1;
  tellToStop();
  wake();
}
for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]] as const)
  process.on(signal, () => {
    process.exitCode = code;
    stop(`stopped by ${signal}`);
  });
// Nobody reads on: what is claimed is still released.
process.stdout.on("error", () => stop("its output was closed"));

// ---------- what there is to ask ----------

const scratch = mkdtempSync(join(tmpdir(), "ai-model-"));
const formOf = formsIn(ask, scratch);

const table = readFileSync(join(here, "map/protocols.csv"), "utf8").trim().split("\n").slice(1).map((line) => line.split(","));
/** The protocol by which this model is asked a form: `map/protocols.csv`, where `*` is every form that has no row. Where it
 *  has neither, nothing is asked: ten answers by a wrong protocol would be paid for nothing. */
function protocolOf(form: string): string {
  const rowOf = (of: string) => table.find(([by, name]) => by === model && name === of);
  const protocol = (rowOf(form) ?? rowOf("*"))?.[2];
  if (protocol === undefined) throw new Error("map/protocols.csv has no protocol for it");
  return protocol;
}
/** The protocol's name and version in the store, where it is put first if it isn't there with these words. */
const wayOf = once(async (name): Promise<string> => {
  if (name === "plain") return name;
  const said = saidOf(name);
  if (said === undefined) throw new Error(`map/protocols.csv names ${name}, which protocols.ts doesn't have`);
  const present = async () => (await ask<readonly { name: string; version: number; words: string }[]>("protocol")).filter((one) => one.name === name).sort((a, b) => b.version - a.version)[0];
  let known = await present();
  if (known?.words !== said) {
    // One that was brought in without its words gets them, and stays the version it is.
    if (isDry) return known?.words === "" ? `${name}@${known.version}` : `${name}, to be stored`;
    const file = join(scratch, `protocol-${name}`);
    writeFileSync(file, said);
    // Another session may have put it there a moment ago.
    await ask("protocol", name, file).catch((failure) => codeOf(failure) === "unchanged" || Promise.reject(failure));
    known = await present();
  }
  if (known?.words !== said) throw new Error(`the store's present ${name} has other words than protocols.ts: bring this checkout up to date`);
  return `${name}@${known.version}`;
});

/** Which items of a test have an answer, whoever asked them. An item counts once, however many answers it has. */
async function answered({ test, version, way }: { readonly test: string; readonly version: number; readonly way: string }): Promise<ReadonlySet<string>> {
  const { answers } = await ask<{ answers: readonly Listed[] }>("answers", `${test}@${version}`, model ?? "", "--protocol", way);
  return new Set(answers.map(({ item }) => item).filter(isMeant));
}

/** A test that is to be asked, and what came of it. */
type Wanted = {
  readonly test: string;
  readonly version: number;
  readonly form: FormAsked;
  readonly folder: string | null;
  readonly protocol: string;
  readonly way: string;
  /** How many of its items had an answer when this run began; and the answers that this run had stored, and how many of them the program passed. */
  readonly before: number;
  asked: number;
  passed: number;
  /** Its asking in the store's queue: `null` until it is queued, and "" where it was before and the store didn't tell its id. */
  task: string | null;
  /** How often it was claimed before, as far as is known. */
  attempts: number;
  /** Whether the provider answered anything to it, be it that it refuses its form. */
  isAnswered: boolean;
  /** Whether a call went out for it, or `null` where it didn't come to an asking. */
  isAsked: boolean | null;
  /** The word of `trial.ts` for how its last asking ended, or "". */
  code: string;
  cost: number;
  isOver: boolean;
  why: string;
};
/** Its answers as the store counts them. A store that isn't redeployed yet has an item twice that has two (`tools/canon`,
 *  migration 0006), so which items have one is asked by `answered`. */
function countOf({ answers }: Status, { test, version, way }: { test: string; version: number; way: string }) {
  const own = answers.find((one) => one.test === test && one.version === version && one.protocol === way);
  const byCode = own?.by_code ?? 0;
  return { all: own?.items ?? 0, passed: (own?.flawless ?? 0) - (own?.cleared_counted ?? 0) + byCode, unread: (own?.unread ?? 0) + byCode };
}
/** How many of a test's items are asked: ten, or the first of them, or all that its folder holds. */
const allOf = ({ folder, form }: { folder: string | null; form: FormAsked }, most = FIRST): number => (folder === null ? most : Math.min(most, form.items.length));
/** What a test needs to be asked, or nothing where it has all its answers by its own protocol. */
async function prepared(present: Test, began: Status): Promise<Wanted | null> {
  const { name: test, version } = present;
  const protocol = protocolOf(test);
  const way = await wayOf(protocol);
  const before = countOf(began, { test, version, way }).all === 0 ? 0 : (await answered({ test, version, way })).size;
  // Also where all its answers are there: they may be to a test that is asked or scored otherwise by now.
  const { form, folder } = await formOf(present);
  if (before >= allOf({ folder, form })) return null;
  // The store counts what was brought in as counted beside its own answers, and misses nothing where they are enough. Which
  // items those were nobody knows, so of a test that has too few of them all without an answer are asked.
  const brought = began.imported.find((one) => one.test === test && one.version === version && one.protocol === way && one.counts === 1)?.items ?? 0;
  if (brought > 0 && before + brought >= allOf({ folder, form }, ENOUGH) && only?.includes(test) !== true) {
    console.log(`  ${test}@${version} has ${brought} answers that were brought in as counted, and isn't asked again: --only=${test} asks it for money`);
    return null;
  }
  return { ...{ test, version, form, folder, protocol, way, before, asked: 0, passed: 0 }, ...{ task: null, attempts: 0, isAnswered: false, isAsked: null, code: "", cost: 0, isOver: false, why: "" } };
}

/** What so many items of a form need held, by how the guard reckons: `least` is all that the calls under way at one time
 *  could cost, and `full` has besides what the calls before them are likely to have cost, and as
 *  much as is lost where one item's calls bring no answer and count whole. */
function needOf({ form, protocol }: Wanted, items: number): { readonly least: number; readonly full: number } {
  const bytes = (...some: unknown[]): number => Buffer.byteLength(JSON.stringify(some));
  const one = form.items.map(({ item }) => {
    // It never reads all that it could reach: the largest are counted.
    const reached = item.held.map((passage) => bytes(passage)).sort((a, b) => b - a).slice(0, MOST_REACHED).reduce((sum, size) => sum + size, 0);
    const sent = bytes(item.told, item.asked, item.given, item.tools) + reached + (PROTOCOLS[protocol]?.words?.length ?? 0);
    return { sent: 1.1 * sent + (item.turns > 3 ? 12_000 : 4_000) + (item.page === null ? 0 : PICTURE), times: item.times, calls: item.turns > 3 ? 8 : 2 };
  });
  const [sent, times, calls] = [Math.max(...one.map((of) => of.sent)), one[0]?.times ?? 1, one[0]?.calls ?? 1];
  const costOf = (tokens: number, written: number): number => {
    const at = long !== null && tokens > long.above ? long.prices : prices;
    // Dollars for a million tokens are thousands of billionths for one.
    return 1_000 * (tokens * Math.max(Number(at.input), Number(at.cache_write), Number(at.cache_write_long)) + written * Number(at.output));
  };
  // The guard holds a token for each byte, and counts afterwards what was sent.
  const least = Math.ceil(Math.min(4, items * times) * costOf(sent, TRIAL_WRITES));
  return { least, full: Math.ceil(least + VAIN_OF_ITEM * costOf(sent, TRIAL_WRITES) + items * times * calls * costOf(sent / 3, 3_000)) };
}

/** Leaves out the tests whose old answers will do as well after a new version, for nothing. An answer that can't be taken
 *  over, since it was asked otherwise than now, keeps no test from being asked. */
async function leaveOld(tests: readonly Test[]): Promise<void> {
  const again = scoringAgain(async (form) => wanted.find(({ test }) => test === form)?.form.items ?? "it isn't asked");
  await inTurn([...wanted], AT_ONCE, async (one) => {
    const older = (await Promise.all(tests.filter(({ name, version }) => name === one.test && version < one.version).map(({ version }) => ask<{ answers: readonly Listed[] }>("answers", `${one.test}@${version}`, model ?? "", "--protocol", one.way)))).flatMap(({ answers }) => answers);
    const mine = one.before === 0 ? new Set<string>() : await answered(one);
    // Those of before the item was kept whole can't be scored again.
    const some = older.filter(({ run, item }) => /-scored-\w{8}$/.test(run) && isMeant(item) && !mine.has(item)).sort((a, b) => (a.at < b.at ? 1 : -1));
    if (some.length === 0) return;
    const said = `${one.test}@${one.version} lacks ${new Set(some.map(({ item }) => item)).size} answers that an earlier version has`;
    let why = "";
    for (const { id } of some) {
      const came = await again(JSON.parse((await ask<{ whole: string }>("read", id)).whole) as Whole);
      if (typeof came !== "string") {
        wanted.splice(wanted.indexOf(one), 1);
        not.push([one.test, `${said}. Before they are paid for again: rescore.ts --store=<path of canon.mjs> --test=${one.test} --keep, and then this again; or --anew, which asks them for money`]);
        return;
      }
      why = came;
    }
    console.log(`  ${said}, and none of them can be taken over: ${why}`);
  }, () => stopped !== null);
}

// ---------- the money and the claims ----------

let spent = 0;
let waited = 0;
let said = "";
async function pauses(why: string): Promise<void> {
  if (why !== said) console.log(`  waiting: ${why}`);
  said = why;
  await sleep(PAUSE);
  if (stopped !== null) throw new Stop(stopped);
}
/** Waits a while for what others hold. Answers no where the run has waited for that long enough. */
async function waits(why: string): Promise<boolean> {
  if (waited >= WAITS) return false;
  waited += PAUSE;
  await pauses(why);
  return true;
}
/** The ceiling for the next asking: what it needs, and never more than the guard allows, `--most` leaves, or the store has. */
async function ceiling(need: ReturnType<typeof needOf>): Promise<number> {
  const least = Math.min(need.least, FULL_TRIAL);
  const mine = Math.min(need.full, FULL_TRIAL, most - spent);
  if (mine < least) throw new Error(`the money doesn't fit: ${inDollars(most - spent)} is left of --most, and ${inDollars(least)} is needed`);
  for (;;) {
    const left = (await status()).money.providers.find((one) => one.provider === NAMED[provider]);
    if (left === undefined) throw new Stop(`Bob has set no limit for ${NAMED[provider]}`);
    if (left.remains >= least) return Math.min(mine, left.remains);
    const why = `${inDollars(left.remains)} is left of ${NAMED[provider]}'s limit, and ${inDollars(least)} is needed`;
    if (left.held === 0 || !(await waits(`${why}; ${inDollars(left.held)} is held by others`))) throw new Error(`the money doesn't fit: ${why}`);
  }
}

const release = (task: string): Promise<unknown> => ask("release", task).catch(codeOf);
const FULL = `as many ask ${NAMED[provider]} already as may at once`;
/** Claims one of the tests, or finds that others have all that are left, or says what is to be waited for. Those that were
 *  claimed least come first: a few that never come through don't keep a run from the others. */
async function look(wanted: readonly Wanted[]): Promise<Wanted | null | string> {
  const left = wanted.filter(({ isOver }) => !isOver);
  const inOrder = (all: readonly Wanted[]): Wanted[] => all.toSorted((a, b) => a.attempts - b.attempts);
  let turns = inOrder(left);
  for (let one = turns.shift(); one !== undefined; one = turns.shift()) {
    if (stopped !== null) return null;
    try {
      // By its own protocol: `missing --queue` would queue as plain what no model was asked yet, and `done` counts by it.
      one.task ??= (await ask<Task>("task", "ask", "--test", one.test, "--model", model ?? "", "--protocol", one.way)).id;
      if (one.task === "") continue;
      await ask("claim", one.task);
      return one;
    } catch (failure) {
      const code = codeOf(failure);
      // The store may have given it to this very session, whose claim then can be renewed.
      if (code === "claimed" && (failure as Refused).isRepeated && (await isRenewed(one))) return one;
      if (code === "already_queued") {
        one.task = /: (k\w+) \(/.exec((failure as Error).message)?.[1] ?? "";
        if (one.task === "") continue;
        one.attempts = (await ask<{ attempts: number }>("read", one.task)).attempts;
        turns = inOrder([...turns, one]);
      }
      else if (code === "full") return FULL;
      else if (code === "not_open") [one.isOver, one.why] = [true, "another session finished it, or its test was changed"];
      else if (code !== "claimed") throw new Stop((failure as Error).message);
    }
  }
  // A store that doesn't tell the id of what is queued: its `next` may come upon it, and what else that gives is released.
  const others = new Set<string>();
  while (left.some(({ task }) => task === "") && stopped === null) {
    const { task, queue, money } = await ask<{ task: Task | null; queue?: Queue; money?: Money }>("next", "--can", "ask");
    if (task === null) {
      const places = money?.providers.find((one) => one.provider === NAMED[provider]);
      if (places === undefined || places.remains <= 0) throw new Stop(`nothing is left of ${NAMED[provider]}'s limit`);
      const taken = queue?.find((one) => one.kind === "ask" && one.provider === NAMED[provider])?.claimed ?? 0;
      return taken >= places.at_once ? FULL : null;
    }
    const own = left.find((one) => one.test === task.test && one.version === task.version && one.way === task.protocol && task.model === model);
    if (own !== undefined) {
      own.task = task.id;
      return own;
    }
    await release(task.id);
    if (others.has(task.id)) return null;
    others.add(task.id);
  }
  return null;
}
async function claimed(wanted: readonly Wanted[]): Promise<Wanted | null> {
  for (;;) {
    const found = await look(wanted);
    if (typeof found !== "string") return found;
    if (!(await waits(found))) throw new Stop(found);
  }
}
/** Renews a claim, and answers whether this session still had it. */
const isRenewed = ({ task }: Wanted): Promise<boolean> => ask("renew", task ?? "").then(() => true, (failure) => (codeOf(failure), false));
/** Whether a test is this session's to ask: its claim is renewed, or taken anew where it ran out and nobody else has it. */
const isOurs = async (one: Wanted): Promise<boolean> => (await isRenewed(one)) || (await ask("claim", one.task ?? "").then(() => true, (failure) => (codeOf(failure), false)));
/** Keeps a claim for as long as the work on it takes. Where it is lost, what is under way is ended, and nothing more is asked. */
async function whileClaimed<Of>({ test, task }: Wanted, work: () => Promise<Of>): Promise<Of> {
  let renewed = Date.now();
  const renewing = setInterval(async () => {
    const { code, why } = await command("renew", task ?? "");
    if (code === 0) renewed = Date.now();
    else if ((code !== UNREACHED || Date.now() - renewed > LAPSES) && tellToStop()) console.log(`  the claim on ${test} is lost: ${why}`);
  }, RENEWS);
  try {
    return await work();
  } finally {
    clearInterval(renewing);
  }
}

// ---------- asking ----------

/** Where all that `trial.ts` said is kept of a test that didn't come through, and of which tests. */
const SAID = join(dirname(KEPT), isReal ? "said" : `ai-trial-said-${process.pid}`);
const saidOfTests: string[] = [];
/** What `trial.ts` came to. `code` and `why` are its own words for what kept items from coming through, or empty; `answers`
 *  is how many answers could be read, `isAsked` whether any call went out, `givenUp` which items brought no answer however often they were asked, and `tooLarge` which are larger than the account may send in a minute. */
type Came = { readonly cost: number; readonly isAsked: boolean; readonly code: string; readonly why: string; readonly answers: number; readonly givenUp: readonly number[]; readonly tooLarge: readonly number[] };
/** Runs `trial.ts` for these items under one ceiling. */
async function trial({ test, version, form, folder, way, task }: Wanted, items: readonly number[], under: number): Promise<Came> {
  // A page's picture is a material by itself, since many are too large for one.
  for (const { item } of folder === null ? [] : form.items) {
    const digest = item.page?.lines[0];
    const file = join(folder ?? "", "png", `${digest}.png`);
    if (digest === undefined || existsSync(file)) continue;
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    await ask("material", digest, "--out", file);
  }
  const args = [`--model=${model}`, `--store=${resolve(canon ?? "")}`, `--forms=${test}@${version}`, `--task=${task}`, "--each=10", `--items=${items}`, `--most=${(under / 1e9).toFixed(9)}`];
  if (way !== "plain") args.push(`--protocol=${way}`);
  if (folder !== null) args.push(`--papers=${folder}`);
  if (isReal) args.push("--real-ai");
  let said = "";
  const code = await new Promise<number>((done) => {
    // In a group of its own, so that a stop by the keyboard reaches it once, by `stop`. By the channel it knows when this
    // program is gone, and then settles and ends.
    const asking = spawn(process.execPath, ["--no-warnings", join(here, "trial.ts"), ...args], { detached: true, stdio: ["ignore", "pipe", "pipe", "ipc"], env: { ...process.env, FIRST_TESTS_KEY_ALIAS: ALIAS[provider] } });
    child = asking;
    if (stopped !== null) asking.kill("SIGTERM");
    for (const from of [asking.stdout, asking.stderr]) from?.on("data", (some) => (said += some));
    asking.on("error", (failure) => (said += `Error: ${failure.message}`));
    asking.on("close", (code) => {
      child = null;
      done(code ?? 1);
    });
  });
  const loud = said.split("\n").filter((line) => line.startsWith("!!!"));
  if (loud.length > 0) {
    console.error(loud.join("\n"));
    stop("what stands above is to be put right first");
  }
  const settled = /^the hold h\w+ is settled with \$([\d.]+)/m.exec(said)?.[1];
  // A hold that isn't settled counts whole.
  const cost = settled !== undefined ? Math.round(Number(settled) * 1e9) : / is held as h/.test(said) ? under : 0;
  const [, kind, words] = /^why \((\w+)\): (.*)$/m.exec(said) ?? [];
  const why = /^stopped by .*/m.exec(said)?.[0] ?? words ?? /Error: (.*)/.exec(said)?.[1] ?? (code === 0 ? "" : `the program that asks ended with ${code}`);
  if (why !== "" && stopped === null) {
    // What the provider said stands there, and nothing of real papers.
    saidOfTests.push(test);
    mkdirSync(SAID, { recursive: true, mode: 0o700 });
    appendFileSync(join(SAID, `${test}.txt`), said, { mode: 0o600 });
  }
  const answers = Number(/^answers that could be read: (\d+)/m.exec(said)?.[1] ?? 0);
  const isAsked = /^calls: (.*; )?\d+ (sent|failed): /m.test(said);
  const named = (what: string): readonly number[] => [...said.matchAll(new RegExp(`^${what}: \\S+-(\\d+)$`, "gm"))].map(([, n]) => Number(n));
  return { cost, isAsked, code: kind ?? "", why, answers, givenUp: named("given up"), tooLarge: named("too large") };
}
/** The items that a test still lacks, by what the store and this machine have now, or `null` where it is another session's. */
async function lackingOf(one: Wanted): Promise<{ readonly numbers: readonly number[]; readonly count: number; readonly waiting: number } | null> {
  if (!(await isOurs(one))) return null;
  const there = countOf(await status(), one).all === 0 ? new Set<string>() : await answered(one);
  // What is kept here is paid for, and will be sent.
  const waiting = [...waitingFor(one)].filter((item) => isMeant(item) && !there.has(item));
  const known = new Set([...there, ...waiting]);
  // An invented item is drawn anew each time, and its number says of what kind it is.
  const numbers = Array.from({ length: allOf(one) }, (_, n) => n).filter((n) => !known.has(`${one.test}-${n}`)).slice(0, Math.max(0, FIRST - known.size));
  return { numbers, count: there.size, waiting: waiting.length };
}
/** So many items in a row, of whatever tests, to which the provider answered nothing are enough. */
const ENOUGH_IN_VAIN = 4;
/** So many tests in a row of which nothing was asked, though they were begun: the store holds nothing, or the guard's stop is pressed. */
const ENOUGH_UNASKED = 4;
/** What holds for every other test as well, so that nothing more is asked. */
const FOR_ALL = new Set(["key_refused", "key_absent", "credit_spent", "model_unknown", "other_model"]);
/** What may hold for every other test: so many in a row that end so are enough. */
const ENOUGH_ALIKE: { readonly [code: string]: number } = { uncounted: 2, form_refused: 8 };
/** Whether an overload may be waited for: once, until an item came through again. */
let isPatient = true;
/** Asks a claimed test what it lacks: one item, and the rest once that came through. An item that brings no answer, or
 *  whose request the provider refuses, is passed over, and another is tried first in its place. Answers how many were tried where the provider answered nothing at all, and
 *  else 0. */
async function work(one: Wanted): Promise<number> {
  /** Those that were passed over, and why. */
  const over = new Map<number, string>();
  const passedOver = (): string => `passed over: ${[...over.keys()].map((n) => `${one.test}-${n}`).join(", ")}: ${[...over.values()][0]}`;
  let isFirst = true;
  let tries = 0;
  /** Those of the last asking that were too large for the account: asked again they would be cut alike, and paid for again. */
  let large: readonly number[] = [];
  for (;;) {
    for (const n of large) if (!over.has(n)) over.set(n, "the request is larger than the provider lets this account send in a minute");
    const lacks = await lackingOf(one);
    if (lacks === null) {
      one.why = `${one.why === "" ? "" : `${one.why}; and `}another session has it by now, or its test was changed`;
      return 0;
    }
    const left = lacks.numbers.filter((n) => !over.has(n));
    const items = isFirst ? left.slice(0, 1) : left;
    if (items.length === 0 || stopped !== null) {
      // The store refuses that where the test hasn't its ten.
      if (lacks.count >= FIRST) await ask("done", one.task ?? "").catch(codeOf);
      else if (lacks.waiting > 0 && one.why === "") one.why = `${lacks.waiting} answers of an earlier run are still to be sent`;
      else if (over.size > 0) one.why = passedOver();
      else if (one.why === "" && stopped === null) one.why = `its folder holds only ${one.form.items.length} items`;
      return one.isAnswered ? 0 : over.size;
    }
    const under = await ceiling(needOf(one, items.length));
    // It may have waited, or this machine slept, for longer than a claim holds: then what is lacking is looked at anew.
    if (!(await isRenewed(one))) continue;
    const before = countOf(await status(), one);
    const { cost, isAsked, code, why, answers, givenUp, tooLarge } = await trial(one, items, under);
    one.cost += cost;
    spent += cost;
    large = tooLarge;
    one.code = code;
    one.isAsked ||= isAsked;
    // Another session was quicker to hold what was left.
    if (/\(over_limit\)/.test(why) && ++tries < 4 && stopped === null) continue;
    const now = countOf(await status(), one);
    const came = now.all - before.all;
    // A provider that refuses what is asked is there.
    const isRefusal = code === "form_refused" || code === "account_limit";
    one.isAnswered ||= answers + came > 0 || isRefusal || tooLarge.length > 0;
    isPatient ||= came > 0;
    // Ended for its claim alone: whether that is lost is seen above.
    if (came === 0 && /^stopped by |claim on the test is lost/.test(why) && ++tries < 4 && stopped === null) continue;
    one.asked += came;
    one.passed += now.passed - before.passed;
    one.why = came < items.length ? why || "an item didn't come through" : "";
    if (FOR_ALL.has(code)) throw new Stop(why);
    const cause = why.replace(/; (given up after|namely) .*/, "");
    for (const n of givenUp) over.set(n, cause);
    // Of several that were asked at once nobody knows which was refused.
    const isRefused = isFirst && came === 0 && isRefusal;
    if (isRefused) over.set(items[0] ?? 0, cause);
    // One item that is refused says nothing of the next test, for which the run would be ended.
    if (code === "form_refused" && (came > 0 || over.size < 2)) one.code = "";
    // The calls of an item are over in seconds, and a provider is overloaded for longer. The same test is then tried again.
    if ((code === "too_fast" || code === "silent" || (givenUp.length > 0 && /status 5\d\d/.test(why))) && isPatient && stopped === null) {
      isPatient = false;
      for (let turn = 0; turn < 2; turn++) await pauses(`${one.test}: ${cause}`);
      continue;
    }
    // One item says nothing of the others. Where two brought no answer the test is left.
    if (isFirst && (givenUp.length > 0 || isRefused) && over.size < 2 && stopped === null) continue;
    if (came === 0 && over.size > 0 && !isRefused) one.why = passedOver();
    if (came === 0) return one.isAnswered || !one.isAsked || stopped !== null ? 0 : ENOUGH_IN_VAIN / 2;
    // The rest is asked once. What it still lacks then waits for another run.
    if (!isFirst && one.why !== "" && givenUp.length < items.length - came) return 0;
    isFirst = false;
  }
}
/** What the store refuses, and what names nobody who asked: that is sent by hand, and its item isn't asked for again. */
const [REFUSED, NAMELESS] = [join(KEPT, "refused"), join(KEPT, "without-asker")];
/** Puts a kept answer out of the way, with the reason beside it, and tells who asked for it. */
function setAside(file: string, why: string, aside = REFUSED): void {
  const by = askerOf(file);
  mkdirSync(aside, { recursive: true, mode: 0o700 });
  const to = join(aside, basename(file));
  for (const end of [".json", ".whole.json"]) if (existsSync(file + end)) renameSync(file + end, to + end);
  writeFileSync(`${to}.why`, `${why}\n`);
  refused.push(to);
  console.error(`!!! an answer of an earlier run, ${by === null ? "which doesn't say who asked" : `asked by ${by}`}, is set aside as ${to}: ${why}`);
}
const refused: string[] = [];
/** The answers kept on this machine, each by its path without an ending. */
const keptFiles = (folder = KEPT): readonly string[] =>
  existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".json") && !name.endsWith(".whole.json")).map((name) => join(folder, name.slice(0, -5))) : [];
/** The items of a test whose answers wait here to be sent. */
function waitingFor({ test, version, way }: Wanted): ReadonlySet<string> {
  return new Set(
    [...keptFiles(), ...keptFiles(NAMELESS)].flatMap((file) => {
      try {
        const one = JSON.parse(readFileSync(`${file}.json`, "utf8"));
        return one.test === `${test}@${version}` && one.model === model && one.protocol === way ? [one.item as string] : [];
      } catch {
        // It is gone by now, or was cut off as it was written; `sendKept` sees to it.
        return [];
      }
    }),
  );
}
/** The program that keeps an answer, by what stands in it, or `null` where that isn't told or it is gone by now. */
function keeperOf(file: string): { readonly pid: number; readonly born: string | null } | null {
  try {
    const { pid, born } = JSON.parse(readFileSync(`${file}.json`, "utf8"));
    return typeof pid === "number" ? { pid, born } : null;
  } catch {
    return null;
  }
}
/** The session that asked for a kept answer, which stays its own whoever sends it, or `null` where that isn't told. */
function askerOf(file: string): string | null {
  try {
    const { by } = JSON.parse(readFileSync(`${file}.json`, "utf8"));
    return typeof by === "string" && by.trim() !== "" ? by : null;
  } catch {
    return null;
  }
}
/** Whether a kept answer is of a run that goes on, and sends it itself. */
function isAnothers(file: string): boolean {
  const keeper = keeperOf(file);
  return keeper !== null && runsOn(keeper);
}
/** What the store says of an answer that it will never take. */
const OF_THE_ANSWER = /\((?:no_such_test|no_words|no_such_protocol|answer_exists|holds_a_key|bad_input|too_large)\)$/;
/** Why a kept answer can't be sent, where its own files are broken. */
function brokenOf(file: string): string | null {
  try {
    JSON.parse(readFileSync(`${file}.json`, "utf8"));
    readFileSync(`${file}.whole.json`);
    return null;
  } catch (failure) {
    // Another program sent it a moment ago.
    if (!existsSync(`${file}.json`)) return null;
    return `its own files are broken: ${failure instanceof Error ? failure.message : "unknown"}`;
  }
}
/** Sends what an earlier run was cut off from sending. Asked again, those items would be paid for and stored twice. */
async function sendKept(): Promise<void> {
  if (!existsSync(KEPT)) return;
  const isOld = (file: string) => Date.now() - (statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > OLD;
  for (const file of keptFiles()) {
    if (isAnothers(file) || (keeperOf(file) === null && !isOld(`${file}.json`))) continue;
    const broken = brokenOf(file);
    if (broken !== null) {
      setAside(file, broken);
      continue;
    }
    const asker = askerOf(file);
    if (asker === null) {
      // Another program sent it a moment ago.
      if (!existsSync(`${file}.json`)) continue;
      // Sent from here it would be this session's, which then couldn't clear it, and the one that asked could.
      const to = join(NAMELESS, basename(file));
      setAside(file, `send it by hand in the name of the session that asked: canon ai-tests answer ${to}.json ${to}.whole.json --by <that session>`, NAMELESS);
      continue;
    }
    const { code, why } = await command("answer", `${file}.json`, `${file}.whole.json`, "--by", asker);
    if (code === 0) {
      for (const end of [".json", ".whole.json"]) rmSync(file + end, { force: true });
      console.log(`  an answer of an earlier run is now in the store: ${file}`);
    } else if (!existsSync(`${file}.json`)) continue; // Another program sent it meanwhile.
    else if (OF_THE_ANSWER.test(why)) setAside(file, `the store refuses it: ${why}`);
    // Any other reason is of the store or of this session, as where it isn't signed in, and passes.
    else throw new Stop(`${file}.json, an answer of an earlier run, waits to be sent: ${why}`);
  }
  // One that was cut off while it was written down has no word of its test.
  for (const name of readdirSync(KEPT)) if (name.endsWith(".whole.json") && !existsSync(join(KEPT, name.replace(".whole", ""))) && isOld(join(KEPT, name))) setAside(join(KEPT, name.slice(0, -11)), "nothing beside it says what test it is of");
}

// ---------- the whole of it ----------

const row = (cells: readonly string[], wide: readonly number[]): string => cells.map((cell, n) => cell.padEnd(wide[n] ?? 0)).join("  ").trimEnd();
function print(rows: readonly (readonly string[])[]): void {
  const wide = (rows[0] ?? []).map((_, n) => Math.max(...rows.map((cells) => cells[n]?.length ?? 0)));
  for (const cells of rows) console.log(row(cells, wide));
}
/** What this machine lacks for a real call, each by its name. No key is among them: none is ever here. */
async function lacking(): Promise<readonly string[]> {
  const { code, out, why } = await command("ready", "--json");
  const lacks: string[] = code === 0 ? [] : out === "" ? [why] : JSON.parse(out).lacks;
  if (!existsSync(join(here, "ledger/real.jsonl"))) lacks.push("the guard's ledger: node --no-warnings tools/ai-first-tests/run.ts --new-ledger, once on a new machine");
  return lacks;
}
const wanted: Wanted[] = [];
/** Tests that aren't asked at all, and why. */
const not: (readonly [string, string])[] = [];
/** Those that were set aside in the store, with what its note says. */
const aside: (readonly [string, string])[] = [];
let complete = 0;
try {
  const lacks = isReal && !isDry ? await lacking() : [];
  if (lacks.length > 0) throw new Stop(`this account isn't ready:\n  ${lacks.join("\n  ")}`);
  if (!isDry) await sendKept();

  const tests = await ask<readonly Test[]>("test");
  for (const name of only ?? []) if (!tests.some((test) => test.name === name)) throw new Stop(`the store has no test ${name}`);
  const present = presentOf(tests).filter(({ name }) => only?.includes(name) ?? true);
  const setAsides = new Map((await ask<{ missing: readonly Missing[] }>("missing", model, "--all")).missing.flatMap(({ test, set_aside: why }) => (why === null ? [] : [[test, why] as const])));
  for (const name of only ?? []) if (!present.some((test) => test.name === name)) not.push([name, "it is retired"]);
  const drafts = given.includes("--drafts") ? [] : present.filter(({ state }) => state === "draft");
  for (const { name } of drafts) not.push([name, "a draft, which waits for its confirming: with --drafts it is asked all the same"]);
  if (!isDry) await settleLeft(command, HOLDS);
  const began = await status();
  await inTurn(present.filter((one) => !drafts.includes(one)), AT_ONCE, async (one) => {
    const why = setAsides.get(one.name);
    if (why !== undefined) return void aside.push([one.name, why.split("\n")[0] ?? ""]);
    try {
      // The store's own list of what is missing counts the answers by whatever protocol has most of them.
      const found = await prepared(one, began);
      if (found === null) complete += 1;
      else wanted.push(found);
    } catch (failure) {
      if (failure instanceof Stop) throw failure;
      if (failure instanceof Refused && failure.code === "") throw failure;
      not.push([one.name, failure instanceof Error ? (failure.message.split("\n")[0] ?? "") : "unknown"]);
    }
  }, () => stopped !== null);
  if (!given.includes("--anew")) await leaveOld(tests);
  // In the order of `--only`. Else those that lack only what brought no answer before come last.
  wanted.sort((a, b) => (only === undefined ? 0 : only.indexOf(a.test) - only.indexOf(b.test)) || a.before - b.before || (a.test < b.test ? -1 : 1));
  console.log(`${model}, ${isReal ? "asked for money" : "a stand-in"}: ${wanted.length} tests to ask, ${not.length} that can't be, ${complete} that have all their answers`);

  sayOtherwise(await scoredOtherwise(ask, present.filter(({ name, version }) => began.answers.some((one) => one.test === name && one.version === version)), [model]));

  if (isDry) {
    const rows = wanted.map((one) => {
      const lacks = allOf(one) - one.before;
      const most = [1, lacks - 1].reduce((sum, items) => sum + (items > 0 ? Math.min(needOf(one, items).full, FULL_TRIAL) : 0), 0);
      const cost = [...began.answers, ...began.imported].find(({ test, cost }) => test === one.test && cost !== null)?.cost ?? null;
      return { one, lacks, most, likely: cost === null ? null : cost * lacks };
    });
    print([["test", "protocol", "to ask", "at most", "likely"], ...rows.map(({ one, lacks, most, likely }) => [`${one.test}@${one.version}`, one.way, `${lacks}`, inDollars(most), likely === null ? "" : inDollars(likely)])]);
    const sum = (of: (row: (typeof rows)[number]) => number): number => rows.reduce((all, row) => all + of(row), 0);
    const known = rows.filter(({ likely }) => likely !== null);
    console.log(`${sum(({ lacks }) => lacks)} items of ${rows.length} tests: ${inDollars(sum(({ most }) => most))} at the most, ${inDollars(sum(({ likely }) => likely ?? 0))} likely for the ${known.length} tests whose cost the store knows, as the provider states it: the guard counts up to twice that`);
    console.log(`left of ${NAMED[provider]}'s limit: ${inDollars(began.money.providers.find((one) => one.provider === NAMED[provider])?.remains ?? 0)}. Nothing was asked, queued, held or stored.`);
  } else {
    let [inVain, unasked, alike, last] = [0, 0, 0, ""];
    while (stopped === null) {
      await sendKept();
      const one = await claimed(wanted);
      if (one === null) break;
      let tried = 0;
      try {
        tried = await whileClaimed(one, () => work(one));
      } catch (failure) {
        one.why = failure instanceof Error ? failure.message : "unknown";
        // Else nothing was asked, which says nothing of the next.
        if (failure instanceof Stop) throw failure;
      } finally {
        one.isOver = true;
        // Done already, where it has its ten.
        await release(one.task ?? "");
      }
      console.log(`  ${one.test}@${one.version}: ${inDollars(one.cost)}${one.why === "" ? "" : `; ${one.why}`}`);
      // One of which nothing was asked says nothing of the provider.
      inVain = one.isAnswered ? 0 : inVain + tried;
      if (one.isAsked !== null) unasked = one.isAsked ? 0 : unasked + 1;
      if (unasked >= ENOUGH_UNASKED) throw new Stop(`nothing was asked of ${unasked} tests in a row: ${one.why}`);
      if (one.cost > 0) [alike, last] = [one.code === last ? alike + 1 : 1, one.code];
      if (inVain >= ENOUGH_IN_VAIN) throw new Stop(`the provider answered nothing to several items in a row: ${one.why}`);
      if (alike >= (ENOUGH_ALIKE[last] ?? Number.POSITIVE_INFINITY)) throw new Stop(`${alike} tests in a row ended alike: ${one.why}`);
    }
    // Those that were too new to be sent at the beginning.
    for (const until = Date.now() + 2 * OLD; keptFiles().some((file) => !isAnothers(file)) && Date.now() < until && stopped === null; ) {
      await sleep(OLD / 10);
      await sendKept();
    }
  }
} catch (failure) {
  stopped ??= failure instanceof Error ? failure.message : "unknown";
  if (failure instanceof Refused && failure.code === "no_such_model") stopped = `${stopped}: ai-tests import tools/ai-first-tests/map`;
  if (!(failure instanceof Stop) && !(failure instanceof Refused)) console.error(failure);
  process.exitCode ||= 1;
}

try {
  if (!isDry && wanted.length > 0) {
    const now = await status();
    const there = new Map<Wanted, number>();
    await inTurn(wanted, AT_ONCE, async (one) => void there.set(one, countOf(now, one).all === 0 ? 0 : (await answered(one)).size));
    const rows = wanted.toSorted((a, b) => (a.test < b.test ? -1 : 1)).map((one) => {
      const all = there.get(one) ?? 0;
      const why = all >= FIRST ? (one.asked === 0 ? "they were asked before, or by another session" : "") : `${FIRST - all} missing: ${one.why || (one.isOver ? "stopped" : stopped !== null ? "not reached" : one.task === "" ? "it was queued before, and the store gave others first: start this again" : "another session has it")}`;
      return { asked: one.asked, passed: one.passed, one, why, isLacking: all < allOf(one) };
    });
    if (rows.some(({ isLacking }) => isLacking)) process.exitCode ||= INCOMPLETE;
    print([["test", "asked", "passed", "failed", "to read", "spent", "still waits"], ...rows.map(({ asked, passed, one, why }) => [`${one.test}@${one.version}`, `${asked}`, `${passed}`, `${asked - passed}`, `${countOf(now, one).unread}`, inDollars(one.cost), why])]);
    const [asked, passed] = [rows.reduce((sum, one) => sum + one.asked, 0), rows.reduce((sum, one) => sum + one.passed, 0)];
    console.log(`${asked} answers stored, ${passed} passed by the program, ${asked - passed} failed, ${inDollars(spent)} spent; ${rows.filter(({ isLacking }) => isLacking).length} tests still wait`);
    const unread = wanted.map((one) => countOf(now, one).unread).filter((answers) => answers > 0);
    console.log(`To be read: ${unread.reduce((sum, one) => sum + one, 0)} answers of ${unread.length} tests, those that fell short and those with sentences that code can't judge. Until then the latter are passed by the program alone, and not flawless.`);
  }
  if (!isDry) {
    if ((await settleLeft(command, HOLDS)) > 0) process.exitCode ||= INCOMPLETE;
    for (const { id, provider: of, amount, by, at } of (await status()).money.open_holds)
      if (of === NAMED[provider]) console.log(`still held: ${id}, ${inDollars(amount)} by ${by} since ${at}. Where that run is gone: canon ai-tests settle ${id} <what it cost>, by that same session (README.md)`);
  }
} catch (failure) {
  // What was asked and spent is told all the same.
  process.exitCode ||= 1;
  console.error(`the end can't be told from the store (${failure instanceof Error ? failure.message : "unknown"}); by this program's own count ${inDollars(spent)} was spent: ${wanted.filter(({ cost }) => cost > 0).map(({ test, cost }) => `${test} ${inDollars(cost)}`).join(", ") || "nothing"}`);
}
if (not.length + refused.length + aside.length > 0) process.exitCode ||= INCOMPLETE;
for (const [test, why] of aside.sort(([a], [b]) => (a < b ? -1 : 1))) console.log(`set aside: ${test}: ${why}`);
for (const [why, tests] of Map.groupBy(not.sort(([a], [b]) => (a < b ? -1 : 1)), ([, why]) => why)) console.log(`not asked: ${tests.map(([test]) => test).join(", ")}: ${why}`);
if (saidOfTests.length > 0) console.log(`all that trial.ts said of ${[...new Set(saidOfTests)].join(", ")}: ${SAID}`);
if (refused.length > 0) console.log(`${refused.length} answers of earlier runs were set aside and stand in ${[...new Set(refused.map(dirname))].join(" and ")}, each with the reason. Their money was settled when they were asked.`);
if (stopped !== null) console.log(`stopped: ${stopped}`);
rmSync(scratch, { recursive: true, force: true });
