// `model.ts` and `rescore.ts` over a store on this machine, which is the real one's own code, with a stand-in for the model:
// claiming, waiting, being broken off and going on, and scoring again. No model is asked, and nothing leaves this machine.
//   node --no-warnings tools/ai-first-tests/model-checks.ts [--store=<path of canon.mjs>] [--part=<1-27>]
// Without `--part` all of it is run, two parts at a time.
import assert from "node:assert/strict";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { drawSet, GATE_VERSION, type Item, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import { PROTOCOLS } from "./protocols.ts";
import { type FormAsked, inventedForms, paperForms, paperNote, sha256, testFile } from "./test-file.ts";
import { askedWell, shownIn } from "./tried.ts";

const here = dirname(fileURLToPath(import.meta.url));
const option = (name: string): string | undefined => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const real = resolve(option("store") ?? join(here, "../canon/cli/canon.mjs"));
if (!existsSync(join(dirname(real), "ai-tests.mjs"))) throw new Error("this checkout's canon has no ai-tests yet: give --store=<path of canon.mjs>");
const MODEL = "gpt-6-luna";
const scratch = mkdtempSync(join(tmpdir(), "model-checks-"));

// ---------- the store ----------

/** The command as it is called here: it writes down each call, does what the file beside the store says, and hands the call
 *  on to the real one. The real store does one thing at a time, which a file on this machine doesn't, so here a call waits
 *  until the one before it is over. */
const canon = join(scratch, "canon.mjs");
writeFileSync(
  canon,
  `import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
const db = process.env.CANON_DB, args = process.argv.slice(3), [cmd] = args;
const how = existsSync(db + ".how") ? JSON.parse(readFileSync(db + ".how", "utf8")) : {};
if (!process.env.IS_PLAIN) {
appendFileSync(db + ".calls", JSON.stringify([process.env.CANON_BY, ...args]) + "\\n");
const nth = readFileSync(db + ".calls", "utf8").split("\\n").filter((line) => line && JSON.parse(line)[1] === cmd).length;
const own = how[cmd];
if (own?.waits && nth === own.nth) { writeFileSync(db + ".at-" + cmd, ""); await new Promise((done) => setTimeout(done, own.waits)); }
if (own?.fails && nth >= own.nth && nth < own.nth + own.fails) { console.error(own.says ?? "canon: the store can't be reached: not now"); process.exit(own.says ? 1 : 3); }
if (own?.loses && nth >= own.nth && nth < own.nth + own.loses) process.on("exit", () => { console.error("canon: the store can't be reached: cut off"); process.exitCode = 3; });
if (own?.refuses && nth >= own.nth) { console.error("canon: no such thing (no_such_test)"); process.exit(1); }
}
const isAlive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
// Who holds the turn, where that program is gone. The next one may have taken it since, so it is looked at twice.
const gone = () => { try { const pid = readFileSync(db + ".turn", "utf8"); return Number(pid) > 0 && !isAlive(Number(pid)) ? pid : null; } catch { return null; } };
for (;;) {
  try { writeFileSync(db + ".turn", String(process.pid), { flag: "wx" }); break; } catch {}
  const was = gone();
  if (was !== null) { await new Promise((done) => setTimeout(done, 50)); if (gone() === was) rmSync(db + ".turn", { force: true }); }
  await new Promise((done) => setTimeout(done, 5));
}
process.on("exit", () => rmSync(db + ".turn", { force: true }));
process.argv[1] = ${JSON.stringify(real)};
await import(${JSON.stringify(real)});
`,
);
/** What a command does otherwise than well, from its nth call on. `loses`: it does its work, and its answer is lost. */
type How = { readonly [cmd: string]: { readonly nth: number; readonly waits?: number; readonly fails?: number; readonly says?: string; readonly loses?: number; readonly refuses?: true } };
const envOf = (db: string, by: string) => ({ ...process.env, CANON_DB: db, CANON_BY: by, TMPDIR: `${db}.tmp-${by}`, CANON_TOKEN: "local" });
const store = (db: string, by: string, ...args: string[]) => {
  const said = execFileSync(process.execPath, ["--no-warnings", canon, "ai-tests", ...args, "--json"], { env: { ...envOf(db, by), IS_PLAIN: "1", ...(args[0] === "limit" ? { CANON_TOKEN: "local-bob" } : {}) }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return said === "" ? null : JSON.parse(said);
};
const file = (name: string, text: string): string => {
  const path = join(scratch, name);
  writeFileSync(path, text);
  return path;
};
let forms: ReadonlyMap<string, FormAsked> = inventedForms();
const invented = forms;
const register = (db: string, name: string, over: { readonly text?: (text: string) => string; readonly material?: string; readonly isBare?: true } = {}): void => {
  const form = forms.get(name) ?? assert.fail(name);
  const text = testFile(form, "1", over.material ?? null);
  store(db, "writer", "test", name, file("words", over.text?.(text) ?? text), "--job", "1", ...(form.read === undefined || over.isBare ? [] : ["--to-read"]));
};
const maps = join(scratch, "map");
mkdirSync(maps);
writeFileSync(join(maps, "models.csv"), `model,provider\n${MODEL},OpenAI\nclaude-haiku-5-5,Anthropic\n`);
let made = 0;
/** A store with these tests and so much money, for so many sessions at once. */
function storeWith(names: readonly string[], limit = 20, atOnce = 2): string {
  const db = join(scratch, `store-${++made}`);
  store(db, "writer", "import", maps);
  for (const provider of ["openai", "anthropic"]) store(db, "bob", "limit", provider, `${limit}`, "--at-once", `${atOnce}`);
  for (const name of names) register(db, name);
  return db;
}
/** Looks into the store's own tables, or ages a claim there as time would. */
function inside<Row>(db: string, sql: string): readonly Row[] {
  // It takes its turn as the commands do: a store on this machine that is read while it writes says that it is done, and
  // loses what it wrote.
  const turn = `${db}.turn`;
  /** Who has the turn, or nobody by the time it is looked at. */
  const holder = (): string | null => {
    try {
      return readFileSync(turn, "utf8") || null;
    } catch {
      return null;
    }
  };
  for (const end = Date.now() + 20_000; ; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3)) {
    try {
      writeFileSync(turn, `${process.pid}`, { flag: "wx" });
      break;
    } catch (failure) {
      if (Date.now() > end) throw failure;
      // Left by one that was killed, where the same one still has it a moment later.
      const pid = holder();
      if (pid !== null && !existsSync(`/proc/${pid}`)) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
        if (holder() === pid) rmSync(turn, { force: true });
      }
    }
  }
  const base = new DatabaseSync(db, { timeout: 5_000 });
  try {
    return base.prepare(sql).all() as Row[];
  } finally {
    base.close();
    rmSync(turn, { force: true });
  }
}
const lapse = (db: string): unknown => inside(db, "UPDATE ai_task SET claimed_until = '2020-01-01T00:00:00.000Z' WHERE claimed_until IS NOT NULL");
type Stored = { readonly id: string; readonly test: string; readonly version: number; readonly item: string; readonly run: string; readonly failed: string; readonly by: string; readonly protocol: string; readonly cost: number | null };
const answersIn = (db: string): readonly Stored[] => inside(db, "SELECT * FROM ai_answer ORDER BY rowid");
/** Each test has its ten items once each. */
function areWhole(db: string, names: readonly string[]): void {
  const all = answersIn(db);
  for (const name of names) assert.deepEqual(all.filter(({ test }) => test === name).map(({ item }) => item).sort(), Array.from({ length: 10 }, (_, n) => `${name}-${n}`).sort(), name);
}
const openHolds = (db: string) => inside<{ id: string }>(db, "SELECT id FROM ai_money h WHERE kind = 'hold' AND NOT EXISTS (SELECT 1 FROM ai_money s WHERE s.hold = h.id)");
/** The claims that hold. One that ran out is anybody's, and stands there still where its test had nothing left to ask. */
const claims = (db: string) => inside(db, `SELECT id FROM ai_task WHERE state = 'open' AND claimed_until > '${new Date().toISOString()}'`);
const areSettled = (db: string): void => {
  assert.deepEqual(openHolds(db), []);
  assert.deepEqual(claims(db), []);
};

// ---------- the program ----------

type Came = { readonly code: number | null; readonly out: string };
const running = new Set<ChildProcess>();
/** What the last programs said, told where a check fails. */
const lately: string[] = [];
/** Begins a program over a store. `over` is what it came to. */
function begin(program: string, store: string | null, args: readonly string[], by = "one", standIn = ""): { readonly child: ChildProcess; readonly over: Promise<Came> } {
  const db = store ?? join(scratch, "none");
  mkdirSync(`${db}.tmp-${by}`, { recursive: true });
  const child = spawn(process.execPath, ["--no-warnings", join(here, program), ...(store === null ? [] : [`--store=${canon}`]), ...args], { env: { ...envOf(db, by), STAND_IN: standIn }, stdio: ["ignore", "pipe", "pipe"] });
  running.add(child);
  let out = "";
  for (const from of [child.stdout, child.stderr]) from?.on("data", (some) => (out += some));
  return {
    child,
    over: new Promise((done) =>
      child.on("close", (code) => {
        running.delete(child);
        lately.splice(0, lately.length - 1);
        lately.push(`${program} ${args.join(" ")}, as ${by}:\n${out.slice(-2_000)}`);
        done({ code, out });
      }),
    ),
  };
}
const model = (db: string, args: readonly string[] = [], by = "one", standIn = "") => begin("model.ts", db, [`--model=${MODEL}`, "--drafts", ...args], by, standIn);
const trial = (db: string | null, args: readonly string[], standIn = "") => begin("trial.ts", db, args, "one", standIn);
const howIs = (db: string, how: How): void => {
  rmSync(`${db}.calls`, { force: true });
  for (const cmd of Object.keys(how)) rmSync(`${db}.at-${cmd}`, { force: true });
  writeFileSync(`${db}.how`, JSON.stringify(how));
};
const until = async (is: () => boolean, what: string): Promise<void> => {
  for (const end = Date.now() + 60_000; !is(); await new Promise((done) => setTimeout(done, 10))) if (Date.now() > end) throw new Error(`waited in vain until ${what}`);
};
/** Comes once a program that goes on has said this. */
const comesToSay = async (child: ChildProcess, pattern: RegExp): Promise<void> => {
  let said = "";
  child.stdout?.on("data", (some) => (said += some));
  await until(() => pattern.test(said), `it says ${pattern}`);
};
const comesTo = (db: string, cmd = "answer") => until(() => existsSync(`${db}.at-${cmd}`), `${cmd} is called, and waits`);
const keptIn = (db: string, by = "one"): readonly string[] => {
  const folder = join(`${db}.tmp-${by}`, "ai-trial-to-store");
  return existsSync(folder) ? readdirSync(folder, { withFileTypes: true }).filter((one) => one.isFile()).map(({ name }) => name) : [];
};
const says = (came: Came, ...patterns: readonly RegExp[]): void => {
  for (const pattern of patterns) assert.match(came.out, pattern);
};

// ---------- the checks ----------

/** What a program began, and what that did. */
const own = (pid: number | undefined): readonly number[] => {
  const all = execFileSync("ps", ["-eo", "pid=,ppid="], { encoding: "utf8" }).trim().split("\n").map((line) => line.trim().split(/\s+/).map(Number));
  const under = all.flatMap(([one, of]) => (of === pid && one !== undefined ? [one] : []));
  return [...under, ...under.flatMap(own)];
};

async function asksAndGoesOn(): Promise<void> {
  const db = storeWith(["page_clear", "draft_note", "ask_absent"]);
  store(db, "writer", "test", "ask_absent@1", "--retire", "--note", file("why", "tried"));
  const dry = await model(db, ["--dry"]).over;
  assert.equal(dry.code, 0, dry.out);
  says(dry, /2 tests to ask/, /20 items of 2 tests/, /Nothing was asked/);
  assert.deepEqual([answersIn(db).length, inside(db, "SELECT * FROM ai_money WHERE kind = 'hold'").length], [0, 0]);

  const came = await model(db).over;
  assert.equal(came.code, 0, came.out);
  areWhole(db, ["page_clear", "draft_note"]);
  areSettled(db);
  // What code can't judge waits for a reader, and is told as passed by the program.
  says(came, /page_clear@1 +10 +10 +0 +0 /, /draft_note@1 +10 +10 +0 +10 /, /20 answers stored, 20 passed by the program, 0 failed/, /To be read: 10 answers of 1 tests/);
  assert.equal(inside(db, "SELECT * FROM ai_task WHERE kind = 'ask' AND state = 'done'").length, 2);
  const again = await model(db).over;
  assert.equal(again.code, 0, again.out);
  says(again, /0 tests to ask/);
  assert.equal(answersIn(db).length, 20);
  console.log("each test that is missing is asked ten items once each, and what a reader has to see is told; a retired one isn't asked");

  // Four calls are under way as it is stopped: their answers are paid for, and kept.
  const slow = storeWith(["page_clear"]);
  const asks = trial(slow, ["--forms=page_clear", "--each=10"], "slow:800");
  await until(() => openHolds(slow).length === 1, "it asks");
  await new Promise((done) => setTimeout(done, 700));
  asks.child.kill("SIGTERM");
  const stoppedAt = await asks.over;
  assert.equal(stoppedAt.code, 143, stoppedAt.out);
  assert.equal(answersIn(slow).length, 4, stoppedAt.out);
  areSettled(slow);

  // A fault that nobody read yet doesn't stand in the way of going on.
  const half = storeWith(["page_clear"]);
  howIs(half, { answer: { nth: 1, waits: 1_500 } });
  const first = model(half);
  await comesTo(half);
  first.child.kill("SIGTERM");
  const broken = await first.over;
  assert.equal(broken.code, 143, broken.out);
  says(broken, /stopped by SIGTERM/, /9 missing/);
  assert.equal(answersIn(half).length, 1);
  areSettled(half);
  howIs(half, {});
  const on = await model(half).over;
  assert.equal(on.code, 0, on.out);
  areWhole(half, ["page_clear"]);
  assert.equal(inside(half, "SELECT * FROM ai_task WHERE kind = 'read'").length, 0, "it makes no task for a reader to list what there is");
  console.log("after a signal what was under way is kept, the hold settled, the claim released, and the next run asks only what is missing");
}

async function isKilled(): Promise<void> {
  const db = storeWith(["page_clear"]);
  howIs(db, { answer: { nth: 1, waits: 1_000 } });
  const first = model(db);
  await comesTo(db);
  first.child.kill("SIGKILL");
  await first.over;
  await until(() => openHolds(db).length === 0 && answersIn(db).length === 1, "what it began has settled and ended");
  assert.equal(claims(db).length, 1);
  howIs(db, {});
  const early = await model(db).over;
  says(early, /9 missing: another session has it$/m);
  assert.equal(early.code, 4, early.out);
  assert.equal(answersIn(db).length, 1);
  lapse(db);
  const on = await model(db).over;
  assert.equal(on.code, 0, on.out);
  areWhole(db, ["page_clear"]);
  console.log("killed alone, what it began settles and ends; its claim stands until it lapses, and then the rest is asked");

  // All of it at once, while its answers are being sent.
  const all = storeWith(["page_worn"]);
  howIs(all, { answer: { nth: 4, waits: 60_000 }, settle: { nth: 2, waits: 60_000 } });
  const whole = model(all);
  await comesTo(all);
  await comesTo(all, "settle");
  const pids = [whole.child.pid ?? 0, ...own(whole.child.pid)];
  assert.ok(pids.length >= 3, "the program, what it began, and a command");
  for (const pid of pids) process.kill(pid, "SIGKILL");
  await whole.over;
  assert.equal(answersIn(all).length, 3);
  const waiting = keptIn(all).filter((name) => name.endsWith(".whole.json")).length;
  assert.ok(waiting > 0);
  assert.equal(openHolds(all).length, 1);
  howIs(all, {});
  lapse(all);
  // At once, while the kept answers are too new to be taken for left behind; on a slow machine they are sent first.
  const next = await model(all).over;
  areWhole(all, ["page_worn"]);
  assert.deepEqual(keptIn(all), []);
  areSettled(all);
  says(next, /the hold h\w+ that trial-\S+ left open is settled with \$0\.0\d+, by the ledger/, /an answer of an earlier run is now in the store/);
  const last = await model(all).over;
  assert.equal(last.code, 0, last.out);
  says(last, /0 tests to ask/);
  console.log("where all of it is killed, the next run settles its hold by the ledger, and its answers are sent and not asked again");
}

async function waitsForOthers(): Promise<void> {
  const db = storeWith(["page_clear", "check_tier"], 20, 1);
  const other = store(db, "other", "task", "ask", "--test", "check_tier", "--model", "gpt-6-luna");
  store(db, "other", "claim", other.id);
  const waits = model(db, ["--only=page_clear"]);
  await comesToSay(waits.child, /waiting: as many ask openai already/);
  assert.equal(answersIn(db).length, 0);
  store(db, "other", "release", other.id);
  const came = await waits.over;
  assert.equal(came.code, 0, came.out);
  says(came, /waiting: as many ask openai already/);
  areWhole(db, ["page_clear"]);
  store(db, "other", "claim", other.id);
  register(db, "page_clear", { text: (text) => `${text}\nmore` });
  const vain = await model(db, ["--only=page_clear", "--anew"]).over;
  assert.equal(vain.code, 1, vain.out);
  says(vain, /stopped: as many ask openai already/);
  assert.equal(answersIn(db).length, 10);

  const poor = storeWith(["check_tier"], 1);
  const { hold } = store(poor, "other", "hold", "openai", "0.99", "--for", "another run");
  const patient = model(poor);
  await comesToSay(patient.child, /waiting: \$0\.010000 is left/);
  assert.equal(answersIn(poor).length, 0);
  store(poor, "other", "settle", hold, "0.01");
  const rich = await patient.over;
  assert.equal(rich.code, 0, rich.out);
  says(rich, /waiting: \$0\.010000 is left/);
  areWhole(poor, ["check_tier"]);
  areSettled(poor);
  const none = storeWith(["check_tier"], 0.001);
  const refused = await model(none).over;
  assert.equal(refused.code, 4, refused.out);
  says(refused, /10 missing: the money doesn't fit: \$0\.001000 is left/);
  areSettled(none);
  const low = storeWith(["check_tier"]);
  says(await model(low, ["--most=0.0001"]).over, /10 missing: the money doesn't fit: \$0\.000100 is left of --most/);
  assert.deepEqual([answersIn(none).length, answersIn(low).length], [0, 0]);
  console.log("it waits for a place and for money that others hold, for so long and no longer, and asks nothing that doesn't fit");
}

async function areTwo(): Promise<void> {
  const names = ["page_clear", "check_tier", "check_pairs", "check_sides"];
  const both = storeWith(names);
  const [one, two] = await Promise.all([model(both, [], "one").over, model(both, [], "two").over]);
  // Whichever ends first tells that the other's test isn't whole yet.
  for (const { code, out } of [one, two]) assert.equal(code, / missing: /.test(out) ? 4 : 0, one.out + two.out);
  areWhole(both, names);
  areSettled(both);
  const by = new Map(names.map((name) => [name, new Set(answersIn(both).filter(({ test }) => test === name).map((answer) => answer.by))]));
  assert.ok([...by.values()].every((sessions) => sessions.size === 1) && new Set([...by.values()].flatMap((sessions) => [...sessions])).size === 2, "each test is one session's, and both had some");
  const counted = [one, two].map(({ out }) => Number(/(\d+) answers stored/.exec(out)?.[1]));
  assert.equal(counted.reduce((sum, count) => sum + count, 0), 40, "each counts its own");
  console.log("two at once share the tests, and none is asked twice");
}

async function meetsRefusals(): Promise<void> {
  const db = storeWith(["page_clear"]);
  // Of an earlier run: one that is good, one to a version that isn't there, and one that was cut off as it was written.
  const folder = join(`${db}.tmp-one`, "ai-trial-to-store");
  mkdirSync(join(folder), { recursive: true });
  const about = (item: string, test: string) => JSON.stringify({ test, model: MODEL, protocol: "plain", item, run: "trial-before", failed: [], cost: 0.001, ms: 5, by: "before" });
  const put = (name: string, test: string | null): void => {
    writeFileSync(join(folder, `${name}.whole.json`), `{"id":"${name}"}`);
    if (test !== null) writeFileSync(join(folder, `${name}.json`), about(name, test));
  };
  put("page_clear-3", "page_clear@1");
  put("page_clear-4", "page_clear@7");
  put("page_clear-5", null);
  await new Promise((done) => setTimeout(done, 2_100));
  howIs(db, { status: { nth: 2, fails: 2 } });
  const came = await model(db).over;
  // All ten are there, and two that were paid for are not in the store.
  assert.equal(came.code, 4, came.out);
  areWhole(db, ["page_clear"]);
  assert.equal(answersIn(db).find(({ item }) => item === "page_clear-3")?.run, "trial-before");
  assert.deepEqual(keptIn(db), []);
  assert.deepEqual(readdirSync(join(folder, "refused")).sort(), ["page_clear-4.json", "page_clear-4.whole.json", "page_clear-4.why", "page_clear-5.whole.json", "page_clear-5.why"]);
  says(came, /an answer of an earlier run, asked by before, is set aside as .*page_clear-4: the store refuses it: .*no_such_test/, /2 answers of earlier runs were set aside/, /page_clear@1 +9 +9 /);
  console.log("a kept answer is sent later and not asked again; one that the store refuses is set aside, and the run goes on; a store that is gone for a moment is asked again");

  // A refusal that isn't about the answer leaves it where it is.
  put("page_clear-3", "page_clear@1");
  await new Promise((done) => setTimeout(done, 2_100));
  register(db, "page_clear", { text: (text) => `${text}\nmore` });
  howIs(db, { answer: { nth: 1, fails: 1, says: "canon: not signed in" } });
  const out = await model(db).over;
  assert.equal(out.code, 1, out.out);
  says(out, /stopped: .*page_clear-3\.json, an answer of an earlier run, waits to be sent: canon: not signed in/);
  assert.deepEqual(keptIn(db).length, 2);

  const gone = storeWith(["page_clear", "check_tier"]);
  howIs(gone, { answer: { nth: 1, fails: 99 } });
  const lost = await model(gone).over;
  assert.equal(lost.code, 1, lost.out);
  says(lost, /1 ANSWERS ARE NOT IN THE STORE/, /stopped: what stands above is to be put right first/, /1 answers? are not|not reached/);
  assert.deepEqual([answersIn(gone).length, keptIn(gone).length], [0, 2]);
  areSettled(gone);
  howIs(gone, { settle: { nth: 1, fails: 99 } });
  const open = await model(gone).over;
  assert.equal(open.code, 1, open.out);
  says(open, /THE HOLD h\w+ IS NOT SETTLED/, /isn't settled yet/, /still held: h/);
  assert.equal(openHolds(gone).length, 1);
  howIs(gone, { status: { nth: 1, fails: 99 } });
  says(await model(gone).over, /stopped: canon: the store can't be reached/);
  howIs(gone, { hold: { nth: 1, refuses: true } });
  const shut = await model(gone).over;
  // Nothing was asked, which says nothing of the provider.
  assert.equal(shut.code, 4, shut.out);
  assert.doesNotMatch(shut.out, /the provider answered nothing/);
  says(shut, /check_tier@1 .*missing: nothing is asked, since the store didn't hold/);
  assert.deepEqual(openHolds(gone), [], "what the run before left open");
  console.log("where the store takes no answer, settles nothing or holds nothing, the run ends and says so, and nothing is lost");
}

/** Tests that aren't asked, each for its reason. */
async function passesOver(): Promise<void> {
  const not = storeWith(["page_clear"]);
  register(not, "check_tier", { text: (text) => text.replace(/scoring: [0-9a-f]{64}/, `scoring: ${"0".repeat(64)}`) });
  register(not, "draft_note", { isBare: true });
  const twice = join(scratch, "twice");
  for (const [folder, day] of [["old", "4 May 2031"], ["new", "9 June 2032"]] as const) {
    mkdirSync(join(twice, folder), { recursive: true });
    writeFileSync(join(twice, folder, "passages.json"), JSON.stringify({ T1: { title: "Minutes", text: `The board voted to close the pool on ${day}.` } }));
    writeFileSync(join(twice, folder, "items.json"), JSON.stringify([{ form: "real_fact", asked: "On what day did the board vote to close the pool?", held: ["T1"], expects: [{ ability: "right_answer", check: "says", words: [day] }] }]));
  }
  const files = readdirSync(twice, { recursive: true, encoding: "utf8" }).filter((path) => path.endsWith(".json"));
  const material = file("twice.json", JSON.stringify(Object.fromEntries(files.map((path) => [path, readFileSync(join(twice, path), "utf8")]))));
  store(not, "writer", "material", material, "--for", "papers");
  forms = paperForms(join(twice, "new"));
  register(not, "real_fact", { material: sha256(readFileSync(material, "utf8")) });
  forms = invented;
  const some = await model(not).over;
  assert.equal(some.code, 4, some.out);
  areWhole(not, ["page_clear"]);
  assert.equal(answersIn(not).length, 10);
  says(some, /not asked: check_tier: its words are of another question or scoring/, /not asked: draft_note: its sentences are to be read/, /not asked: real_fact: its papers have the form in 2 folders, (old, new|new, old)/);
  // What was set aside is missing too.
  const { id } = store(not, "one", "task", "ask", "--test", "check_tier", "--model", MODEL);
  store(not, "one", "claim", id);
  store(not, "one", "done", id, "--set-aside", "--note", file("aside", "Not capable."));
  const aside = await model(not, ["--only=page_clear,check_tier"]).over;
  assert.equal(aside.code, 4, aside.out);
  says(aside, /0 tests to ask, 0 that can't be, 1 that have all/, /set aside: check_tier: Not capable\./);
  says(await begin("model.ts", not, ["--model=claude-haiku-5-5", "--drafts", "--only=page_clear", "--dry"]).over, /1 tests to ask/);
  // A draft isn't asked unless that is said, and the run doesn't end as if all were there.
  for (const args of [["--only=page_clear"], []]) {
    const drafts = await begin("model.ts", not, [`--model=${MODEL}`, ...args]).over;
    assert.equal(drafts.code, 4, drafts.out);
    says(drafts, /0 tests to ask/, /not asked: .*page_clear.*: a draft, which waits for its confirming: with --drafts/);
  }
  console.log("a draft, a test of another scoring, one stored as if code could judge it, and one whose form stands in two folders aren't asked, and it is said why");
}

/** An item on papers is the same one whoever asks it. */
async function keepsPapersOnce(): Promise<void> {
  const db = storeWith([]);
  const files = { "passages.json": { T1: { title: "Minutes", text: "The board voted to close the pool on 4 May 2031." } }, "items.json": [{ form: "real_fact", asked: "On what day did the board vote to close the pool?", held: ["T1"], expects: [{ ability: "right_answer", check: "says", words: ["4 May 2031"] }] }] };
  const folder = join(scratch, "papers");
  mkdirSync(folder);
  for (const [name, held] of Object.entries(files)) writeFileSync(join(folder, name), JSON.stringify(held));
  const held = JSON.stringify(Object.fromEntries(Object.entries(files).map(([name, one]) => [name, JSON.stringify(one)])));
  store(db, "writer", "material", file("papers.json", held), "--for", "papers");
  forms = paperForms(folder);
  for (const more of ["", "\nA new version."]) {
    register(db, "real_fact", { material: sha256(held), text: (text) => text + more });
    if (more !== "") says(await model(db).over, /not asked: real_fact: real_fact@2 lacks 1 answers that an earlier version has/);
    const came = await model(db, ["--anew"]).over;
    assert.equal(came.code, 0, came.out);
    says(came, /1 answers stored/, /9 missing: its folder holds only 1 items/);
  }
  register(db, "real_fact", { material: sha256(held), text: (text) => `${text}\nA third.` });
  says(await begin("rescore.ts", db, ["--test=real_fact", "--keep"]).over, /1 answers are stored under their test's present version; 1 stood there already/);
  const kept = answersIn(db).filter(({ version }) => version === 3);
  assert.ok(kept.length === 1 && kept[0]?.run.startsWith(`${answersIn(db).find(({ version }) => version === 2)?.run}-again-3`));

  // Also of two at one version, whatever their ids are: here the earlier one's is the last by the alphabet.
  const same = storeWith([]);
  store(same, "writer", "material", file("papers.json", held), "--for", "papers");
  register(same, "real_fact", { material: sha256(held) });
  for (const _ of [1, 2]) {
    const asked = await trial(same, ["--forms=real_fact", `--papers=${folder}`]).over;
    assert.equal(asked.code, 0, asked.out);
  }
  const [later, earlier] = answersIn(same).toSorted((a, b) => (a.id < b.id ? -1 : 1));
  // The store never changes an answer, and here a time has to be changed.
  inside(same, "DROP TRIGGER ai_answer_kept");
  inside(same, `UPDATE ai_answer SET at = '2020-01-01T00:00:00.000Z' WHERE id = '${earlier?.id}'`);
  register(same, "real_fact", { material: sha256(held), text: (text) => `${text}\nA new version.` });
  says(await begin("rescore.ts", same, ["--test=real_fact", "--keep"]).over, /1 answers are stored under their test's present version; 1 stood there already/);
  assert.ok(answersIn(same).find(({ version }) => version === 2)?.run.startsWith(`${later?.run}-again-2`), "the later one");
  console.log("of an item on papers that two runs asked, the latest answer alone is stored again");

  // Blank words stand in every text, and no right answer gives them. For what is called they mean that any words will do.
  const blank = join(scratch, "blank");
  mkdirSync(blank);
  writeFileSync(join(blank, "passages.json"), JSON.stringify(files["passages.json"]));
  const withKey = (expect: object): void => writeFileSync(join(blank, "items.json"), JSON.stringify([{ ...files["items.json"][0], expects: [{ ability: "right_answer", ...expect }] }]));
  withKey({ check: "says", words: ["4 May 2031", " "] });
  assert.throws(() => paperForms(blank), /real_fact-0: the key is wrong: says: words has blank words/);
  withKey({ check: "calls", tool: "search", holding: "" });
  assert.equal(paperForms(blank).size, 1);
  console.log("a key with blank words is refused, but for those of what is called");

  // Of a page to copy out a reader is told where its picture is, and that the notes are in the material.
  const page = { ...(invented.get("page_clear") ?? assert.fail()), form: "office_copy", mark: "m", read: paperNote("office_copy") };
  assert.match(testFile(page, "7", "0".repeat(64)), /form office_copy, with their notes\.md\. Each item's page is a picture, .*first of its page's "lines"\. `canon ai-tests material <digest> --out <file>\.png`/);
  console.log("the file of a test that copies out a page says where the picture is");
}

/** What `trial.ts` would have stored of an item asked before: its answer is good but for `spoil`. */
function wholeOf(form: string, n: number, spoil: (text: string) => string = (text) => text): object {
  const secret = sha256(`drawn before ${n}`);
  const drawn = drawSet(secret, n + 1, sha256, instructionsFor);
  assert.ok(drawn.ok);
  const item = drawn.set.items.find(({ id }) => id === `${form}-${n}`) ?? assert.fail(form);
  const expects = drawn.answers.expects[item.id] ?? [];
  const run = askedWell(item, expects);
  const runs = [{ ...run, replies: run.replies.map((reply) => ({ ...reply, text: spoil(reply.text) })) }];
  const failed = scoreItem(item, expects, runs).checks.filter(({ met, of }) => met < of);
  return { run: "trial-of-old", model: MODEL, gate: GATE_VERSION, ms: 5, cost: 1_000_000, failed, ...item, cuts: [null], drawn: { version: GATE_VERSION, secret, number: n }, shown: runs.map(({ replies }) => shownIn(item, replies)), expects, runs, asking: true };
}
async function scoresAgain(): Promise<void> {
  const db = storeWith(["check_tier"]);
  const came = await model(db).over;
  assert.equal(came.code, 0, came.out);
  // What is stored scores as it was scored when it was asked.
  const same = await begin("rescore.ts", db, ["--test=check_tier", `--to=${db}.answers`]).over;
  assert.equal(same.code, 0, same.out);
  says(same, /check_tier: 10 of 10 answers scored again; passed before 10, now 10\n$/);
  assert.equal(readdirSync(`${db}.answers`).length, 10);

  // Answers that were scored by another key or scoring, or asked otherwise, and one of before the item was kept whole.
  const old = join(scratch, "old.json");
  const send = (whole: object, over: object = {}): string => {
    const { failed, id, run } = { ...whole, ...over } as { failed: readonly { ability: string }[]; id: string; run: string };
    writeFileSync(old, JSON.stringify({ test: "check_tier@1", model: MODEL, protocol: "plain", item: id, run: "trial-of-old", failed: failed.map(({ ability }) => ability), cost: 0.001, ms: 5 }));
    return store(db, "one", "answer", old, file("old.whole", JSON.stringify({ ...whole, ...over, run }))).answer;
  };
  send(wholeOf("check_tier", 0), { failed: [{ ability: "right_answer", check: "labels", met: 0, of: 1 }] });
  const flawed = send(wholeOf("check_tier", 1, (text) => text.replace(/"label":"(\w+)"/, '"label":"other"')), { failed: [] });
  const asked = wholeOf("check_tier", 2) as Item;
  send(asked, { asked: `${asked.asked} Please.` });
  send(wholeOf("check_tier", 3), { shown: ["0"] });
  const { told: _, tools: __, drawn: ___, shown: ____, ...less } = wholeOf("check_tier", 4) as { [part: string]: unknown };
  send(less);
  const turned = await begin("rescore.ts", db, ["--test=check_tier@1"]).over;
  // The version is the present one still, so the mark ought to have changed.
  assert.equal(turned.code, 1, turned.out);
  says(turned, /12 of 15 answers scored again; passed before 11, now 11/, /turned: check_tier-0, .*: right_answer \(labels\) 0\/1 -> passes/, new RegExp(`turned: check_tier-1, .*${flawed}.*: passes -> .*labels`), /!!! under the mark that they still have, answers turned of: check_tier\. Make these anew/, /5 were scored by another state of the scoring/);
  says(turned, /1 of them: it was asked otherwise than now, in asked/, /1 of them: its page would be drawn otherwise now, or its tools answer otherwise/, /1 of them: it was stored without told, tools, shown/);

  // Whoever goes on, or changes a test, is told of them without asking.
  const others = /5 stored answers of 1 tests were scored by another state of the scoring than this program's: check_tier@1/;
  says(await model(db, ["--dry"]).over, others);
  says(await begin("register.ts", db, [`--to=${db}.files`, "--forms=check_tier"]).over, others);

  // Each part of what an AI is shown is held against the present item by itself.
  const parts = { told: "Other rules.", given: [], held: [{ id: "P9", title: "Another", text: "Nobody read it." }], tools: [{ name: "search", does: "Finds.", takes: ["words"] }], page: { lines: ["A line"], stains: [], wear: 0 }, member: {}, answer: ["text"], times: 2, turns: 9 };
  const apart = storeWith([]);
  const folder = `${apart}.parts`;
  mkdirSync(folder);
  for (const [n, [part, other]] of Object.entries(parts).entries()) writeFileSync(join(folder, `${n}.json`), JSON.stringify({ ...wholeOf("check_tier", 5), [part]: other }));
  const differ = await begin("rescore.ts", null, [`--from=${folder}`]).over;
  assert.equal(differ.code, 4, differ.out);
  for (const part of Object.keys(parts)) says(differ, new RegExp(`1 of them: it was asked otherwise than now, in ${part}:`));

  // Answers of forty runs, each to a set of its own that is drawn again whole: only the last few of these are kept.
  const runs = `${apart}.runs`;
  mkdirSync(runs);
  for (let n = 0; n < 40; n++) writeFileSync(join(runs, `${n}.json`), JSON.stringify({ ...wholeOf("check_tier", 0), drawn: { version: GATE_VERSION, secret: sha256(`run ${n}`), number: 9 } }));
  process.env.NODE_OPTIONS = "--max-old-space-size=300";
  const many = await begin("rescore.ts", null, [`--from=${runs}`]).over;
  delete process.env.NODE_OPTIONS;
  assert.equal(many.code, 4, many.out);
  says(many, /can't be scored again, 40 of them: it was asked otherwise than now/);

  register(db, "check_tier", { text: (text) => `${text}\nA new version.` });
  const keeps = () => begin("rescore.ts", db, ["--test=check_tier", "--keep"]).over;
  const kept = await keeps();
  assert.equal(kept.code, 4, "three can't be stored");
  says(kept, /10 answers are stored under their test's present version; 2 stood there already; 3 are not stored/);
  const now = answersIn(db).filter(({ version }) => version === 2);
  // Of two answers to an item the latest: the one that turned to falling short, and not the one that did before.
  assert.deepEqual([now.length, now.filter(({ failed }) => failed !== "[]").map(({ item, failed }) => `${item} ${failed}`)], [10, ['check_tier-1 ["right_answer (labels) 0/1"]']]);
  assert.ok(now.every(({ run }) => /-again-2-scored-\w{8}$/.test(run)));
  assert.equal(inside(db, "SELECT * FROM ai_money WHERE kind = 'hold'").length, 2, "no money is held or spent for it");
  says(await keeps(), /0 answers are stored under their test's present version; 22 stood there already/);
  assert.equal(answersIn(db).filter(({ version }) => version === 2).length, 10);
  // A third version takes each answer once, whether it comes from the first or the second.
  register(db, "check_tier", { text: (text) => `${text}\nA third version.` });
  says(await keeps(), /10 answers are stored under their test's present version; 12 stood there already/);
  assert.equal(answersIn(db).filter(({ version }) => version === 3).length, 10);
  const whole = store(db, "one", "read", answersIn(db).find(({ version }) => version === 3)?.id ?? "");
  assert.equal(JSON.parse(whole.whole).asked_as, "check_tier@1");
  // From the folder, and to a store whose test is of another scoring than this program's.
  says(await begin("rescore.ts", db, [`--from=${db}.answers`]).over, /10 of 10 answers scored again; passed before 10, now 10/);
  register(db, "check_tier", { text: (text) => text.replace(/scoring: [0-9a-f]{64}/, "scoring: another") });
  const refused = await begin("rescore.ts", db, [`--from=${db}.answers`, "--keep"]).over;
  assert.equal(refused.code, 1, refused.out);
  says(refused, /0 answers are stored .*; 10 are not stored/, /not stored: .*: check_tier@4: its words are of another question or scoring/);
  console.log("stored answers are scored again by the present key, what turned is told, and each is stored once under a new version where it was asked the same to the letter");
}

/** What is stored stands under the protocol that it was asked by, in the words that were sent. */
async function keepsToProtocol(): Promise<void> {
  const db = storeWith(["page_clear"]);
  store(db, "other", "protocol", "brief2", file("protocol", "Quite other words."));
  const other = await trial(db, ["--forms=page_clear", "--protocol=brief2"]).over;
  assert.equal(other.code, 1, other.out);
  says(other, /the store's brief2@1 has other words than protocols\.ts/);
  assert.deepEqual([answersIn(db).length, inside(db, "SELECT * FROM ai_money WHERE kind = 'hold'").length], [0, 0]);
  says(await trial(db, ["--forms=page_clear@3"]).over, /page_clear@3: the store has version 1 by now/);

  // Another session stores new words while the test is being claimed.
  const haiku = storeWith(["draft_note"]);
  const asked = begin("trial.ts", haiku, ["--model=claude-haiku-5-5", "--forms=draft_note", "--each=10"]);
  assert.equal((await asked.over).code, 0);
  howIs(haiku, { claim: { nth: 1, waits: 1_500 } });
  const claude = begin("model.ts", haiku, ["--model=claude-haiku-5-5", "--drafts"]);
  await comesTo(haiku, "claim");
  store(haiku, "other", "protocol", "stands", file("protocol", "New words of another checkout."));
  const came = await claude.over;
  assert.equal(came.code, 0, came.out);
  // Ten by `plain` were there, which `map/protocols.csv` doesn't have for this model.
  assert.deepEqual([...new Set(answersIn(haiku).map(({ protocol }) => protocol))].sort(), ["plain", "stands@1"]);
  assert.equal(answersIn(haiku).length, 20);
  console.log("an answer stands under the protocol it was asked by, at that version, and one by another protocol fills no place");
}

/** A claim that ran out, went to another, or was given by an answer that was lost. */
async function losesItsClaim(): Promise<void> {
  const db = storeWith(["page_clear"]);
  // Asleep after it looked at the money, for longer than a claim holds.
  howIs(db, { status: { nth: 3, waits: 1_500 } });
  const sleeps = model(db);
  await comesTo(db, "status");
  sleeps.child.kill("SIGSTOP");
  lapse(db);
  const other = await model(db, [], "two").over;
  assert.equal(other.code, 0, other.out);
  sleeps.child.kill("SIGCONT");
  const awake = await sleeps.over;
  assert.equal(awake.code, 0, awake.out);
  areWhole(db, ["page_clear"]);

  // The program that asks is asleep itself, and the test goes to another between its calls.
  const taken = storeWith(["page_clear"]);
  const slow = model(taken, [], "one", "slow:700");
  await until(() => answersIn(taken).length === 1, "the first item is through");
  await until(() => openHolds(taken).length === 1, "the rest is being asked");
  const asking = own(slow.child.pid)[0] ?? assert.fail("it asks nothing");
  process.kill(asking, "SIGSTOP");
  inside(taken, "UPDATE ai_task SET claimed_by = 'two', claimed_until = '2100-01-01T00:00:00.000Z' WHERE kind = 'ask'");
  await new Promise((done) => setTimeout(done, 1_700));
  process.kill(asking, "SIGCONT");
  const ended = await slow.over;
  assert.equal(ended.code, 4, ended.out);
  says(ended, /missing: .*(claim on the test is lost|another session has it by now|stopped by SIGTERM)/);
  assert.ok(answersIn(taken).length <= 5, "no more than was under way");
  assert.deepEqual(openHolds(taken), []);

  // By itself, with nobody who renews the claim for it, it looks at that as it wakes.
  const alone = storeWith(["page_clear"]);
  const { id } = store(alone, "one", "task", "ask", "--test", "page_clear", "--model", MODEL);
  store(alone, "one", "claim", id);
  const naps = trial(alone, ["--forms=page_clear", "--each=10", `--task=${id}`], "slow:2000");
  await until(() => answersIn(alone).length > 0, "the first are through");
  // By then the next are all on their way, so that it is a timer that it wakes to.
  await new Promise((done) => setTimeout(done, 500));
  naps.child.kill("SIGSTOP");
  inside(alone, "UPDATE ai_task SET claimed_by = 'two', claimed_until = '2100-01-01T00:00:00.000Z' WHERE kind = 'ask'");
  await new Promise((done) => setTimeout(done, 3_000));
  naps.child.kill("SIGCONT");
  const woken = await naps.over;
  assert.equal(woken.code, 4, woken.out);
  says(woken, /why \(claim\): the claim on the test is lost/);
  assert.ok(answersIn(alone).length <= 8, "no more than was under way");

  const lost = storeWith(["page_clear"]);
  howIs(lost, { claim: { nth: 1, loses: 1 } });
  const came = await model(lost).over;
  assert.equal(came.code, 0, came.out);
  areWhole(lost, ["page_clear"]);
  console.log("where its claim is another's, nothing more is asked, also after a sleep; one that it was given without hearing of it is its own");
}

/** Holds of runs that were stopped in more than one way at once. */
async function settlesWhatIsLeft(): Promise<void> {
  for (const isToAll of [true, false]) {
    const db = storeWith(["page_clear"]);
    const both = model(db, [], "one", "slow:3000");
    await until(() => openHolds(db).length === 1, "it asks");
    await new Promise((done) => setTimeout(done, 700));
    const [asking] = own(both.child.pid);
    both.child.kill("SIGTERM");
    if (isToAll) process.kill(asking ?? 0, "SIGTERM");
    else {
      await new Promise((done) => setTimeout(done, 1_500));
      both.child.kill("SIGKILL");
    }
    await both.over;
    await until(() => openHolds(db).length === 0, "its hold is settled");
  }
  const db = storeWith(["page_clear"]);
  howIs(db, { hold: { nth: 1, loses: 99 } });
  const lost = await model(db).over;
  assert.equal(lost.code, 4, lost.out);
  assert.deepEqual([openHolds(db).length, answersIn(db).length], [0, 0]);
  assert.deepEqual(inside<{ amount: number }>(db, "SELECT amount FROM ai_money WHERE kind = 'spend'").map(({ amount }) => amount), [0]);
  // The store took the hold only after its run had looked for it: the record of it stays, and the next run settles it.
  const late = storeWith(["page_clear"]);
  howIs(late, { hold: { nth: 1, fails: 1 } });
  const asks = await trial(late, ["--forms=page_clear"]).over;
  assert.equal(asks.code, 1, asks.out);
  const [record] = readdirSync(join(`${late}.tmp-one`, "ai-trial-holds"));
  store(late, "one", "hold", "openai", "1", "--for", `${record?.slice(0, -5)}: ${MODEL}`);
  howIs(late, {});
  assert.equal((await model(late).over).code, 0);
  assert.deepEqual(openHolds(late), []);
  console.log("a stop that comes by two ways settles the hold all the same, and one that was held without its run hearing of it is settled with nothing");
}

/** Providers that answer otherwise than well, and a disk that takes nothing. */
async function meetsProviders(): Promise<void> {
  const db = storeWith(["page_clear", "ask_fact"]);
  const silent = await trial(db, ["--forms=page_clear", "--each=10", "--items=0"], "silent:1").over;
  assert.equal(silent.code, 1, silent.out);
  says(silent, /calls: 3 failed: TimeoutError/, /why \(given_up\): calls that brought no answer, and may each have been charged: 3 TimeoutError; given up after 3: page_clear-0/);
  const all = await trial(db, ["--forms=page_clear", "--each=10"], "silent:1").over;
  says(all, /stopped: 6 calls in a row brought no answer/);
  assert.ok(Number(/(\d+) failed: TimeoutError/.exec(all.out)?.[1]) <= 9, all.out);
  const other = await trial(db, ["--forms=page_clear", "--each=10", "--items=0,1"], "other:gpt-4o-mini").over;
  assert.equal(other.code, 4, other.out);
  says(other, /stopped: another model answered than the one asked: gpt-4o-mini/, /!!! \d items were answered by another model/);
  assert.equal(answersIn(db).length, 0);
  assert.equal((await trial(db, ["--forms=page_clear"], `other:${MODEL}-2026-11-02`).over).code, 0);
  const once = await trial(db, ["--forms=ask_fact"], "silent_once:2").over;
  assert.equal(once.code, 0, once.out);
  assert.equal(answersIn(db).find(({ test }) => test === "ask_fact")?.cost, null, "one of its calls may have been charged, and nobody knows how much");
  for (const pace of ["abc", "0", "-1"]) {
    const none = await trial(null, ["--forms=page_clear", `--pace=${pace}`]).over;
    assert.ok(none.code === 1 && /--pace is to be a number of tokens/.test(none.out) && !/calls:/.test(none.out), none.out);
  }
  says(await trial(null, ["--forms=page_clear", "--pace=100"]).over, /why \(pace\): it is too large for the pace, and was not sent; namely page_clear-0$/m);
  const uncounted = await trial(db, ["--forms=page_clear", "--each=10", "--pace=3500"], "uncounted").over;
  assert.equal(uncounted.code, 4, uncounted.out);
  assert.ok(Number(/(\d+) sent: status 200/.exec(uncounted.out)?.[1]) <= 6, uncounted.out);

  const full = storeWith(["page_clear"]);
  howIs(full, { hold: { nth: 1, waits: 1_000 } });
  const asks = trial(full, ["--forms=page_clear", "--each=10"]);
  await comesTo(full, "hold");
  const folder = join(`${full}.tmp-one`, "ai-trial-to-store");
  rmSync(folder, { recursive: true });
  writeFileSync(folder, "no folder any more");
  const came = await asks.over;
  assert.equal(came.code, 4, came.out);
  says(came, /an answer can't be written down, so nothing more is asked/);
  const calls = Number(/(\d+) sent: status 200/.exec(came.out)?.[1]);
  assert.ok(calls < 10 && answersIn(full).length === calls, `${calls} were paid for\n${came.out}`);
  console.log("calls that bring nothing are bounded, another model's answers aren't stored, a cost that isn't known isn't told, and a full disk loses no answer");
}

/** A provider that is there and brings no answer now and then, or never to one item, or refuses. */
async function goesOnWithoutThem(): Promise<void> {
  // The first call of every item is lost, and each may have been charged.
  const names = ["check_tier", "page_clear", "policy_rules"];
  const db = storeWith(names);
  const lost = await model(db, [], "one", "lost").over;
  assert.ok(answersIn(db).length >= 24, lost.out);
  assert.doesNotMatch(lost.out, /^stopped/m);
  assert.equal(lost.code, answersIn(db).length === 30 ? 0 : 4, lost.out);
  for (const line of lost.out.split("\n").filter((one) => / missing: /.test(one))) assert.match(line, /brought no answer, .*TimeoutError/);

  // One item never comes through: the others are asked, and it is named.
  const one = storeWith(["page_clear", "check_tier"]);
  const passed = await model(one, [], "one", "gone:-0$").over;
  assert.equal(passed.code, 4, passed.out);
  assert.equal(answersIn(one).length, 18, passed.out);
  says(passed, /page_clear@1 .*1 missing: passed over: page_clear-0: calls that brought no answer, and may each have been charged: 3 TimeoutError/);
  areSettled(one);
  // Nothing at all comes through, of two tests in a row.
  const none = storeWith(names);
  const silent = await model(none, [], "one", "gone:.").over;
  assert.equal(silent.code, 1, silent.out);
  says(silent, /stopped: the provider answered nothing to several items in a row: passed over: /, /policy_rules@1 .*not reached/);

  console.log("a lost call costs its own item, and one that never comes through is passed over and named");
}

/** A provider that refuses. */
async function isRefused(): Promise<void> {
  const refused = storeWith(["check_tier", "page_clear", "policy_rules"]);
  const key = await model(refused, [], "one", "key").over;
  assert.equal(key.code, 1, key.out);
  says(key, /stopped: the provider refuses the key: look at its alias/, /page_clear@1 .*not reached/, /all that trial\.ts said of check_tier: /);
  says(await model(refused, [], "one", "credit").over, /stopped: the account at the provider has no credit left/);
  const fast = await trial(refused, ["--forms=check_tier", "--each=10"], "too_fast").over;
  says(fast, /why \(too_fast\): the provider turned 12 calls in a row away/);
  assert.ok(Number(/(\d+) sent: status 429/.exec(fast.out)?.[1]) <= 15, fast.out);
  // A filter's refusal is an answer, and the provider's own.
  const filter = await trial(refused, ["--forms=page_clear", "--each=10"], "filter").over;
  assert.equal(filter.code, 0, filter.out);
  assert.equal(answersIn(refused).length, 10);
  assert.ok(answersIn(refused).every(({ failed }) => failed !== "[]"));

  // Where each call is turned away as too fast, calls went out, whatever the lines of the provider's message.
  const turned = await model(storeWith(["check_tier", "page_clear", "policy_rules"]), [], "one", "too_fast").over;
  assert.equal(turned.code, 1, turned.out);
  says(turned, /stopped: the provider answered nothing to several items in a row: .*too fast/, /policy_rules@1 .*not reached/);

  // Two tests that lack only an item that never comes don't keep a run from the one after them.
  const db = storeWith(["check_pairs", "check_sides"]);
  assert.equal((await model(db, [], "one", "gone:-0$").over).code, 4);
  register(db, "page_clear");
  const next = await model(db, [], "one", "gone:-0$").over;
  assert.equal(next.code, 4, next.out);
  assert.equal(answersIn(db).filter(({ test }) => test === "page_clear").length, 9, next.out);
  assert.doesNotMatch(next.out, /^stopped/m);
  console.log("a refusal is told for what it is, and ends the run where it holds for every test");
}

/** What is asked, held, settled and stored agrees with what was meant and with the ledger. */
async function agrees(): Promise<void> {
  // Each hold with what was spent before it is within what the whole run may cost.
  const db = storeWith(["check_tier", "page_clear", "policy_rules"]);
  const run = await model(db, ["--most=0.04"]).over;
  assert.equal(run.code, 4, run.out);
  let spent = 0;
  const money = inside<{ kind: string; amount: number }>(db, "SELECT kind, amount FROM ai_money ORDER BY rowid");
  assert.ok(money.length > 2);
  for (const { kind, amount } of money) {
    if (kind === "hold") assert.ok(spent + amount <= 0.04e9, `${spent} and ${amount}`);
    else spent += amount;
  }
  says(run, /missing: the money doesn't fit: .* is left of --most/);

  // The guard counts more for a call than the tester does by itself, so here it alone lets the second one not out.
  const low = await trial(null, ["--forms=investigate_long", "--draw=one", "--most=0.028"]).over;
  assert.equal(low.code, 1, low.out);
  says(low, /stopped: not sent: it could pass the ceiling for all calls/, /calls: 1 sent: status 200; 1 not sent/);
  const poor = await trial(db, ["--forms=page_clear", "--each=3", "--poor"]).over;
  assert.equal(poor.code, 0, poor.out);
  // It is settled with the ledger's own sum, and what fell short is stored as falling short.
  const [settled, counted] = [/is settled with \$([\d.]+)/, /the guard's count of this trial: \$([\d.]+)/].map((one) => Number(one.exec(poor.out)?.[1]));
  assert.ok(settled !== undefined && settled > 0 && settled.toFixed(6) === counted?.toFixed(6), poor.out);
  const last = inside<{ amount: number }>(db, "SELECT amount FROM ai_money WHERE kind = 'spend' ORDER BY rowid DESC LIMIT 1")[0];
  assert.equal((last?.amount ?? 0) / 1e9, settled);
  for (const { id, failed, run, item, cost } of answersIn(db).slice(-3)) {
    const { whole } = store(db, "one", "read", id);
    const kept = JSON.parse(whole);
    assert.ok(kept.failed.length > 0 && JSON.parse(failed).length === kept.failed.length, failed);
    assert.deepEqual([kept.id, kept.run, kept.cost, kept.gate], [item, run, cost, GATE_VERSION]);
  }

  // Of an item that is asked three times each asking counts: here the last call of all is refused.
  const thrice = storeWith(["ask_again"]);
  const again = await trial(thrice, ["--forms=ask_again"], "filter_once:6").over;
  assert.equal(again.code, 0, again.out);
  const [answer] = answersIn(thrice);
  const kept = JSON.parse(store(thrice, "one", "read", answer?.id ?? "").whole);
  assert.deepEqual(kept.runs.map(({ replies }: { replies: readonly { stopped: string }[] }) => replies.at(-1)?.stopped === "refused").filter(Boolean).length, 1);
  assert.equal(kept.runs[0].replies.at(-1).stopped, "finished", "the first asking is a good one");
  assert.match(answer?.failed ?? "", /civic_work/);

  // What is stored under a protocol was asked by it.
  for (const [of, protocol, sent] of [
    [MODEL, "brief2", (body: { readonly instructions: string }) => body.instructions.endsWith(PROTOCOLS.brief2?.words ?? "-")],
    ["claude-haiku-5-5", "stands", (body: { readonly system: string }) => body.system.endsWith(PROTOCOLS.stands?.words ?? "-")],
    [MODEL, "hard", (body: { readonly reasoning: { readonly effort: string } }) => body.reasoning.effort === "high"],
  ] as const) {
    const file = `${db}.sent-${protocol}`;
    const asked = await trial(null, ["--forms=check_tier", `--model=${of}`, `--protocol=${protocol}`], `writes:${file}`).over;
    assert.equal(asked.code, 0, asked.out);
    for (const line of readFileSync(file, "utf8").trim().split("\n")) assert.ok((sent as (body: unknown) => boolean)(JSON.parse(line)), `${protocol}: ${line.slice(0, 200)}`);
  }

  // A claim holds for as long as its test is asked, however long that is.
  const long = storeWith(["page_clear"]);
  const slow = model(long, [], "one", "slow:2000");
  await until(() => answersIn(long).length === 1, "the first is through");
  await until(() => openHolds(long).length === 1, "the rest is being asked");
  // The program that asks renews the claim once by itself, as it begins.
  await until(() => /"hold"[^]*"renew"/.test(readFileSync(`${long}.calls`, "utf8").split('"settle"').at(-1) ?? ""), "it has looked at the claim");
  await new Promise((done) => setTimeout(done, 500));
  inside(long, `UPDATE ai_task SET claimed_until = '${new Date(Date.now() + 2_800).toISOString()}' WHERE kind = 'ask'`);
  await new Promise((done) => setTimeout(done, 3_000));
  assert.equal(openHolds(long).length, 1, "it still asks");
  const [task] = inside<{ id: string; claimed_until: string }>(long, "SELECT id, claimed_until FROM ai_task WHERE kind = 'ask'");
  assert.ok((task?.claimed_until ?? "") > new Date().toISOString(), "it is renewed while it is worked on");
  assert.equal((await slow.over).code, 0);
  console.log("holds stay within --most, a hold is settled with the ledger's sum, a fault is stored as one, a protocol is sent as it is named, and a claim is renewed");
}

/** A test that is of another scoring by now, and a new version whose old answers will do. */
async function tellsOfChange(): Promise<void> {
  const db = storeWith(["check_tier"]);
  assert.equal((await model(db).over).code, 0);
  register(db, "check_tier", { text: (text) => text.replace(/scoring: [0-9a-f]{64}/, `scoring: ${"0".repeat(64)}`) });
  // Its ten answers are there, by another mark.
  for (const { id, item, run } of answersIn(db)) {
    const { whole } = store(db, "one", "read", id);
    store(db, "one", "answer", file("about.json", JSON.stringify({ test: "check_tier@2", model: MODEL, protocol: "plain", item, run: `${run}-b`, failed: [], cost: 0.001, ms: 5 })), file("whole.json", whole));
  }
  const other = await model(db).over;
  assert.equal(other.code, 4, other.out);
  says(other, /not asked: check_tier: its words are of another question or scoring .*register\.ts .*--forms=check_tier.*rescore\.ts --test=check_tier --keep/);
  const again = await begin("rescore.ts", db, ["--test=check_tier@2"]).over;
  assert.equal(again.code, 4, again.out);
  says(again, /!!! check_tier@2: its words are of another question or scoring/);
  // They were scored by another state, as far as their runs' names tell, and it was seen that none turns.
  says(other, /10 stored answers of 1 tests were scored by another state/);
  assert.doesNotMatch((await model(db, ["--dry"]).over).out, /scored by another state/);
  register(db, "check_tier");
  const dry = await model(db, ["--dry"]).over;
  const old = /not asked: check_tier: check_tier@3 lacks 10 answers that an earlier version has.*rescore\.ts .*--test=check_tier --keep.*--anew/;
  says(dry, old, /^0 items of 0 tests/m);
  // It isn't paid for while they may be taken over.
  const waits = await model(db).over;
  assert.equal(waits.code, 4, waits.out);
  says(waits, old);
  assert.equal(answersIn(db).length, 20);
  assert.equal((await begin("rescore.ts", db, ["--test=check_tier@1", "--keep"]).over).code, 0);
  const done = await model(db).over;
  assert.equal(done.code, 0, done.out);
  says(done, /0 tests to ask, 0 that can't be, 1 that have all their answers/);

  // Those that were asked otherwise than now can't be taken over, and keep no test from being asked; nor do any with --anew.
  const other2 = storeWith(["check_tier", "page_clear"]);
  assert.equal((await model(other2, ["--only=page_clear"]).over).code, 0);
  const asked = wholeOf("check_tier", 2) as Item;
  store(other2, "one", "answer", file("about.json", JSON.stringify({ test: "check_tier@1", model: MODEL, protocol: "plain", item: "check_tier-2", run: "trial-of-old-scored-01234567", failed: [], cost: 0.001, ms: 5 })), file("whole.json", JSON.stringify({ ...asked, asked: `${asked.asked} Please.` })));
  for (const name of ["check_tier", "page_clear"]) register(other2, name, { text: (text) => `${text}\nA new version.` });
  const both = await model(other2).over;
  assert.equal(both.code, 4, both.out);
  says(both, /check_tier@2 lacks 1 answers that an earlier version has, and none of them can be taken over: it was asked otherwise than now, in asked/, /not asked: page_clear: page_clear@2 lacks 10 answers/, /check_tier@2 +10 +10 /);
  const paid = await model(other2, ["--anew"]).over;
  assert.equal(paid.code, 0, paid.out);
  says(paid, /page_clear@2 +10 +10 /);
  console.log("a test of another scoring is told also where it has its answers, with what to do, and what an earlier version has is told before it is paid for again");
}

/** What says status 200 and is no answer, or is one that is of no use, ends the run as silence does. */
async function stopsInTime(): Promise<void> {
  const names = ["check_fair", "check_norm", "check_tier", "table_roles"];
  const asks = async (standIn: string, tests = names): Promise<{ readonly db: string; readonly came: Came }> => {
    const db = storeWith(tests);
    return { db, came: await model(db, [], "one", standIn).over };
  };
  const all = await Promise.all(["unreadable:.", "error200:."].map((standIn) => asks(standIn)));
  for (const { db, came } of all) {
    assert.equal(came.code, 1, came.out);
    says(came, /stopped: the provider answered nothing to several items in a row/, /check_tier@1 .*not reached/, /table_roles@1 .*not reached/);
    areSettled(db);
  }
  // The first call of a test of several turns tells it already.
  const { came: other } = await asks("other:gpt-4o-mini", ["ask_fact", "ask_long"]);
  assert.equal(other.code, 1, other.out);
  says(other, /stopped: another model answered than the one asked: gpt-4o-mini/, /ask_long@1 .*not reached/);
  const { came: uncounted } = await asks("uncounted");
  assert.equal(uncounted.code, 1, uncounted.out);
  says(uncounted, /stopped: 2 tests in a row ended alike: 3 answers state no use/, /check_tier@1 .*not reached/);
  console.log("status 200 with nothing in it, another model and costs that nobody can read end the run after two tests at the most");
}

/** A provider that is there, and refuses some tests or is overloaded for a while. */
async function goesOnAfterThem(): Promise<void> {
  const db = storeWith(["page_clear", "page_worn", "table_roles"]);
  const refused = await model(db, [], "one", "form:^page_").over;
  assert.equal(refused.code, 4, refused.out);
  says(refused, /page_worn@1 .*10 missing: the provider refuses the form of the request/);
  areWhole(db, ["table_roles"]);
  // One item's request alone is refused: the others are asked.
  const one = storeWith(["check_tier"]);
  const but = await model(one, [], "one", "form:-0$").over;
  assert.equal(but.code, 4, but.out);
  says(but, /check_tier@1 .*1 missing: passed over: check_tier-0: the provider refuses the form of the request/);
  assert.equal(answersIn(one).length, 9, but.out);
  areSettled(one);
  // A form that every test is refused for is another matter.
  const names = [...invented.keys()].filter((name) => /^check_/.test(name)).slice(0, 9);
  const every = await model(storeWith(names), [], "one", "form:.").over;
  assert.equal(every.code, 1, every.out);
  says(every, /stopped: 8 tests in a row ended alike: the provider refuses the form/);

  const busy = storeWith(["check_fair", "check_norm", "check_tier"]);
  const overload = file("overload", "");
  const waits = model(busy, [], "one", `busy:${overload}`);
  await comesToSay(waits.child, /waiting: .*status 503/);
  rmSync(overload, { force: true });
  const came = await waits.over;
  assert.equal(came.code, 4, came.out);
  assert.doesNotMatch(came.out, /^stopped/m);
  assert.equal(answersIn(busy).length, 29, came.out);
  // Larger than the account may send in a minute: the provider is there, and no waiting helps. Of one test each asking is so, of
  // one that asks its items three times too, and of one a single item.
  const many = ["ask_again", "check_fair", "check_norm", "check_pairs", "check_tier"];
  const large = storeWith(many);
  const limited = await model(large, [], "one", "too_large:^(ask_again|check_fair|check_norm|check_pairs)-|^check_tier-3$").over;
  assert.equal(limited.code, 4, limited.out);
  assert.doesNotMatch(limited.out, /^stopped|not reached|too fast|waiting: /m);
  for (const name of many.slice(0, 4)) says(limited, new RegExp(`${name}@1 .*10 missing: the request is larger than the provider lets this account send in a minute, .*; namely ${name}-1$`, "m"));
  says(limited, /check_tier@1 .*1 missing: the request is larger than .*; namely check_tier-3$/m);
  assert.equal(answersIn(large).length, 9, limited.out);
  areSettled(large);
  // One that fits with less to be written, and is cut by that, is no answer either.
  const cut = await trial(null, ["--forms=check_tier", "--each=3"], "held_back:-1$").over;
  assert.equal(cut.code, 4, cut.out);
  says(cut, /2 of 3 items were asked/, /^why \(account_limit\): the request is larger than .*; its calls may be charged all the same, and count for nothing; namely check_tier-1 \(\$0\.00\d*[1-9]\d*\)$/m);
  // It is paid for, and once: one answer for each asking, of an item that is asked three times too.
  says(cut, /^calls: (.*; )?3 sent: status 200(;|$)/m);
  const thrice = await trial(null, ["--forms=ask_again"], "held_back:.").over;
  says(thrice, /^calls: (.*; )?3 sent: status 200(;|$)/m, /; namely ask_again-0 \(\$/);

  file("overload", "");
  const long = await model(storeWith(["check_fair", "check_norm", "check_tier"]), [], "one", `busy:${overload}`).over;
  assert.equal(long.code, 1, long.out);
  says(long, /stopped: the provider answered nothing to several items in a row/, /check_tier@1 .*not reached/);
  assert.equal(long.out.match(/waiting: /g)?.length, 1, "it waits once");
  console.log("a test whose form is refused, or that is too large for the account, doesn't keep the others from being asked, and an overload is waited for once before the run is given up");
}

/** Too fast, or overloaded once a test's first item is through: the same test is tried again after the wait. And tests of
 *  which nothing is asked, since the store is gone for a moment or for good. */
async function triesAgain(): Promise<void> {
  const [fast, later] = [file("fast", ""), join(scratch, "later")];
  const [first, second] = [storeWith(["check_norm", "check_tier"]), storeWith(["check_norm", "check_tier"])];
  const runs = [model(first, [], "one", `fast:${fast}`), model(second, [], "one", `busy:${later}`)] as const;
  await Promise.all([
    comesToSay(runs[0].child, /waiting: .*too fast/).then(() => rmSync(fast, { force: true })),
    until(() => answersIn(second).length === 1, "the first is through").then(() => (writeFileSync(later, ""), comesToSay(runs[1].child, /waiting: /))).then(() => rmSync(later, { force: true })),
  ]);
  for (const [n, db] of [first, second].entries()) {
    const came = await runs[n]?.over;
    assert.doesNotMatch(came?.out ?? "", /^stopped/m);
    // An item that was given up in the overload is passed over.
    assert.ok(answersIn(db).length >= (n === 0 ? 20 : 18), came?.out);
  }

  // One that was cut for the account's sake isn't asked again as the others are, since that would be paid for again.
  const rush = join(scratch, "rush");
  const held = storeWith(["check_tier"]);
  const rushed = model(held, [], "one", `held_back:-3$|fast:${rush}`);
  await until(() => answersIn(held).length === 1, "the first is through").then(() => writeFileSync(rush, ""));
  await comesToSay(rushed.child, /waiting: .*too fast/);
  rmSync(rush, { force: true });
  const but = await rushed.over;
  assert.equal(but.code, 4, but.out);
  assert.equal(answersIn(held).length, 9, but.out);
  says(but, /check_tier@1 .*1 missing: passed over: check_tier-3: the request is larger than the provider lets this account send/);
  const [saidIn = assert.fail()] = readdirSync(`${held}.tmp-one`).filter((name) => name.startsWith("ai-trial-said-"));
  assert.equal(readFileSync(join(`${held}.tmp-one`, saidIn, "check_tier.txt"), "utf8").match(/^too large: check_tier-3$/gm)?.length, 1);
  areSettled(held);

  const names = ["check_fair", "check_norm", "check_tier", "check_plan", "check_sides"];
  const gone = storeWith(names);
  howIs(gone, { hold: { nth: 1, fails: 2 } });
  const some = await model(gone).over;
  assert.equal(some.code, 4, some.out);
  assert.equal(answersIn(gone).length, 30, some.out);
  const shut = storeWith(names);
  howIs(shut, { hold: { nth: 1, refuses: true } });
  const none = await model(shut).over;
  assert.equal(none.code, 1, none.out);
  says(none, /stopped: nothing was asked of 4 tests in a row: nothing is asked, since the store didn't hold/);
  console.log("a test is tried again after a wait, and one of which nothing was asked isn't laid to the provider");
}

/** A claim that is lost is told to the program that asks once, however often its renewal fails until that has ended. */
async function stopsItOnce(): Promise<void> {
  const db = storeWith(["page_clear"]);
  const run = model(db, [], "one", "slow:4500");
  await until(() => answersIn(db).length === 1, "the first item is through");
  // The first one's hold may still stand.
  await until(() => inside(db, "SELECT id FROM ai_money WHERE kind = 'hold'").length === 2, "the rest is being asked");
  await new Promise((done) => setTimeout(done, 700));
  inside(db, "UPDATE ai_task SET claimed_by = 'two', claimed_until = '2100-01-01T00:00:00.000Z' WHERE kind = 'ask'");
  const came = await run.over;
  assert.doesNotMatch(came.out, /IS NOT SETTLED/);
  assert.equal(came.out.match(/the claim on page_clear is lost/g)?.length, 1, came.out);
  assert.equal(came.code, 4, came.out);
  assert.equal(answersIn(db).length, 5, "what was under way is kept");
  assert.deepEqual(openHolds(db), []);
  console.log("where a claim is lost the program that asks is told once, and keeps what is under way");
}

/** A test that was queued before is claimed, however many others stand before it in the queue. */
async function findsItsTask(): Promise<void> {
  const names = ["check_fair", "check_norm", "check_tier"];
  const db = storeWith(names);
  for (const test of ["check_fair", "check_norm"]) store(db, "other", "task", "ask", "--test", test, "--model", "claude-haiku-5-5", "--priority", "1");
  assert.equal((await model(db, [], "one", "gone:.").over).code, 1);
  // Those that were tried in vain come last, so that two bad ones don't keep a run from the others.
  const next = await model(db, [], "one", "gone:^check_(fair|norm)-").over;
  assert.equal(next.code, 1, next.out);
  areWhole(db, ["check_tier"]);
  const all = await model(db).over;
  assert.equal(all.code, 0, all.out);
  areWhole(db, names);

  // All are queued already, and the first two are bad: by how often each was claimed the third has its turn.
  const queued = storeWith(names);
  store(queued, "other", "missing", MODEL, "--all", "--queue");
  const bad = () => model(queued, [], "one", "gone:^check_(fair|norm)-").over;
  await bad();
  await bad();
  areWhole(queued, ["check_tier"]);

  // A store that doesn't tell the id yet gives the task by its queue.
  const old = storeWith(["check_tier"]);
  store(old, "other", "task", "ask", "--test", "check_tier", "--model", MODEL);
  howIs(old, { task: { nth: 1, fails: 99, says: "canon: the same task is open already (already_queued)" } });
  const came = await model(old).over;
  assert.equal(came.code, 0, came.out);
  areWhole(old, ["check_tier"]);
  console.log("a test that was queued before is asked, whatever else stands in the queue, and those that were tried least come first");
}

/** An item that has two answers counts once, whether it was asked twice or an earlier version's answer was taken over. */
async function countsItemsOnce(): Promise<void> {
  const db = storeWith(["check_tier"]);
  const five = async (version: number): Promise<void> => {
    const came = await trial(db, [`--forms=check_tier@${version}`, "--each=10", "--items=0,1,2,3,4"]).over;
    assert.equal(came.code, 0, came.out);
  };
  await five(1);
  register(db, "check_tier", { text: (text) => `${text}\nA new version.` });
  await five(2);
  says(await begin("rescore.ts", db, ["--test=check_tier", "--keep"]).over, /0 answers are stored under their test's present version; 10 stood there already/);
  // Ten answers, to five items. What the store writes of them counts no second time when it comes back.
  await five(2);
  store(db, "writer", "export", join(scratch, "back"));
  store(db, "writer", "import", join(scratch, "back"), "--as-counted");
  says(await model(db, ["--dry"]).over, /1 tests to ask/, /5 items of 1 tests/);
  const low = await model(db, ["--most=0.0001"]).over;
  assert.equal(low.code, 4, low.out);
  says(low, /check_tier@2 .*5 missing: the money doesn't fit/);
  const came = await model(db).over;
  assert.equal(came.code, 0, came.out);
  says(came, /check_tier@2 +5 +5 /);
  const items = answersIn(db).filter(({ version }) => version === 2).map(({ item }) => item);
  assert.deepEqual([items.length, new Set(items).size], [15, 10]);
  says(await model(db).over, /0 tests to ask, 0 that can't be, 1 that have all their answers/);
  areSettled(db);
  console.log("an item that has two answers counts once, and those that have none are asked");

  // What was brought in as counted is paid for: a test that has enough of it is asked by its name alone, one that has less is asked.
  const old = storeWith(["check_tier", "check_fair", "page_clear"]);
  const history = join(scratch, "history");
  mkdirSync(history);
  const row = (form: string, items: number, protocol = ""): string => `1,${form},${MODEL},${items},${items},0,0,0,counted,v1,${protocol},0.001,1.0,x\n`;
  writeFileSync(join(history, "forms.csv"), `job,form,model,flawless,items,misleading,missed,misformed,basis,gate,protocol,cost,seconds,file\n${row("check_tier", 10)}${row("check_fair", 4)}${row("page_clear", 10, "brief2")}`);
  store(old, "writer", "import", history);
  // As history they count for no version.
  says(await model(old, ["--dry"]).over, /3 tests to ask/);
  store(old, "writer", "import", history, "--as-counted");
  const others = await model(old).over;
  assert.equal(others.code, 0, others.out);
  says(others, /check_tier@1 has 10 answers that were brought in as counted, and isn't asked again: --only=check_tier/, /2 tests to ask, 0 that can't be, 1 that have all/);
  areWhole(old, ["check_fair", "page_clear"]);
  assert.equal(answersIn(old).length, 20);
  assert.equal((await model(old, ["--only=check_tier"]).over).code, 0);
  areWhole(old, ["check_tier"]);
  console.log("a test that was brought in as counted is asked again only by its name");
}

/** However often a provider was waited for, a place that another session has is waited for as long as ever. */
async function waitsApart(): Promise<void> {
  const names = [...invented.keys()].filter((name) => /^check_/.test(name)).slice(0, 9);
  const db = storeWith([...names, "page_clear"]);
  const other = store(db, "other", "task", "ask", "--test", "page_clear", "--model", MODEL);
  store(db, "other", "claim", other.id);
  // Two waits for each test, 0.4 s each: with the seventh they come to more than the 5 s for a place.
  const run = model(db, [`--only=${names}`], "one", `each_fast:${join(scratch, "count")}`);
  let out = "";
  run.child.stdout?.on("data", (some) => (out += some));
  // One after another, since on a busy machine all seven take longer than is waited for one thing.
  for (let many = 1; many <= 7; many++) await until(() => (out.match(/^ {2}check_\w+@1: /gm)?.length ?? 0) >= many, `${many} tests are over`);
  store(db, "bob", "limit", "openai", "20", "--at-once", "1");
  await comesToSay(run.child, /waiting: as many ask openai already|stopped: /);
  store(db, "other", "release", other.id);
  const came = await run.over;
  assert.equal(came.code, 0, came.out);
  says(came, /waiting: .*too fast/, /waiting: as many ask openai already/);
  areWhole(db, names);
  console.log("what a provider was waited for isn't taken from the time for a place or for money");
}

/** One item in nine whose request is refused is named, and why, and says nothing of the next test. */
async function namesTheRefused(): Promise<void> {
  const names = [...invented.keys()].filter((name) => /^check_/.test(name)).slice(0, 9);
  const db = storeWith(names);
  const first = await model(db, [], "one", "form:-3$").over;
  assert.equal(first.code, 4, first.out);
  assert.equal(answersIn(db).length, 81, first.out);
  for (const name of names) says(first, new RegExp(`${name}@1 .*1 missing: the provider refuses the form of the request; namely ${name}-3$`, "m"));
  assert.doesNotMatch(first.out, /^stopped/m);
  // Each lacks that one alone by now.
  const again = await model(db, [], "one", "form:-3$").over;
  assert.equal(again.code, 4, again.out);
  assert.doesNotMatch(again.out, /^stopped|not reached/m);
  says(again, new RegExp(`${names.at(-1)}@1 .*1 missing: passed over: ${names.at(-1)}-3: the provider refuses the form of the request$`, "m"));
  // Beside one that is given up it is named too.
  const both = await trial(null, ["--forms=check_tier", "--each=6"], "form:-3$|gone:-4$").over;
  says(both, /why \(given_up\): .*given up after 3: check_tier-4; then the provider refuses the form of the request; namely check_tier-3$/m);
  console.log("an item whose request is refused among others is named at once, and tests of which one item is refused don't end the run");
}

/** Two models beside each other on one machine, where the store is slow to take an answer. */
async function leavesOthersAnswers(): Promise<void> {
  const db = storeWith(["page_clear", "check_tier"]);
  // The first one's third answer is held until the check lets it go, however slow the machine is, and at the latest before
  // the program would give the command up (60 s): then it goes on, and the check fails. It stands before the command as all
  // other checks have it, so that these don't rest on it.
  const [letGo, asAll] = [`${db}.go`, join(scratch, "canon-as-all.mjs")];
  writeFileSync(asAll, readFileSync(canon));
  writeFileSync(
    canon,
    `import { appendFileSync, existsSync, statSync, writeFileSync } from "node:fs";
const db = ${JSON.stringify(db)};
if (process.env.CANON_DB === db && process.argv[3] === "answer") {
  appendFileSync(db + ".answers", ".");
  if (statSync(db + ".answers").size === 3) {
    writeFileSync(db + ".at-answer", "");
    for (const end = Date.now() + 50_000; !existsSync(${JSON.stringify(letGo)}) && Date.now() < end; ) await new Promise((done) => setTimeout(done, 20));
  }
}
await import(${JSON.stringify(asAll)});
`,
  );
  const first = model(db, ["--only=page_clear"]);
  await comesTo(db);
  await new Promise((done) => setTimeout(done, 2_200));
  assert.ok(keptIn(db).length > 0);
  const second = await begin("model.ts", db, ["--model=claude-haiku-5-5", "--drafts", "--only=check_tier"]).over;
  assert.equal(second.code, 0, second.out);
  assert.doesNotMatch(second.out, /earlier run/);
  assert.equal(first.child.exitCode, null, "the first one goes on");
  writeFileSync(letGo, "");
  const came = await first.over;
  assert.equal(came.code, 0, came.out);
  areWhole(db, ["page_clear", "check_tier"]);

  // One of a run that is over, which another program sends at the same time.
  const gone = storeWith(["page_clear"]);
  const folder = join(`${gone}.tmp-one`, "ai-trial-to-store");
  mkdirSync(folder, { recursive: true });
  const about = { test: "page_clear@1", model: MODEL, protocol: "plain", item: "page_clear-3", run: "trial-before", failed: [], cost: 0.001, ms: 5, pid: process.pid, born: "0", by: "before" };
  for (const [end, held] of [[".json", about], [".whole.json", {}]] as const) writeFileSync(join(folder, `one${end}`), JSON.stringify(held));
  await new Promise((done) => setTimeout(done, 2_100));
  howIs(gone, { answer: { nth: 1, waits: 1_000 } });
  const meets = model(gone);
  await comesTo(gone);
  for (const end of [".json", ".whole.json"]) rmSync(join(folder, `one${end}`));
  const on = await meets.over;
  assert.equal(on.code, 0, on.out);
  areWhole(gone, ["page_clear"]);
  console.log("an answer that a run still going on is about to send is left to it, and one that another program sent meanwhile stops nobody");
}

/** What the store has to know of an answer for a reader to clear it or not, and what a cut one cost. */
async function knowsWhatFellShort(): Promise<void> {
  const db = storeWith(["ask_long", "page_clear"]);
  // Over a long text each check is stored by what it shows, when it is asked and when it is scored again.
  const poor = await trial(db, ["--forms=ask_long", "--each=1", "--poor"]).over;
  assert.equal(poor.code, 0, poor.out);
  register(db, "ask_long", { text: (text) => `${text}\nMore.` });
  says(await begin("rescore.ts", db, ["--test=ask_long", "--keep"]).over, /1 answers are stored under their test's present version/);
  const long = answersIn(db).map(({ failed }) => JSON.parse(failed) as readonly string[]);
  assert.equal(long.length, 2);
  for (const failed of long) assert.ok(failed.includes("grounding (standing) 0/1, over a long text") && !failed.some((said) => said.includes("long_text")), failed.join("; "));

  // An answer left on the machine by another session's run stays that session's.
  howIs(db, { answer: { nth: 1, fails: 9 } });
  const left = await trial(db, ["--forms=page_clear", "--each=1"]).over;
  assert.match(left.out, /1 ANSWERS ARE NOT IN THE STORE.*--by one/);
  howIs(db, {});
  const [name = assert.fail()] = keptIn(db).filter((one) => !one.endsWith(".whole.json"));
  const folder = join(`${db}.tmp-one`, "ai-trial-to-store");
  const about = JSON.parse(readFileSync(join(folder, name), "utf8"));
  assert.equal(about.by, "one");
  writeFileSync(join(folder, name), JSON.stringify({ ...about, by: "before" }));
  const on = await model(db, ["--only=page_clear"]).over;
  assert.equal(on.code, 0, on.out);
  areWhole(db, ["page_clear"]);
  assert.deepEqual(answersIn(db).filter(({ test }) => test === "page_clear").map(({ by, run }) => by === "before" && run === about.run).filter(Boolean).length, 1);

  // One that names nobody is nobody's to send: it is set aside, not asked again for money, and sent by hand.
  const other = storeWith(["page_clear"]);
  const without = join(`${other}.tmp-one`, "ai-trial-to-store");
  mkdirSync(without, { recursive: true });
  const { by: _, ...nameless } = { ...about, item: "page_clear-7" };
  writeFileSync(join(without, "seven.json"), JSON.stringify(nameless));
  writeFileSync(join(without, "seven.whole.json"), "{}");
  const passed = await model(other).over;
  assert.equal(passed.code, 4, passed.out);
  says(passed, /which doesn't say who asked, is set aside as .*without-asker\/seven: send it by hand .*--by <that session>/, /1 answers of an earlier run are still to be sent/);
  assert.ok(answersIn(other).length === 9 && !answersIn(other).some(({ item }) => item === "page_clear-7"), passed.out);
  const hand = join(without, "without-asker/seven");
  store(other, "before", "answer", `${hand}.json`, `${hand}.whole.json`);
  assert.equal((await model(other).over).code, 0);
  areWhole(other, ["page_clear"]);
  assert.deepEqual(answersIn(other).flatMap(({ item, by }) => (by === "before" ? [item] : [])), ["page_clear-7"]);

  // One that was cut above the least bound is paid for, though the second asking failed by something else, whose own cost
  // nobody knows. What the first one stated is told all the same.
  const cut = await trial(null, ["--forms=check_tier", "--each=1"], "cut_then_form:.").over;
  says(cut, /^why \(form_refused\): .*its calls may be charged all the same, and count for nothing; namely check_tier-0 \(at least \$0\.00\d*[1-9]\d*, the rest not stated\)$/m);
  console.log("what fell short over a long text is stored by its own name, a kept answer stays who asked it's, and a cut one's cost is told");
}

async function asksTheFirst(): Promise<void> {
  const names = ["page_clear", "check_tier"];
  const db = storeWith(names);
  const itemsOf = (name: string) => answersIn(db).filter(({ test }) => test === name).map(({ item }) => item).sort();
  const most = async (first: number): Promise<number> => {
    const dry = await model(db, ["--dry", `--first=${first}`]).over;
    says(dry, new RegExp(`${2 * first} items of 2 tests`));
    return Number(/items of 2 tests: \$([\d.]+) at the most/.exec(dry.out)?.[1]);
  };
  assert.ok((await most(2)) < (await most(10)), "the estimate counts the first alone");
  const over = await model(db, ["--dry", "--first=11"]).over;
  assert.equal(over.code, 1, over.out);

  // One beyond the first is there already: it doesn't stand for one of them.
  assert.equal((await trial(db, ["--forms=page_clear", "--each=10", "--items=7"]).over).code, 0);
  const args = ["--first=2", `--only=${names}`];
  const came = await model(db, args).over;
  assert.equal(came.code, 0, came.out);
  assert.deepEqual(names.map(itemsOf), [["page_clear-0", "page_clear-1", "page_clear-7"], ["check_tier-0", "check_tier-1"]]);
  assert.deepEqual([...new Set(answersIn(db).filter(({ item }) => item !== "page_clear-7").map(({ test }) => test))], names, "in the order of --only");
  areSettled(db);
  assert.equal(inside(db, "SELECT * FROM ai_task WHERE kind = 'ask' AND state = 'done'").length, 0, "a test that lacks some of its ten isn't done in the store");
  says(await model(db, args).over, /0 tests to ask/);

  const rest = await model(db).over;
  assert.equal(rest.code, 0, rest.out);
  areWhole(db, names);
  areSettled(db);
  assert.equal(inside(db, "SELECT * FROM ai_task WHERE kind = 'ask' AND state = 'done'").length, 2);
  console.log("with --first only the first items are asked and reckoned, in the order of --only, and a later run asks the rest and none twice");
}

const PARTS = [asksAndGoesOn, isKilled, waitsForOthers, areTwo, meetsRefusals, passesOver, scoresAgain, keepsPapersOnce, keepsToProtocol, losesItsClaim, settlesWhatIsLeft, meetsProviders, goesOnWithoutThem, isRefused, agrees, tellsOfChange, stopsInTime, goesOnAfterThem, findsItsTask, triesAgain, stopsItOnce, countsItemsOnce, waitsApart, namesTheRefused, leavesOthersAnswers, knowsWhatFellShort, asksTheFirst];
const part = option("part");
try {
  if (part !== undefined) await (PARTS[Number(part) - 1] ?? assert.fail(`there is no part ${part}`))();
  else {
    const left = PARTS.map((_, n) => n + 1);
    await Promise.all(
      Array.from({ length: 2 }, async () => {
        for (let next = left.shift(); next !== undefined; next = left.shift()) {
          const child = spawn(process.execPath, ["--no-warnings", fileURLToPath(import.meta.url), `--store=${real}`, `--part=${next}`], { stdio: "inherit" });
          const code = await new Promise((done) => child.on("close", done));
          if (code !== 0) process.exitCode = 1;
        }
      }),
    );
  }
} catch (failure) {
  console.error(lately.join("\n"));
  throw failure;
} finally {
  for (const child of running) child.kill("SIGKILL");
  rmSync(scratch, { recursive: true, force: true });
}
