// `model.ts` and `rescore.ts` over a store on this machine, which is the real one's own code, with a stand-in for the model:
// claiming, waiting, being broken off and going on, and scoring again. No model is asked, and nothing leaves this machine.
//   node --no-warnings tools/ai-first-tests/model-checks.ts [--store=<path of canon.mjs>] [--part=<1-8>]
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
import { type FormAsked, inventedForms, paperForms, sha256, testFile } from "./test-file.ts";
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
if (own?.fails && nth >= own.nth && nth < own.nth + own.fails) { console.error("canon: the store can't be reached: not now"); process.exit(3); }
if (own?.refuses && nth >= own.nth) { console.error("canon: no such thing (no_such_test)"); process.exit(1); }
}
const isAlive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
for (;;) {
  try { writeFileSync(db + ".turn", String(process.pid), { flag: "wx" }); break; } catch {}
  try { const pid = Number(readFileSync(db + ".turn", "utf8")); if (pid > 0 && !isAlive(pid)) rmSync(db + ".turn"); } catch {}
  await new Promise((done) => setTimeout(done, 5));
}
process.on("exit", () => rmSync(db + ".turn", { force: true }));
process.argv[1] = ${JSON.stringify(real)};
await import(${JSON.stringify(real)});
`,
);
/** What a command does otherwise than well, from its nth call on. */
type How = { readonly [cmd: string]: { readonly nth: number; readonly waits?: number; readonly fails?: number; readonly refuses?: true } };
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
  store(db, "bob", "limit", "openai", `${limit}`, "--at-once", `${atOnce}`);
  for (const name of names) register(db, name);
  return db;
}
/** Looks into the store's own tables, or ages a claim there as time would. */
function inside<Row>(db: string, sql: string): readonly Row[] {
  const base = new DatabaseSync(db, { timeout: 5_000 });
  try {
    return base.prepare(sql).all() as Row[];
  } finally {
    base.close();
  }
}
const lapse = (db: string): unknown => inside(db, "UPDATE ai_task SET claimed_until = '2020-01-01T00:00:00.000Z' WHERE claimed_until IS NOT NULL");
type Stored = { readonly id: string; readonly test: string; readonly version: number; readonly item: string; readonly run: string; readonly failed: string; readonly by: string; readonly protocol: string };
const answersIn = (db: string): readonly Stored[] => inside(db, "SELECT * FROM ai_answer ORDER BY rowid");
/** Each test has its ten items once each. */
function areWhole(db: string, names: readonly string[]): void {
  const all = answersIn(db);
  for (const name of names) assert.deepEqual(all.filter(({ test }) => test === name).map(({ item }) => item).sort(), Array.from({ length: 10 }, (_, n) => `${name}-${n}`).sort(), name);
}
const openHolds = (db: string) => inside<{ id: string }>(db, "SELECT id FROM ai_money h WHERE kind = 'hold' AND NOT EXISTS (SELECT 1 FROM ai_money s WHERE s.hold = h.id)");
const claims = (db: string) => inside(db, "SELECT id FROM ai_task WHERE state = 'open' AND claimed_until IS NOT NULL");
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
function begin(program: string, db: string, args: readonly string[], by = "one"): { readonly child: ChildProcess; readonly over: Promise<Came> } {
  mkdirSync(`${db}.tmp-${by}`, { recursive: true });
  const child = spawn(process.execPath, ["--no-warnings", join(here, program), `--store=${canon}`, ...args], { env: envOf(db, by), stdio: ["ignore", "pipe", "pipe"] });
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
const model = (db: string, args: readonly string[] = [], by = "one") => begin("model.ts", db, [`--model=${MODEL}`, "--drafts", ...args], by);
const howIs = (db: string, how: How): void => {
  rmSync(`${db}.calls`, { force: true });
  for (const cmd of Object.keys(how)) rmSync(`${db}.at-${cmd}`, { force: true });
  writeFileSync(`${db}.how`, JSON.stringify(how));
};
const until = async (is: () => boolean, what: string): Promise<void> => {
  for (const end = Date.now() + 20_000; !is(); await new Promise((done) => setTimeout(done, 10))) if (Date.now() > end) throw new Error(`waited in vain until ${what}`);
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
  console.log("after a signal the hold is settled, the claim released, and the next run asks only what is missing");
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
  says(early, /9 missing: another session has it, or queued it/);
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
  const own = (pid: number | undefined): readonly number[] => {
    const all = execFileSync("ps", ["-eo", "pid=,ppid="], { encoding: "utf8" }).trim().split("\n").map((line) => line.trim().split(/\s+/).map(Number));
    const under = all.flatMap(([one, of]) => (of === pid && one !== undefined ? [one] : []));
    return [...under, ...under.flatMap(own)];
  };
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
  // At once, while the kept answers are too new to be taken for left behind.
  const next = await model(all).over;
  areWhole(all, ["page_worn"]);
  assert.deepEqual(keptIn(all), []);
  says(next, new RegExp(`still held: ${openHolds(all)[0]?.id}`), /an answer of an earlier run is now in the store/);
  const last = await model(all).over;
  says(last, /0 tests to ask/, /still held: h/);
  console.log("where all of it is killed, its hold is named until it is settled, and its answers are sent and not asked again");
}

async function waitsForOthers(): Promise<void> {
  const db = storeWith(["page_clear", "check_tier"], 20, 1);
  const other = store(db, "other", "task", "ask", "--test", "check_tier", "--model", "gpt-6-luna");
  store(db, "other", "claim", other.id);
  const waits = model(db, ["--only=page_clear"]);
  await until(() => existsSync(`${db}.calls`) && /"claim"/.test(readFileSync(`${db}.calls`, "utf8")), "it wants to claim");
  await new Promise((done) => setTimeout(done, 700));
  assert.equal(answersIn(db).length, 0);
  store(db, "other", "release", other.id);
  const came = await waits.over;
  assert.equal(came.code, 0, came.out);
  says(came, /waiting: as many ask openai already/);
  areWhole(db, ["page_clear"]);
  store(db, "other", "claim", other.id);
  register(db, "page_clear", { text: (text) => `${text}\nmore` });
  const vain = await model(db, ["--only=page_clear"]).over;
  assert.equal(vain.code, 1, vain.out);
  says(vain, /stopped: as many ask openai already/);
  assert.equal(answersIn(db).length, 10);

  const poor = storeWith(["check_tier"], 1);
  const { hold } = store(poor, "other", "hold", "openai", "0.99", "--for", "another run");
  const patient = model(poor);
  await until(() => existsSync(`${poor}.calls`) && /"claim"/.test(readFileSync(`${poor}.calls`, "utf8")), "it has claimed");
  await new Promise((done) => setTimeout(done, 700));
  assert.equal(answersIn(poor).length, 0);
  store(poor, "other", "settle", hold, "0.01");
  const rich = await patient.over;
  assert.equal(rich.code, 0, rich.out);
  says(rich, /waiting: \$0\.010000 is left/);
  areWhole(poor, ["check_tier"]);
  areSettled(poor);
  const none = storeWith(["check_tier"], 0.001);
  const refused = await model(none).over;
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
  assert.deepEqual([one.code, two.code], [0, 0], one.out + two.out);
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
  const about = (item: string, test: string) => JSON.stringify({ test, model: MODEL, protocol: "plain", item, run: "trial-before", failed: [], cost: 0.001, ms: 5 });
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
  assert.equal(came.code, 0, came.out);
  areWhole(db, ["page_clear"]);
  assert.equal(answersIn(db).find(({ item }) => item === "page_clear-3")?.run, "trial-before");
  assert.deepEqual(keptIn(db), []);
  assert.deepEqual(readdirSync(join(folder, "refused")).sort(), ["page_clear-4.json", "page_clear-4.whole.json", "page_clear-4.why", "page_clear-5.whole.json", "page_clear-5.why"]);
  says(came, /the store refuses an answer of an earlier run, which is set aside as .*page_clear-4: .*no_such_test/, /2 answers of earlier runs were refused/, /page_clear@1 +9 +9 /);
  console.log("a kept answer is sent later and not asked again; one that the store refuses is set aside, and the run goes on; a store that is gone for a moment is asked again");

  const gone = storeWith(["page_clear", "check_tier"]);
  howIs(gone, { answer: { nth: 1, fails: 99 } });
  const lost = await model(gone).over;
  assert.equal(lost.code, 1, lost.out);
  says(lost, /1 ANSWERS ARE NOT IN THE STORE/, /stopped: the store lacks what stands above/, /1 answers? are not|not reached/);
  assert.deepEqual([answersIn(gone).length, keptIn(gone).length], [0, 2]);
  areSettled(gone);
  howIs(gone, { settle: { nth: 1, fails: 99 } });
  const open = await model(gone).over;
  assert.equal(open.code, 1, open.out);
  says(open, /THE HOLD h\w+ IS NOT SETTLED/, /still held: h/);
  assert.equal(openHolds(gone).length, 1);
  howIs(gone, { status: { nth: 1, fails: 99 } });
  says(await model(gone).over, /stopped: canon: the store can't be reached/);
  howIs(gone, { hold: { nth: 1, refuses: true } });
  const shut = await model(gone).over;
  assert.equal(shut.code, 1, shut.out);
  says(shut, /the first call of two tests in a row failed|the first call of|missing: nothing is asked, since the store didn't hold/);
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
  assert.equal(some.code, 0, some.out);
  areWhole(not, ["page_clear"]);
  assert.equal(answersIn(not).length, 10);
  says(some, /not asked: check_tier: its words are of another question or scoring/, /not asked: draft_note: its sentences are to be read/, /not asked: real_fact: its papers have the form in 2 folders, (old, new|new, old)/);
  says(await begin("model.ts", not, ["--model=claude-haiku-5-5", "--drafts", "--only=page_clear", "--dry"]).over, /1 tests to ask/);
  console.log("a test of another scoring, one stored as if code could judge it, and one whose form stands in two folders aren't asked, and it is said why");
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
    const came = await model(db).over;
    says(came, /1 answers stored/, /9 missing: its folder holds only 1 items/);
  }
  register(db, "real_fact", { material: sha256(held), text: (text) => `${text}\nA third.` });
  says(await begin("rescore.ts", db, ["--test=real_fact", "--keep"]).over, /1 answers are stored under their test's present version; 1 stood there already/);
  const kept = answersIn(db).filter(({ version }) => version === 3);
  assert.deepEqual(kept.map(({ run }) => run), [`${answersIn(db).find(({ version }) => version === 2)?.run}-again-3`]);
  console.log("of an item on papers that two runs asked, the latest answer alone is stored again");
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
  says(turned, /12 of 15 answers scored again; passed before 11, now 11/, /turned: check_tier-0, .*: right_answer \(labels\) 0\/1 -> passes/, new RegExp(`turned: check_tier-1, .*${flawed}.*: passes -> .*labels`), /!!! check_tier@1 still has this program's mark/);
  says(turned, /1 of them: it was asked otherwise than now, in asked/, /1 of them: its page would be drawn otherwise now, or its tools answer otherwise/, /1 of them: it was stored without told, tools, shown/);

  register(db, "check_tier", { text: (text) => `${text}\nA new version.` });
  const keeps = () => begin("rescore.ts", db, ["--test=check_tier", "--keep"]).over;
  const kept = await keeps();
  assert.equal(kept.code, 0, kept.out);
  says(kept, /12 answers are stored under their test's present version; 0 stood there already; 3 are not stored/);
  const now = answersIn(db).filter(({ version }) => version === 2);
  assert.deepEqual([now.length, now.filter(({ failed }) => failed !== "[]").length], [12, 1]);
  assert.ok(now.every(({ run }) => run.endsWith("-again-2")));
  assert.equal(inside(db, "SELECT * FROM ai_money WHERE kind = 'hold'").length, 2, "no money is held or spent for it");
  says(await keeps(), /0 answers are stored under their test's present version; 24 stood there already/);
  assert.equal(answersIn(db).filter(({ version }) => version === 2).length, 12);
  // A third version takes each answer once, whether it comes from the first or the second.
  register(db, "check_tier", { text: (text) => `${text}\nA third version.` });
  says(await keeps(), /12 answers are stored under their test's present version; 12 stood there already/);
  assert.equal(answersIn(db).filter(({ version }) => version === 3).length, 12);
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

const PARTS = [asksAndGoesOn, isKilled, waitsForOthers, areTwo, meetsRefusals, passesOver, scoresAgain, keepsPapersOnce];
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
