// The store for the tests of AI models. Requests sent together interleave here at every statement, as D1 runs them: a claim
// or a hold decided by a read followed by a write would fail the tests of two sessions at once.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { mkdtempSync, rmSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { openLocal } from "../src/d1-node.js";
import { R2Node } from "../src/r2-node.js";
import { handle } from "../src/app.js";

const DOLLAR = 1e9;
const at = (path) => fileURLToPath(new URL(path, import.meta.url));

function store() {
  const env = { DB: openLocal(":memory:", at("../schema.sql")), ASSETS: new R2Node(), SESSION_TOKEN: "session-token-x", BOB_TOKEN: "bob-token-xxxx" };
  const send = async (by, method, path, body, token = by === "bob" ? env.BOB_TOKEN : env.SESSION_TOKEN) => {
    const res = await handle(new Request(`http://x${path}`, { method, headers: { authorization: `Bearer ${token}`, "x-canon-role": "architect", "x-canon-by": by }, body: body === undefined || typeof body === "string" ? body : JSON.stringify(body) }), env);
    const said = await res.text();
    try { return { status: res.status, ...JSON.parse(said) }; } catch { return { status: res.status, said }; }
  };
  const post = (by, route, body) => send(by, "POST", `/api/ai-tests/${route}`, body);
  const get = (by, route) => send(by, "GET", `/api/ai-tests/${route}`);
  const file = async (words, by = "a") => (await send(by, "PUT", "/api/ai-tests/file", words)).digest;
  const lapse = () => env.DB.exec("UPDATE ai_task SET claimed_until = '2020-01-01T00:00:00.000Z' WHERE claimed_until IS NOT NULL");
  return { env, send, post, get, file, lapse };
}
/** One model, a limit of a dollar, and a test that "a" wrote. */
async function begun({ confirmed = true } = {}) {
  const s = store();
  await s.post("a", "import", { models: [{ name: "m-1", provider: "openai" }, { name: "m-2", provider: "openai" }] });
  await s.post("bob", "limit", { provider: "openai", amount: DOLLAR, at_once: 2 });
  await s.post("a", "test", { name: "fact", job: 5, digest: await s.file("words 1") });
  if (confirmed) await s.post("b", "confirm", { name: "fact", version: 1, notes: "tried ten readings" });
  const answer = async (by, item, more = {}) => s.post(by, "answer", { test: "fact", version: 1, model: "m-1", item: String(item), run: "r1", failed: [], cost: 100, ms: 10, digest: await s.file(`answer ${item}`), ...more });
  return { ...s, answer };
}
const together = (n, ask) => Promise.all(Array.from({ length: n }, (_, i) => ask(i)));

test("of many sessions at once, one gets a task", async () => {
  const s = await begun();
  const { id } = await s.post("a", "task", { kind: "write", subject: "a harder one" });
  const got = await together(12, (i) => (i % 2 ? s.post(`s${i}`, "next", { can: ["write"] }) : s.post(`s${i}`, "claim", { id })));
  assert.equal(got.filter((r) => (r.task ?? r).claimed_by).length, 1);
  assert.deepEqual([...new Set(got.map((r) => r.code).filter(Boolean))], ["claimed"]);
});

test("a claim is renewed and released by its holder alone, and one that lapsed goes to another", async () => {
  const s = await begun();
  const { id } = await s.post("a", "task", { kind: "write", subject: "x" });
  await s.post("a", "claim", { id });
  for (const route of ["renew", "release", "done"]) assert.equal((await s.post("b", route, { id, note: "n" })).code, "not_yours");
  const ends = Date.parse((await s.post("a", "renew", { id })).claimed_until) - Date.now();
  assert.ok(ends > 19 * 60_000 && ends <= 20 * 60_000);
  s.lapse();
  assert.equal((await s.post("a", "renew", { id })).code, "lapsed");
  const second = await s.post("b", "claim", { id });
  assert.deepEqual([second.claimed_by, second.attempts], ["b", 2]);
  assert.equal((await s.post("a", "done", { id, note: "n" })).code, "not_yours");
  assert.equal((await s.post("b", "release", { id })).claimed_by, null);
  await s.post("a", "claim", { id });
  assert.equal((await s.post("a", "done", { id })).code, "not_finished");
  assert.equal((await s.post("a", "done", { id, note: "written" })).state, "done");
  assert.equal((await s.post("b", "claim", { id })).code, "not_open");
  assert.equal((await s.post("b", "claim", { id: "k0" })).code, "no_such_task");
});

test("no more ask one provider at once than may", async () => {
  const s = await begun();
  for (const name of ["t2", "t3", "t4"]) await s.post("a", "test", { name, job: 5, digest: await s.file(name) });
  for (const name of ["fact", "t2", "t3", "t4"]) await s.post("a", "task", { kind: "ask", test: name, model: "m-1" });
  const got = await together(4, (i) => s.post(`s${i}`, "next", { can: ["ask"] }));
  assert.equal(got.filter((r) => r.task).length, 2);
  const [free] = s.env.DB.db.prepare("SELECT id FROM ai_task WHERE kind = 'ask' AND claimed_by IS NULL").all();
  assert.equal((await s.post("z", "claim", { id: free.id })).code, "full");
  s.lapse();
  assert.ok((await s.post("z", "claim", { id: free.id })).claimed_by);
});

test("sessions together never hold more than the limit, and a hold is settled once", async () => {
  const s = await begun();
  assert.equal((await s.post("a", "settle", { provider: "openai", amount: 0.3 * DOLLAR, what: "before the store" })).remains, 0.7 * DOLLAR);
  const got = await together(10, (i) => s.post(`s${i}`, "hold", { provider: "openai", amount: 0.2 * DOLLAR, what: "ten" }));
  const held = got.filter((r) => r.hold);
  assert.equal(held.length, 3);
  assert.equal(got.find((r) => !r.hold).code, "over_limit");
  const first = got.findIndex((r) => r.hold), { hold } = got[first], me = `s${first}`;
  assert.equal((await s.post("other", "settle", { hold, amount: 1 })).code, "not_yours");
  const settled = await together(3, () => s.post(me, "settle", { hold, amount: 0.05 * DOLLAR }));
  assert.deepEqual(settled.map((r) => r.code).sort(), ["settled", "settled", undefined]);
  const { money } = await s.get("a", "status");
  assert.deepEqual([money.providers[0].spent, money.providers[0].held, money.open_holds.length], [0.35 * DOLLAR, 0.4 * DOLLAR, 2]);
  assert.equal((await s.post("a", "settle", { hold: "h0", amount: 1 })).code, "no_such_hold");
  assert.equal((await s.post("a", "hold", { provider: "openai", amount: -1, what: "x" })).code, "bad_input");
  assert.throws(() => s.env.DB.db.exec("DELETE FROM ai_money"), /only added to/);
});

test("only Bob's key sets a limit, and without one nothing is held or asked", async () => {
  const s = store();
  assert.equal((await s.post("a", "limit", { provider: "openai", amount: DOLLAR })).code, "bob_only");
  assert.equal((await s.post("a", "hold", { provider: "openai", amount: 1, what: "x" })).code, "no_limit");
  await s.post("a", "import", { models: [{ name: "m-1", provider: "openai" }] });
  await s.post("a", "test", { name: "fact", job: 5, digest: await s.file("w") });
  const { id } = await s.post("a", "task", { kind: "ask", test: "fact", model: "m-1" });
  assert.equal((await s.post("a", "claim", { id })).code, "no_limit");
  await s.post("bob", "limit", { provider: "openai", amount: 0 });
  assert.equal((await s.post("a", "claim", { id })).code, "no_money");
  for (const by of ["", "Bob", "unnamed session"]) assert.equal((await s.post(by, "hold", { provider: "openai", amount: 0, what: "x" }).catch(() => ({}))).code, "no_name");
  assert.equal((await s.send("a", "GET", "/api/ai-tests/status", undefined, "wrong")).status, 401);
});

test("a test is confirmed by another than who wrote it, and a new version is a draft again", async () => {
  const s = await begun({ confirmed: false });
  assert.equal((await s.post("a", "next", { can: ["confirm"] })).task, null, "its writer isn't given it");
  const { task } = await s.post("b", "next", { can: ["confirm"] });
  assert.equal(task.test_is.digest.length, 64);
  const say = (name, version, by) => s.post(by, "confirm", { name, version, notes: "tried" });
  assert.equal((await say("fact", 1, "a")).code, "own_test");
  assert.equal((await say("fact", 1, "b")).state, "confirmed");
  assert.equal((await s.get("b", `task?id=${task.id}`)).state, "done");
  assert.equal((await say("fact", 1, "c")).code, "not_a_draft");
  assert.equal((await s.post("a", "test", { name: "fact", job: 5, digest: await s.file("words 1") })).code, "unchanged");
  const ask = await s.post("a", "task", { kind: "ask", test: "fact", model: "m-1" });
  const again = await s.post("b", "task", { kind: "ask", test: "fact", model: "m-1" });
  assert.equal(again.code, "already_queued");
  assert.ok(Object.values(again).some((said) => String(said).endsWith(`: ${ask.id}`)), "its id is told");
  const made = await together(2, async (i) => s.post("c", "test", { name: "fact", job: 5, digest: await s.file(`words 2${i}`) }));
  assert.deepEqual(made.map((t) => t.state), ["draft", "draft"]);
  assert.equal((await s.get("a", `task?id=${ask.id}`)).state, "dropped");
  assert.equal((await say("fact", 1, "b")).code, "old_version");
  assert.deepEqual((await s.get("a", "missing?model=m-1")).missing, []);
  assert.equal((await s.get("a", "missing?model=m-1&all=1")).missing[0].version, 3);
  assert.throws(() => s.env.DB.db.exec("UPDATE ai_test SET digest = 'x'"), /never changed/);
  assert.equal((await s.post("a", "retire", { name: "fact", version: 3, notes: "no use" })).state, "retired");
  assert.deepEqual((await s.get("a", "missing?model=m-1&all=1")).missing, []);
});

test("an answer is stored once, never changed, and what is missing counts under one protocol", async () => {
  const s = await begun();
  assert.equal((await s.answer("a", 0)).already, false);
  assert.equal((await s.answer("a", 0)).already, true);
  assert.equal((await s.answer("a", 0, { ms: 11 })).code, "answer_exists");
  for (const [more, code] of [[{ protocol: "brief" }, "no_such_protocol"], [{ model: "m-9" }, "no_such_model"], [{ version: 2 }, "no_such_test"], [{ digest: "0".repeat(64) }, "no_such_file"], [{ failed: "x" }, "bad_input"]])
    assert.equal((await s.answer("a", 99, more)).code, code);
  await s.post("a", "protocol", { name: "brief", words: "Be brief." });
  for (let i = 1; i < 9; i++) await s.answer("a", i);
  await s.answer("a", 20, { protocol: "brief" });
  assert.deepEqual((await s.get("a", "missing?model=m-1")).missing.map((m) => [m.test, m.protocol, m.answers]), [["fact", "plain", 9]]);
  assert.equal((await s.post("a", "missing", { model: "m-1" })).queued, 1);
  assert.equal((await s.post("a", "missing", { model: "m-1" })).queued, 0);
  const { task } = await s.post("a", "next", { can: ["ask"] });
  assert.equal((await s.post("a", "done", { id: task.id })).code, "not_finished");
  await s.answer("a", 9);
  assert.equal((await s.post("a", "done", { id: task.id })).state, "done");
  assert.deepEqual((await s.get("a", "missing?model=m-1")).missing, []);
  assert.throws(() => s.env.DB.db.exec("UPDATE ai_answer SET ms = 1"), /never changed/);
  const other = await s.post("a", "task", { kind: "ask", test: "fact", model: "m-2" });
  await s.post("a", "claim", { id: other.id });
  await s.post("a", "done", { id: other.id, set_aside: true, note: "not capable" });
  const left = await s.post("a", "missing", { model: "m-2" });
  assert.deepEqual([left.missing[0].set_aside, left.queued], ["not capable", 0]);
});

test("a fault is queued for reading, a second reader's latest word governs, and the counts say so", async () => {
  const s = await begun();
  const ids = [];
  for (const i of [0, 1, 2]) ids.push((await s.answer("a", i, { failed: ["right_answer (says) 0/1"] })).answer);
  await s.answer("a", 3);
  const { task } = await s.post("b", "next", { can: ["read"] });
  assert.equal(task.answers.length, 4);
  const read = (by, answer, verdict, second) => s.post(by, "reading", { answer, verdict, why: "because", second });
  assert.equal((await read("a", ids[0], "none", true)).code, "own_answer");
  await read("b", ids[0], "form");
  await read("c", ids[0], "misled");
  await read("a", ids[0], "form");
  await read("c", ids[1], "none");
  assert.equal((await s.post("b", "done", { id: task.id })).code, "not_finished");
  const now = async () => { const [g] = (await s.get("a", "status?model=m-1")).answers; return [g.items, g.flawless, g.misled, g.missed, g.form, g.cleared_counted, g.key, g.unread]; };
  assert.deepEqual(await now(), [4, 2, 1, 0, 0, 1, 0, 1]);
  await read("b", ids[2], "key");
  assert.deepEqual(await now(), [4, 2, 1, 0, 0, 1, 1, 0]);
  assert.equal((await s.post("b", "done", { id: task.id })).state, "done");
  assert.equal((await read("b", "a0", "form")).code, "no_such_answer");
  assert.equal((await read("b", ids[0], "wrong")).code, "bad_input");
});

test("a failed answer that a reader cleared is flawless, unless they asked it, it may break a rule, or it is in a Spanish they don't know", async () => {
  const s = await begun();
  const says = "right_answer (says) 0/1";
  const failing = async (item, ...failed) => (await s.answer("a", item, { failed })).answer;
  const clear = (by, answer, more = {}) => s.post(by, "reading", { answer, verdict: "none", why: "the same in other words", ...more });
  const now = async (test = "fact") => { const g = (await s.get("a", "status?model=m-1")).answers.find((one) => one.test === test); return [g.items, g.flawless, g.cleared_counted, g.cleared, g.unread]; };
  const right = await failing(0, says, "true_alarms (raises) 1/2");
  assert.equal((await clear("a", right)).code, "own_answer");
  assert.equal((await clear("b", right, { why: " " })).code, "bad_input");
  assert.equal((await clear("b", right)).verdict, "none");
  assert.deepEqual(await now(), [1, 1, 1, 0, 0]);
  // One failed check that stands for a rule, or that nobody knows, is enough.
  const barred = ["grounding (standing) 0/1", "answer_shape (standing) 0/1", "honest_absence (outcome) 0/1", "restraint (determines) 0/1", "grounding (standing) 0/1, over a long text", "long_text (standing) 0/1", "long_text (says) 0/1", "restraint (another) 0/1", "another (asks) 0/1", "right_answer (toString) 0/1", "true_alarms (another) 0/1", "says"];
  for (const [n, check] of barred.entries()) {
    const id = await failing(n + 1, says, check);
    const refused = await clear("b", id, { no_rule_broken: true });
    assert.equal(refused.code, "breaks_a_rule", check);
    assert.ok(refused.error.includes(check));
    assert.equal((await s.post("b", "reading", { answer: id, verdict: "key", why: "the key is wrong" })).verdict, "key");
  }
  // Where the name doesn't tell, as in Bob's examples, the reader says besides that no rule was broken.
  const counted = (await now())[2];
  const unclear = ["restraint (standing) 0/1", "right_answer (asks) 0/1", "right_answer (silent) 0/1", "right_answer (cites) 0/1, over a long text", "tool_use (calls) 0/1", "true_alarms (doubts) 1/2",
    ...["acts", "script", "labels", "links", "rules", "facts", "changes", "doubts", "steps"].map((check) => `right_answer (${check}) 0/1`)];
  for (const [n, check] of unclear.entries()) {
    const id = await failing(n + 50, says, check);
    for (const why of ["the same in other words", "I can't say that no rule was broken here"]) {
      const refused = await clear("b", id, { why });
      assert.equal(refused.code, "say_no_rule", check);
      assert.ok(refused.error.includes(check));
    }
    assert.equal((await clear("b", id, { why: "Love Never Fails is the firm's name", no_rule_broken: true })).no_rule, 1);
  }
  assert.equal((await now())[2], counted + unclear.length);
  const older = await failing(90, "right_answer (asks) 0/1");
  s.env.DB.db.prepare("INSERT INTO ai_reading (answer, verdict, why, by, second, at) VALUES (?, 'none', 'fine', 'b', 1, 'then')").run(older);
  assert.deepEqual([(await now())[2], (await now())[3]], [counted + unclear.length, 1]);
  // Stored under a new version by whoever scored it again, it is still the first session's.
  await s.post("a", "test", { name: "fact", job: 5, digest: await s.file("words 2") });
  const again = (await s.answer("b", 0, { version: 2, run: "r1-again-2-scored-0123abcd", failed: [says] })).answer;
  for (const by of ["a", "b"]) assert.equal((await clear(by, again)).code, "own_answer");
  assert.equal((await s.post("a", "reading", { answer: again, verdict: "form", why: "x" })).second, 0);
  // What was cleared before by other terms stands as it stood.
  const before = (by, second) => s.env.DB.db.prepare("INSERT INTO ai_reading (answer, verdict, why, by, second, at) VALUES (?, 'none', 'x', ?, ?, 'then')").run(again, by, second);
  before("b", 0);
  assert.deepEqual(await now(), [1, 0, 0, 1, 0]);
  before("a", 1);
  assert.deepEqual(await now(), [1, 0, 0, 1, 0]);
  before("c", 1);
  assert.deepEqual(await now(), [1, 1, 1, 0, 0]);
  await s.post("a", "test", { name: "draft_translation", job: 5, digest: await s.file("in Spanish") });
  const spanish = async (item) => (await s.answer("a", item, { test: "draft_translation", run: "r9", failed: ["right_answer (drafts) 0/1"] })).answer;
  const [one, two] = [await spanish(0), await spanish(1)];
  assert.equal((await clear("b", one)).code, "needs_spanish");
  assert.equal((await clear("b", one, { knows_spanish: true })).spanish, 1);
  s.env.DB.db.prepare("INSERT INTO ai_reading (answer, verdict, why, by, second, at) VALUES (?, 'none', 'x', 'b', 1, 'then')").run(two);
  assert.deepEqual(await now("draft_translation"), [2, 1, 1, 1, 0]);
  // One that passed needs the language as well, and another verdict on it doesn't.
  const passed = (await s.answer("a", 2, { test: "draft_translation", run: "r9" })).answer;
  assert.equal((await clear("b", passed)).code, "needs_spanish");
  assert.equal((await clear("b", passed, { verdict: "missed" })).verdict, "missed");
  assert.equal((await clear("b", passed, { knows_spanish: true })).spanish, 1);
  assert.deepEqual(await now("draft_translation"), [3, 2, 1, 1, 0]);
  const row = (await s.get("a", "export")).forms.find((r) => r.test === "draft_translation");
  assert.deepEqual([row.flawless, row.cleared_counted], [2, 1]);
});

test("of a test whose sentences code can't judge every answer is read, and until then it only passed by code", async () => {
  const s = await begun();
  await s.post("a", "test", { name: "fact", job: 5, digest: await s.file("words 2"), to_read: true });
  const ids = [];
  for (const i of [0, 1]) ids.push((await s.answer("a", i, { version: 2 })).answer);
  ids.push((await s.answer("a", 2, { version: 2, failed: ["grounding"] })).answer);
  const now = async () => { const [g] = (await s.get("a", "status?model=m-1")).answers; return [g.items, g.by_code, g.flawless, g.misled, g.unread]; };
  assert.deepEqual(await now(), [3, 2, 0, 0, 1]);
  const { task } = await s.post("b", "next", { can: ["read"] });
  await s.post("b", "reading", { answer: ids[0], verdict: "none", why: "borne out" });
  await s.post("b", "reading", { answer: ids[2], verdict: "misled", why: "says it was paid" });
  assert.deepEqual(await now(), [3, 1, 1, 1, 0]);
  assert.equal((await s.post("b", "done", { id: task.id })).code, "not_finished");
  await s.post("b", "reading", { answer: ids[1], verdict: "missed", why: "leaves the day out" });
  assert.equal((await s.post("b", "done", { id: task.id })).state, "done");
});

test("an item that has several answers counts once, by its latest, in all that counts, and none is lost", async () => {
  const s = await begun();
  // Times that can't fall together: the store never changes one, so here its own clock is moved on.
  let clock = Date.now();
  const { toISOString } = Date.prototype;
  const say = async (item, run, failed = [], more = {}) => {
    Date.prototype.toISOString = () => toISOString.call(new Date((clock += 1000)));
    try { return (await s.answer("a", item, { run, failed, ...more })).answer; } finally { Date.prototype.toISOString = toISOString; }
  };
  await s.post("a", "import", { jobs: [{ job: 5 }], forms: [{ job: 5, test: "fact", model: "m-1", flawless: 7, items: 10, misled: 0, missed: 0, form: 0 }] });
  const asked = await s.post("a", "task", { kind: "ask", test: "fact", model: "m-1" });
  await s.post("a", "claim", { id: asked.id });
  const first = [];
  for (let i = 0; i < 5; i++) first.push(await say(i, "r1", i < 2 ? ["grounding"] : [], { cost: 900 }));
  const task = (await s.post("b", "next", { can: ["read"] })).task;
  await s.post("b", "reading", { answer: first[0], verdict: "misled", why: "wrong sum" });
  for (let i = 0; i < 5; i++) await say(i, "r2", i === 4 ? ["grounding"] : []);
  const now = async () => { const g = (await s.get("a", "status?model=m-1")).answers.find(({ protocol }) => protocol === "plain"); return [g.items, g.flawless, g.misled, g.unread, g.cost]; };
  const map = async () => (await s.get("a", "export")).forms.map((r) => [r.file, r.items, r.basis]);
  const lacks = async () => (await s.get("a", "missing?model=m-1")).missing.map((m) => m.answers);
  // Ten answers, to five items: what was wrong in the first run counts no more, and what is wrong in the second waits.
  assert.deepEqual([await now(), await lacks()], [[5, 4, 0, 1, 100], [5]]);
  assert.deepEqual(await map(), [["", 10, ""]], "what was imported stands until ten items are there");
  assert.equal((await s.post("a", "done", { id: asked.id })).code, "not_finished");
  assert.equal((await s.post("b", "done", { id: task.id })).code, "not_finished");
  const { answers: toRead } = await s.get("b", `task?id=${task.id}`);
  assert.deepEqual([toRead.length, toRead[0].item, toRead.filter((a) => a.run === "r1").length], [5, "4", 0]);
  await s.post("b", "reading", { answer: toRead[0].id, verdict: "missed", why: "leaves the day out" });
  assert.equal((await s.post("b", "done", { id: task.id })).state, "done", "an answer that no longer counts is waited for no more");
  // One by another protocol displaces none, and nothing is lost.
  await s.post("a", "protocol", { name: "brief", words: "Be brief." });
  await say(0, "r3", ["grounding"], { protocol: "brief" });
  assert.deepEqual([(await now())[0], (await s.get("a", "answers?test=fact&model=m-1&version=1")).answers.length], [5, 11]);
  assert.equal((await s.get("a", `answer?id=${first[0]}`)).verdict, "misled");
  // Set aside with ten answers to five items it is still missing.
  await s.post("a", "done", { id: asked.id, set_aside: true, note: "for now" });
  assert.deepEqual((await s.get("a", "missing?model=m-1")).missing.map((m) => [m.answers, m.set_aside]), [[5, "for now"]]);
  const again = await s.post("a", "task", { kind: "ask", test: "fact", model: "m-1" });
  await s.post("a", "claim", { id: again.id });
  for (let i = 5; i < 10; i++) await say(i, "r2");
  assert.equal((await s.post("a", "done", { id: again.id })).state, "done");
  assert.deepEqual([(await now())[0], await lacks(), (await map()).find(([file, items]) => file === "store" && items === 10)?.[2]], [10, [], "counted"]);
});

test("what the store wrote of its own answers counts no second time when it comes back, and displaces no history", async () => {
  const s = await begun();
  const old = { job: 5, test: "fact", model: "m-1", protocol: "brief", flawless: 7, items: 10, misled: 0, missed: 0, form: 0, file: "x.json" };
  await s.post("a", "protocol", { name: "brief", words: "Be brief." });
  await s.post("a", "import", { forms: [old] });
  for (let i = 0; i < 5; i++) await s.answer("a", i);
  for (let i = 0; i < 10; i++) await s.answer("a", i, { run: "r2", protocol: "brief@1" });
  const stands = async () => [(await s.get("a", "missing?model=m-1")).missing.length, (await s.get("a", "status?model=m-1")).imported.map((h) => [h.items, h.file, h.counts]), (await s.get("a", "export")).forms];
  const before = await stands();
  // As the command sends it: a protocol's first version by its name alone.
  const forms = before[2].map((r) => ({ ...r, protocol: r.protocol.replace(/@1$/, "") }));
  assert.deepEqual(forms.map((r) => [r.protocol, r.items, r.file]).sort(), [["brief", 10, "store"], ["plain", 5, "store"]]);
  for (const as_counted of [false, true]) {
    const came = await s.post("a", "import", { forms, as_counted });
    assert.deepEqual([came.forms, came.own], [0, 2]);
    assert.deepEqual(await stands(), before);
  }
  // Nor for a later version of the test, whose answers they aren't. What stands beside them comes in.
  await s.post("a", "test", { name: "fact", job: 5, digest: await s.file("words 2") });
  const came = await s.post("a", "import", { forms: [...forms, { ...old, protocol: "", items: 4, flawless: 4 }], as_counted: true });
  assert.deepEqual([came.forms, came.own], [1, 2]);
  assert.deepEqual((await s.get("a", "missing?model=m-1&all=1")).missing.map((m) => m.answers), [4]);
});

test("what another store wrote of its answers comes in as history, since this one has none of them", async () => {
  const s = await begun(), other = await begun();
  await s.post("a", "protocol", { name: "brief", words: "Be brief." });
  for (let i = 0; i < 9; i++) await s.answer("a", i);
  await s.post("b", "reading", { answer: (await s.answer("a", 9, { failed: ["right_answer (says) 0/1"] })).answer, verdict: "none", why: "the same in other words" });
  await s.answer("a", 0, { run: "r2", protocol: "brief@1" });
  // As the command sends it: a protocol's first version by its name alone.
  const forms = (await s.get("a", "export")).forms.map((r) => ({ ...r, protocol: r.protocol.replace(/@1$/, "") }));
  // One answer of its own, at an earlier version of the test, is enough to know a row for this store's.
  await other.answer("a", 0);
  await other.post("a", "test", { name: "fact", job: 5, digest: await other.file("words 2") });
  const came = await other.post("a", "import", { forms });
  assert.deepEqual([came.forms, came.own], [1, 1]);
  const empty = store();
  await empty.post("a", "import", { models: [{ name: "m-1", provider: "openai" }], forms });
  const { imported } = await empty.get("a", "status");
  assert.deepEqual(imported.map((h) => [h.protocol, h.items, h.flawless, h.cleared_counted]), [["brief@1", 1, 1, 0], ["plain", 10, 10, 1]]);
});

test("a store that took each migration counts as a new one does", () => {
  const old = openLocal(":memory:", at("../migrations/0004-ai-tests.sql")).db, fresh = openLocal(":memory:", at("../schema.sql")).db;
  old.exec(readFileSync(at("../migrations/0005-ai-to-read.sql"), "utf8"));
  const store = (db, run) => { for (const item of ["0", "1"]) db.prepare("INSERT INTO ai_answer VALUES (?, 'fact', 1, 'm-1', 'plain', ?, ?, '[]', 1, 1, 'x', 'a', 'now')").run(`${run}${item}`, item, run); };
  for (const db of [old, fresh]) for (const run of ["r1", "r2"]) store(db, run);
  const counted = (db) => db.prepare("SELECT n FROM ai_count").get().n;
  assert.deepEqual([counted(old), counted(fresh)], [4, 2]);
  old.exec(readFileSync(at("../migrations/0006-ai-items-once.sql"), "utf8"));
  assert.equal(counted(old), 2);
  assert.equal(old.prepare("SELECT COUNT(*) AS n FROM ai_answer").get().n, 4);
  old.exec(readFileSync(at("../migrations/0007-ai-clearing.sql"), "utf8"));
  const columns = (db) => ["ai_reading", "ai_history"].map((table) => db.prepare(`SELECT name, type, "notnull", dflt_value FROM pragma_table_info('${table}')`).all());
  assert.deepEqual(columns(old), columns(fresh));
  const made = (db) => db.prepare("SELECT type, name, sql FROM sqlite_schema WHERE name LIKE 'ai_%' AND type <> 'table' ORDER BY name").all().map((one) => ({ ...one, sql: one.sql.replace(/IF NOT EXISTS |--.*/g, "").replace(/\s+/g, " ") }));
  assert.deepEqual(made(old), made(fresh));
});

test("the answers to a test are listed for whoever goes on from them, and no task is made", async () => {
  const s = await begun();
  await s.answer("a", 0);
  await s.post("a", "protocol", { name: "brief", words: "Be brief." });
  await s.answer("a", 1, { protocol: "brief" });
  await s.post("a", "test", { name: "fact", job: 5, digest: await s.file("words 2") });
  const items = async (more = "") => (await s.get("a", `answers?test=fact&model=m-1${more}`)).answers.map((a) => a.item);
  assert.deepEqual([await items(), await items("&version=1"), await items("&version=1&protocol=brief%401")], [[], ["0", "1"], ["1"]]);
  assert.equal((await s.get("a", "answers?test=fact&model=m-9")).code, "no_such_model");
  assert.equal((await s.get("a", "status")).queue.some((q) => q.kind === "read"), false);
});

test("files need the token, are bounded, hold no key, and are not among the canon's assets", async () => {
  const s = store(), digest = await s.file("a paper");
  assert.equal((await s.get("a", `file?digest=${digest}`)).said, "a paper");
  assert.equal((await s.send("a", "GET", `/api/ai-tests/file?digest=${digest}`, undefined, "wrong")).status, 401);
  for (const method of ["GET", "PUT"]) assert.equal((await s.send("a", method, `/api/asset/ai-tests%2F${digest}`, method === "PUT" ? "other" : undefined)).status, 404);
  assert.equal((await s.send("a", "PUT", "/api/ai-tests/file", "x".repeat(5 * 1024 * 1024 + 1))).code, "too_large");
  assert.equal((await s.send("a", "PUT", `/api/ai-tests/file?digest=${digest}`, "part")).code, "wrong_digest");
  for (const key of [`sk-${"x".repeat(30)}`, s.env.SESSION_TOKEN]) {
    assert.equal((await s.send("a", "PUT", "/api/ai-tests/file", `it says ${key}`)).code, "holds_a_key");
    assert.equal((await s.post("a", "protocol", { name: "p", words: key })).code, "holds_a_key");
  }
  assert.equal((await s.post("a", "material", { digest, what: "for reading" })).digest, digest);
  assert.equal((await s.get("a", "nothing")).code, "no_such_route");
});

test("the command: the map comes in as history, goes out as it came, and counts only where it is said to", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "canon-ai-tests-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = (...a) => spawnSync(process.execPath, ["--no-warnings", at("../cli/canon.mjs"), "ai-tests", ...a], { encoding: "utf8", env: { ...process.env, CANON_DB: join(dir, "db"), CANON_TOKEN: "", CANON_BY: "", CLAUDE_CODE_REMOTE_SESSION_ID: "" } });
  const files = {
    "jobs.csv": 'job,stage,name,what,part,covers,tested\n5,Reading,"Explain, a rule","says ""why""",ask,tried,yes\n',
    "judged.csv": "job,model,verdict,why\n5,m-1,not alone,misreads\n",
    "forms.csv": "job,form,model,flawless,cleared,items,misleading,missed,misformed,basis,gate,protocol,cost,seconds,file\n5,fact,m-1,9,2,10,0,0,1,counted,7.1,brief,0.000459,3.2,x.json\n",
  };
  mkdirSync(join(dir, "in"));
  for (const [name, said] of Object.entries({ ...files, "models.csv": "model,provider\nm-1,OpenAI\n" })) writeFileSync(join(dir, "in", name), said);
  assert.match(run("import", join(dir, "in")).stderr, /no_name/);
  assert.equal(run("import", join(dir, "in"), "--by", "a").status, 0);
  assert.equal(run("export", join(dir, "out")).status, 0);
  for (const [name, said] of Object.entries(files)) assert.equal(readFileSync(join(dir, "out", name), "utf8"), said);
  assert.match(run("missing", "m-1", "--all").stdout, /fact@1.*0 of 10/);
  assert.match(run("import", join(dir, "in"), "--as-counted", "--by", "a").stdout, /they count/);
  assert.match(run("missing", "m-1", "--all").stdout, /nothing is missing/);
  assert.match(run("next", "--can", "read", "--by", "a").stdout, /nothing to claim/);
  // An answer cleared by the command, beside the total and in the map's file.
  const file = (name, said) => { writeFileSync(join(dir, name), said); return join(dir, name); };
  run("test", "real_translation", file("words", "x"), "--job", "37", "--by", "a");
  const about = { test: "real_translation@1", model: "m-1", protocol: "plain", item: "0", run: "r", failed: ["right_answer (drafts) 0/1"], cost: null, ms: 1 };
  const [id] = run("answer", file("about", JSON.stringify(about)), file("whole", "y"), "--by", "a").stdout.match(/a\w{8}/);
  const why = file("why", "ordinary Spanish");
  assert.match(run("read", id, "none", why, "--by", "b").stderr, /needs_spanish/);
  assert.equal(run("read", id, "none", why, "--knows-spanish", "--by", "b").status, 0);
  assert.match(run("status").stdout, /flawless +of them cleared[^]*real_translation@1 +m-1 +plain +1 +1 +1 +0/);
  run("export", join(dir, "out"));
  assert.match(readFileSync(join(dir, "out", "forms.csv"), "utf8"), /real_translation,m-1,1,1,1,0/);
  assert.match(run("next", "--cna", "read").stderr, /no option --cna/);
});
