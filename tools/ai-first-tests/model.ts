// The workflow for one model: asks it every test that has no ten answers of it in the tests' store, and stores what it says.
// Several sessions may run it at once, on as many accounts: a test is claimed before it is asked, so they share the tests.
//   node --no-warnings tools/ai-first-tests/model.ts --model=<id> --store=<path of canon.mjs>
//     --most=<dollars for the whole of it> [--drafts] [--only=<test,test>] [--dry]
// It asks the real model, for money, unless `CANON_DB` names a store on this machine: then a stand-in answers.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { PROTOCOLS } from "./protocols.ts";
import { FULL_TRIAL, inDollars, lowered, modelOf, PICTURE, type Provider, TRIAL_WRITES } from "./settings.ts";
import { commandOf, NAMED } from "./store.ts";
import { type FormAsked, inventedForms, paperForms } from "./test-file.ts";

const here = dirname(fileURLToPath(import.meta.url));
/** How many answers the store wants of a test. */
const ENOUGH = 10;
const AT_ONCE = 8;
/** So many of the passages that an item can reach are reckoned as read at once. */
const MOST_REACHED = 8;
const ALIAS: { readonly [P in Provider]: string } = { openai: "first-tests", anthropic: "default", "google-ai-studio": "default" };

const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(drafts|dry|(model|store|only|most)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const names = given.map((one) => one.split("=")[0]);
if (new Set(names).size !== names.length) throw new Error("an option is given twice, and one would be passed over");
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const [model, canon, only, isDry] = [option("model"), option("store"), option("only")?.split(","), given.includes("--dry")];
if (model === undefined || canon === undefined) throw new Error("give --model=<id> and --store=<path of canon.mjs>");
const { provider, prices, long } = modelOf(model);
const most = lowered(Number.POSITIVE_INFINITY, option("most"));
const isReal = !process.env.CANON_DB;
if (isReal && !isDry && most === Number.POSITIVE_INFINITY) throw new Error("it asks for money: give the most that all of it may cost, --most=<dollars>");
/** How long is waited for a place or for money that others hold: between two looks, and in the whole run. */
const [PAUSE, WAITS] = isReal ? [30_000, 30 * 60_000] : [200, 5_000];
/** A claim holds for twenty minutes. */
const [RENEWS, LAPSES] = [5 * 60_000, 15 * 60_000];
/** Where `trial.ts` keeps an answer until the store has it. */
const KEPT = isReal ? join(here, "ledger/to-store") : join(tmpdir(), "ai-trial-to-store");
process.env.NODE_USE_ENV_PROXY ??= "1";
if (isReal && process.env.CLOUDFLARE_ACCOUNT_ID) process.env.FIRST_TESTS_ACCOUNT ??= process.env.CLOUDFLARE_ACCOUNT_ID;

// ---------- the store ----------

type Money = {
  readonly providers: readonly { readonly provider: string; readonly remains: number; readonly held: number; readonly at_once: number }[];
  readonly open_holds: readonly { readonly id: string; readonly provider: string; readonly amount: number; readonly by: string; readonly at: string }[];
};
type Queue = readonly { readonly kind: string; readonly provider: string; readonly claimed: number | null }[];
/** `cost`: of one item, by the mean of them. */
type Group = { readonly test: string; readonly version: number; readonly protocol: string; readonly items: number; readonly flawless: number; readonly unread: number; readonly cost: number | null };
type Status = { readonly answers: readonly Group[]; readonly imported: readonly Group[]; readonly queue: Queue; readonly money: Money };
type Task = { readonly id: string; readonly kind: string; readonly test: string; readonly version: number; readonly model: string; readonly protocol: string };
type Test = { readonly name: string; readonly version: number; readonly state: string; readonly digest: string };
type Missing = { readonly test: string; readonly version: number; readonly state: string; readonly set_aside: string | null };

/** What the store refused, by its own word for it. */
class Refused extends Error {
  readonly code: string;
  constructor(why: string) {
    super(why);
    this.code = /\((\w+)\)$/.exec(why)?.[1] ?? "";
  }
}
/** Why nothing more is asked at all. */
class Stop extends Error {}
const codeOf = (failure: unknown): string => {
  if (failure instanceof Refused) return failure.code;
  throw failure;
};
const command = commandOf(resolve(canon));
async function ask<Answer>(...args: string[]): Promise<Answer> {
  for (let tries = 1; ; tries++) {
    const { code, out, why } = await command(...args, "--json");
    if (code === 0) return JSON.parse(out || "null");
    if (code !== 3) throw new Refused(why);
    if (tries === 3) throw new Stop(why);
    await sleep(PAUSE / 10);
  }
}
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
/** Lets nothing more begin. What is being asked settles its own hold, once it is told (`store.ts`). */
function stop(why: string): void {
  if (stopped !== null) return;
  stopped = why;
  child?.kill("SIGTERM");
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
/** Writes a material's files out, {path: text}, into a folder of their own. A folder of items without texts gets the ones
 *  that the material holds for all. */
function unpack(held: string, name: string): string {
  const into = join(scratch, name);
  if (!relative(realpathSync(join(here, "../..")), realpathSync(scratch)).startsWith("..")) throw new Error("papers are never written into the repository");
  const files: unknown = JSON.parse(held);
  if (typeof files !== "object" || files === null) throw new Error("the material isn't {path: text}");
  const written: string[] = [];
  for (const [path, text] of Object.entries(files)) {
    const to = resolve(into, path);
    if (isAbsolute(path) || !to.startsWith(into + sep) || typeof text !== "string") throw new Error(`the material has a path that isn't its own: ${path}`);
    mkdirSync(dirname(to), { recursive: true, mode: 0o700 });
    writeFileSync(to, text, { flag: "wx", mode: 0o600 });
    written.push(to);
  }
  const texts = join(into, "text");
  for (const folder of itemsIn(into)) if (existsSync(texts) && !existsSync(join(folder, "text"))) symlinkSync(relative(folder, texts), join(folder, "text"));
  return into;
}
const itemsIn = (into: string): readonly string[] =>
  readdirSync(into, { recursive: true, encoding: "utf8" }).filter((path) => path.split(sep).at(-1) === "items.json").map((path) => dirname(join(into, path)));

/** What is asked for once is kept, so that a material of many tests is fetched and read once. */
function once<Value>(make: (key: string) => Promise<Value>): (key: string) => Promise<Value> {
  const made = new Map<string, Promise<Value>>();
  return (key) => {
    const known = made.get(key) ?? make(key);
    made.set(key, known);
    return known;
  };
}
async function fetched(digest: string): Promise<string> {
  const file = join(scratch, `file-${digest}`);
  await ask("material", digest, "--out", file);
  return readFileSync(file, "utf8");
}
type Asked = { readonly folder: string | null; readonly forms: ReadonlyMap<string, FormAsked> };
/** Every folder of a material that holds items, with its forms. */
const papersOf = once(async (digest): Promise<readonly Asked[]> => itemsIn(unpack(await fetched(digest), digest)).map((folder) => ({ folder, forms: paperForms(folder) })));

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
  const protocol = PROTOCOLS[name];
  if (protocol === undefined) throw new Error(`map/protocols.csv names ${name}, which protocols.ts doesn't have`);
  const { words = "", ...settings } = protocol;
  const said = [words, ...(Object.keys(settings).length > 0 ? [`Settings: ${JSON.stringify(settings)}`] : [])].join("\n\n").trim();
  const present = async () => (await ask<readonly { name: string; version: number; words: string }[]>("protocol")).filter((one) => one.name === name).sort((a, b) => b.version - a.version)[0];
  let known = await present();
  if (known?.words !== said) {
    if (isDry) return `${name}, to be stored`;
    const file = join(scratch, `protocol-${name}`);
    writeFileSync(file, said);
    // Another session may have put it there a moment ago.
    await ask("protocol", name, file).catch((failure) => codeOf(failure) === "unchanged" || Promise.reject(failure));
    known = await present();
  }
  if (known?.words !== said) throw new Error(`the store's present ${name} has other words than protocols.ts: bring this checkout up to date`);
  return `${name}@${known.version}`;
});

/** A test that is to be asked, and what came of it. */
type Wanted = {
  readonly test: string;
  readonly version: number;
  readonly form: FormAsked;
  readonly folder: string | null;
  readonly protocol: string;
  readonly way: string;
  /** Its answers when it was claimed, and how many of them the program passed. */
  before: number;
  passed: number;
  /** Its asking in the store's queue: `null` until it is queued, and "" where another session did that, whose id isn't told. */
  task: string | null;
  cost: number;
  isOver: boolean;
  why: string;
};
function countOf({ answers }: Status, { test, version, way }: { test: string; version: number; way: string }) {
  const own = answers.find((one) => one.test === test && one.version === version && one.protocol === way);
  return { all: own?.items ?? 0, passed: own?.flawless ?? 0, unread: own?.unread ?? 0 };
}
/** How many of a test's items are asked: ten, or all that its folder holds. */
const allOf = ({ folder, form }: { folder: string | null; form: FormAsked }): number => (folder === null ? ENOUGH : Math.min(ENOUGH, form.items.length));
let invented: ReadonlyMap<string, FormAsked> | null = null;
async function prepared({ test, version, set_aside }: Missing, digest: string, began: Status): Promise<Wanted> {
  if (set_aside !== null) throw new Error(`set aside: ${set_aside}`);
  if (digest === "") throw new Error("its words aren't in the store");
  const words = await fetched(digest);
  const material = /store's material ([0-9a-f]{64})/.exec(words)?.[1];
  const all: readonly Asked[] = material === undefined ? [{ folder: null, forms: (invented ??= inventedForms()) }] : await papersOf(material);
  const found = all.find(({ forms }) => forms.has(test));
  const form = found?.forms.get(test);
  if (found === undefined || form === undefined) throw new Error("this program has no such form: bring this checkout up to date");
  if (!words.includes(form.mark)) throw new Error("the store's words are of another question or scoring than this program's");
  const protocol = protocolOf(test);
  const way = await wayOf(protocol);
  const { all: before, passed } = countOf(began, { test, version, way });
  if (before >= allOf({ folder: found.folder, form })) throw new Error(`its folder holds only ${form.items.length} items, and all are asked`);
  return { ...{ test, version, form, folder: found.folder, protocol, way, before, passed }, ...{ task: null, cost: 0, isOver: false, why: "" } };
}

/** What so many items of a form need held, by how the guard reckons: `least` is all that the calls under way at one time
 *  could cost, and `full` has besides what the calls before them are likely to have cost. */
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
  return { least, full: Math.ceil(least + items * times * calls * costOf(sent / 3, 3_000)) };
}

// ---------- the money and the claims ----------

let spent = 0;
let waited = 0;
let said = "";
/** Waits a while for what others hold. Answers no where the run has waited long enough. */
async function waits(why: string): Promise<boolean> {
  if (waited >= WAITS) return false;
  if (why !== said) console.log(`  waiting: ${why}`);
  said = why;
  waited += PAUSE;
  await sleep(PAUSE);
  if (stopped !== null) throw new Stop(stopped);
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
/** Claims one of the tests, or finds that others have all that are left, or says what is to be waited for. */
async function look(wanted: readonly Wanted[]): Promise<Wanted | null | string> {
  const left = wanted.filter(({ isOver }) => !isOver);
  for (const one of left) {
    if (stopped !== null) return null;
    try {
      // By its own protocol: `missing --queue` would queue as plain what no model was asked yet, and `done` counts by it.
      one.task ??= (await ask<Task>("task", "ask", "--test", one.test, "--model", model ?? "", "--protocol", one.way)).id;
      if (one.task === "") continue;
      await ask("claim", one.task);
      return one;
    } catch (failure) {
      const code = codeOf(failure);
      if (code === "already_queued") one.task = "";
      else if (code === "full") return FULL;
      else if (code === "not_open") [one.isOver, one.why] = [true, "another session finished it, or its test was changed"];
      else if (code !== "claimed") throw new Stop((failure as Error).message);
    }
  }
  // One that another session queued is come upon by the store's `next`, and what else that gives is released again.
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
/** Keeps a claim for as long as the work on it takes. */
async function whileClaimed<Of>({ test, task }: Wanted, work: () => Promise<Of>): Promise<Of> {
  let renewed = Date.now();
  const renewing = setInterval(async () => {
    const { code, why } = await command("renew", task ?? "");
    // It is done, or what is asked has a new version: what is under way is ended as ever.
    if (code === 0 || /\(not_open\)$/.test(why)) renewed = Date.now();
    else if (code !== 3 || Date.now() - renewed > LAPSES) stop(`the claim on ${test} is lost: ${why}`);
  }, RENEWS);
  try {
    return await work();
  } finally {
    clearInterval(renewing);
  }
}

// ---------- asking ----------

/** Runs `trial.ts` for these items under one ceiling, and answers why it stopped, or nothing. */
async function trial({ test, form, folder, protocol }: Wanted, items: readonly number[], under: number): Promise<{ readonly cost: number; readonly why: string }> {
  // A page's picture is a material by itself, since many are too large for one.
  for (const { item } of folder === null ? [] : form.items) {
    const digest = item.page?.lines[0];
    const file = join(folder ?? "", "png", `${digest}.png`);
    if (digest === undefined || existsSync(file)) continue;
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    await ask("material", digest, "--out", file);
  }
  const args = [`--model=${model}`, `--store=${resolve(canon ?? "")}`, `--forms=${test}`, "--each=10", `--items=${items}`, `--most=${(under / 1e9).toFixed(9)}`];
  if (protocol !== "plain") args.push(`--protocol=${protocol}`);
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
    stop("the store lacks what stands above, which is to be put right first");
  }
  const settled = /is settled with \$([\d.]+)/.exec(said)?.[1];
  // A hold that isn't settled counts whole.
  const cost = settled !== undefined ? Math.round(Number(settled) * 1e9) : / is held as h/.test(said) ? under : 0;
  const why = /^stopped: .*/m.exec(said)?.[0] ?? /Error: (.*)/.exec(said)?.[1] ?? /not whole: .*/.exec(said)?.[0] ?? (code === 0 ? "" : `the program that asks ended with ${code}`);
  return { cost, why };
}
/** Which items of a test have an answer, whoever asked them. The store lists answers for a task to read them alone. */
async function answered({ test, way }: Wanted): Promise<ReadonlySet<string>> {
  const file = join(scratch, "subject");
  writeFileSync(file, `The answers of ${new Date().toISOString()}, listed to ask only the items that have none.`);
  const { id } = await ask<Task>("task", "read", file, "--test", test, "--model", model ?? "", "--protocol", way);
  const { answers } = await ask<{ answers: readonly { item: string }[] }>("read", id);
  // It is done where no fault is unread. Else it stays, as a task like any other to read them.
  await ask("claim", id).then(() => ask("done", id)).catch((failure) => (codeOf(failure), release(id)));
  return new Set(answers.map(({ item }) => item));
}
/** Asks a claimed test what it lacks: one item, and the rest once that came through. Answers whether the first did. */
async function work(one: Wanted): Promise<boolean> {
  const now = countOf(await status(), one);
  [one.before, one.passed] = [now.all, now.passed];
  let count = now.all;
  const known = count === 0 ? new Set<string>() : await answered(one);
  // An invented item is drawn anew each time, and its number says of what kind it is.
  const numbers = Array.from({ length: allOf(one) }, (_, n) => n).filter((n) => !known.has(`${one.test}-${n}`)).slice(0, Math.max(0, ENOUGH - count));
  for (const [round, items] of [numbers.slice(0, 1), numbers.slice(1)].entries()) {
    if (items.length === 0 || stopped !== null) continue;
    const asked = async () => trial(one, items, await ceiling(needOf(one, items.length)));
    let { cost, why } = await asked();
    // Another session was quicker to hold what was left.
    for (let tries = 0; tries < 3 && stopped === null && /\(over_limit\)/.test(why); tries++) ({ cost, why } = await asked());
    one.cost += cost;
    spent += cost;
    const came = countOf(await status(), one).all;
    one.why = came - count < items.length ? why || "an item didn't come through" : "";
    if (came === count) return round > 0 || stopped !== null;
    count = came;
  }
  if (count >= ENOUGH) await ask("done", one.task ?? "");
  else if (one.why === "" && stopped === null) one.why = `its folder holds only ${one.form.items.length} items`;
  return true;
}
/** Sends what an earlier run was cut off from sending. Asked again, those items would be paid for and stored twice. */
async function sendKept(): Promise<void> {
  if (!existsSync(KEPT)) return;
  // One of the last minutes may be on its way from another run.
  const isOld = (file: string) => Date.now() - (statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > 2 * 60_000;
  const files = readdirSync(KEPT).filter((name) => name.endsWith(".json") && !name.endsWith(".whole.json")).map((name) => join(KEPT, name.slice(0, -5)));
  for (const file of files.filter((one) => isOld(`${one}.json`))) {
    const { code, why } = await command("answer", `${file}.json`, `${file}.whole.json`);
    if (code !== 0) throw new Stop(`the store doesn't take ${file}.json, an answer of an earlier run, which is to be put right first: ${why}`);
    for (const end of [".json", ".whole.json"]) rmSync(file + end, { force: true });
    console.log(`  an answer of an earlier run is now in the store: ${file}`);
  }
}

// ---------- the whole of it ----------

const row = (cells: readonly string[], wide: readonly number[]): string => cells.map((cell, n) => cell.padEnd(wide[n] ?? 0)).join("  ").trimEnd();
function print(rows: readonly (readonly string[])[]): void {
  const wide = (rows[0] ?? []).map((_, n) => Math.max(...rows.map((cells) => cells[n]?.length ?? 0)));
  for (const cells of rows) console.log(row(cells, wide));
}
async function inTurn<Of>(list: readonly Of[], work: (one: Of) => Promise<void>): Promise<void> {
  const left = [...list];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let next = left.shift(); next !== undefined && stopped === null; next = left.shift()) await work(next);
    }),
  );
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
try {
  const lacks = isReal && !isDry ? await lacking() : [];
  if (lacks.length > 0) throw new Stop(`this account isn't ready:\n  ${lacks.join("\n  ")}`);
  if (!isDry) await sendKept();

  const tests = await ask<readonly Test[]>("test");
  for (const name of only ?? []) if (!tests.some((test) => test.name === name)) throw new Stop(`the store has no test ${name}`);
  const { missing } = await ask<{ missing: readonly Missing[] }>("missing", model, "--all");
  const lacked = missing.filter(({ test }) => only?.includes(test) ?? true);
  const drafts = given.includes("--drafts") ? [] : lacked.filter(({ state }) => state === "draft");
  const began = await status();
  await inTurn(lacked.filter((one) => !drafts.includes(one)), async (one) => {
    try {
      wanted.push(await prepared(one, tests.find((test) => test.name === one.test && test.version === one.version)?.digest ?? "", began));
    } catch (failure) {
      if (failure instanceof Stop) throw failure;
      not.push([one.test, failure instanceof Error ? (failure.message.split("\n")[0] ?? "") : "unknown"]);
    }
  });
  wanted.sort((a, b) => (a.test < b.test ? -1 : 1));
  console.log(`${model}, ${isReal ? "asked for money" : "a stand-in"}: ${wanted.length} tests to ask, ${not.length} that can't be${drafts.length > 0 ? `, and ${drafts.length} drafts that wait for their confirming` : ""}`);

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
    for (let failed = 0; stopped === null; ) {
      await sendKept();
      const one = await claimed(wanted);
      if (one === null) break;
      let isThrough = false;
      try {
        isThrough = await whileClaimed(one, () => work(one));
      } catch (failure) {
        one.why = failure instanceof Error ? failure.message : "unknown";
        if (failure instanceof Stop) throw failure;
        // Nothing was asked, so it says nothing of the next.
        isThrough = true;
      } finally {
        one.isOver = true;
        // Done already, where it has its ten.
        await release(one.task ?? "");
      }
      console.log(`  ${one.test}@${one.version}: ${inDollars(one.cost)}${one.why === "" ? "" : `; ${one.why}`}`);
      failed = isThrough ? 0 : failed + 1;
      if (failed === 2) throw new Stop(`the first call of two tests in a row failed: ${one.why}`);
    }
  }
} catch (failure) {
  stopped ??= failure instanceof Error ? failure.message : "unknown";
  if (!(failure instanceof Stop)) console.error(failure);
  process.exitCode ||= 1;
}

try {
  if (!isDry && wanted.length > 0) {
    const now = await status();
    const rows = wanted.map((one) => {
      const { all, passed } = countOf(now, one);
      const isMine = one.cost > 0 || one.why !== "";
      const why = all >= ENOUGH ? "" : `${ENOUGH - all} missing: ${one.why || (one.isOver ? "stopped" : stopped === null ? "another session has it, or queued it" : "not reached")}`;
      return { asked: isMine ? all - one.before : 0, passed: isMine ? passed - one.passed : 0, one, why: all >= ENOUGH && !isMine ? "another session asked it" : why };
    });
    print([["test", "asked", "flawless", "failed", "spent", "still waits"], ...rows.map(({ asked, passed, one, why }) => [`${one.test}@${one.version}`, `${asked}`, `${passed}`, `${asked - passed}`, inDollars(one.cost), why])]);
    const [asked, passed] = [rows.reduce((sum, one) => sum + one.asked, 0), rows.reduce((sum, one) => sum + one.passed, 0)];
    console.log(`${asked} answers stored, ${passed} flawless by the program, ${asked - passed} failed, ${inDollars(spent)} spent; ${rows.filter(({ why }) => / missing: /.test(why)).length} tests still wait`);
    const unread = wanted.map((one) => countOf(now, one).unread).filter((faults) => faults > 0);
    console.log(`Every answer is still to be read, passed ones too. ${unread.length} reading tasks wait in the store for ${unread.reduce((sum, one) => sum + one, 0)} answers that fell short.`);
    for (const { id, provider: of, amount, by, at } of now.money.open_holds)
      if (of === NAMED[provider]) console.log(`still held: ${id}, ${inDollars(amount)} by ${by} since ${at}. Where that run is gone: canon ai-tests settle ${id} <what it cost>, by that same session (README.md)`);
  }
  for (const [test, why] of not.sort(([a], [b]) => (a < b ? -1 : 1))) console.log(`not asked: ${test}: ${why}`);
  if (stopped !== null) console.log(`stopped: ${stopped}`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
