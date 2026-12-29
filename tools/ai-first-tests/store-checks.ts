// The joining of a trial to the tests' store, over a stand-in for the `canon` command: nothing is asked without a test and a
// hold, and a hold is settled once, whatever ends the run.
//   node --no-warnings tools/ai-first-tests/store-checks.ts
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { type Item, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import { redrawSet } from "../../packages/found/ai-gate/src/set.ts";
import { inventedForms, paperForms, sha256, testFile } from "./test-file.ts";

const scratch = mkdtempSync(join(tmpdir(), "store-checks-"));
/** The command as it is called here: it writes down each call, and `how` says what it does otherwise than well. */
const canon = join(scratch, "canon.mjs");
writeFileSync(
  canon,
  `import { appendFileSync, copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
const [, , , cmd, ...rest] = process.argv, at = process.env.CANON_DB, how = JSON.parse(readFileSync(at + "/how.json", "utf8"));
const said = cmd === "answer" ? readFileSync(rest[0], "utf8") : rest.join(" ");
const no = (why, code = 1) => { console.error(why); process.exit(code); };
const first = !existsSync(at + "/" + cmd);
writeFileSync(at + "/" + cmd, "");
appendFileSync(at + "/calls", JSON.stringify([cmd, said]) + "\\n");
if (cmd === "answer") appendFileSync(at + "/calls", JSON.stringify(["whole", readFileSync(rest[1], "utf8")]) + "\\n");
if (how.signal === cmd && first) { process.kill(process.ppid, "SIGTERM"); await new Promise((r) => setTimeout(r, 300)); }
if (how.broken === cmd || (how.once === cmd && first)) no("the store can't be reached", 3);
if (cmd === "test") console.log(JSON.stringify(how.tests));
if (cmd === "material") copyFileSync(at + "/words", rest[2]);
if (cmd === "hold") how.refuses ? no("it doesn't fit") : console.log("h1234567  $1.00 left of $2.00");
if (cmd === "missing") console.log("{}");
`,
);
const forms = ["ask_fact", "ask_again", "draft_note"];
type How = { readonly signal?: string; readonly broken?: string; readonly once?: string; readonly refuses?: true; readonly tests?: readonly object[] };
type Came = { readonly code: number | null; readonly out: string; readonly calls: readonly (readonly [string, string])[] };
let made = 0;
const invented = inventedForms();
/** Two questions in the same words, each of a paper of its own that only the tools reach. */
const twins = join(scratch, "twins");
mkdirSync(twins);
const days = ["4 May 2031", "9 June 2032, after a long hearing at which nobody spoke for the plan and many spoke against it"];
writeFileSync(join(twins, "passages.json"), JSON.stringify(Object.fromEntries(days.map((day, n) => [`T${n}`, { title: "Minutes", text: `The board voted to close the pool on ${day}.` }]))));
writeFileSync(
  join(twins, "items.json"),
  JSON.stringify(
    days.map((day, n) => ({
      ...{ form: "real_fact", asked: "On what day did the board vote to close the pool?", held: [`T${n}`] },
      expects: [
        { ability: "right_answer", check: "says", words: [day.split(",")[0]] },
        { ability: "right_answer", check: "cites", quotes: [{ passage: `T${n}`, holding: [day.split(",")[0]] }], never: [] },
      ],
    })),
  ),
);
function trial(how: How, more: readonly string[] = [], cutOff = false, papers: string | null = null, isLeft = false): Promise<Came> {
  const at = join(scratch, `store-${++made}`);
  mkdirSync(at);
  const asked = papers === null ? forms : ["real_fact"];
  const tests = asked.map((name) => ({ name, version: 2, state: "draft", digest: "a", to_read: 1 }));
  writeFileSync(join(at, "how.json"), JSON.stringify({ tests, ...how }));
  const known = papers === null ? invented : paperForms(twins);
  writeFileSync(join(at, "words"), asked.map((form) => testFile(known.get(form) ?? assert.fail(form), "1", null)).join("\n"));
  return new Promise((resolve) => {
    const program = fileURLToPath(new URL("trial.ts", import.meta.url));
    const child = spawn(process.execPath, ["--no-warnings", program, `--store=${canon}`, `--forms=${asked}`, "--most=0.5", ...(papers === null ? [] : [`--papers=${papers}`]), ...more], { env: { ...process.env, CANON_DB: at, TMPDIR: at }, stdio: isLeft ? [null, "pipe", "pipe", "ipc"] : "pipe" });
    let out = "";
    child.stdout?.on("data", (some) => (out += some));
    child.stderr?.on("data", (some) => (out += some));
    // As where the program that began it is killed.
    const leaving = setInterval(() => {
      if (!isLeft || !existsSync(join(at, "answer"))) return;
      clearInterval(leaving);
      child.disconnect();
    }, 10);
    if (cutOff) child.stdout?.destroy();
    // Node tells no "close" of a program that it was cut from.
    child.on(isLeft ? "exit" : "close", (code) => {
      clearInterval(leaving);
      const calls = existsSync(join(at, "calls")) ? readFileSync(join(at, "calls"), "utf8").trim().split("\n").map((line) => JSON.parse(line)) : [];
      resolve({ code, out, calls });
    });
  });
}
const of = ({ calls }: Came, cmd: string): readonly string[] => calls.flatMap(([one, said]) => (one === cmd ? [said] : []));
const settled = (came: Came): number => {
  const all = of(came, "settle");
  assert.equal(all.length, 1, came.out);
  assert.match(all[0] ?? "", /^h1234567 /);
  return Number(all[0]?.split(" ")[1]);
};
const kept = (n: number) => readdirSync(join(scratch, `store-${n}`, "ai-trial-to-store")).length;

try {
  const good = await trial({});
  assert.equal(good.code, 0, good.out);
  assert.deepEqual(of(good, "hold").map((said) => said.split(" ").slice(0, 2)), [["openai", "0.500000000"]]);
  assert.ok(settled(good) > 0);
  const answers = of(good, "answer").map((said) => JSON.parse(said));
  assert.deepEqual(answers.map(({ test }) => test).sort(), forms.map((form) => `${form}@2`).sort());
  for (const { failed, cost, ms, protocol } of answers) assert.ok(failed.length === 0 && cost > 0 && Number.isSafeInteger(ms) && protocol === "plain");
  assert.equal(kept(made), 0);
  // What is stored is enough to draw the item again, letter for letter, and to score its answer as it was scored.
  for (const whole of of(good, "whole").map((said) => JSON.parse(said))) {
    const { version, secret, number } = whole.drawn;
    const again = redrawSet(version, secret, number + 1, sha256, instructionsFor, [version]);
    assert.ok(again.ok);
    const item: Item = JSON.parse(JSON.stringify(again.set.items.find(({ id }) => id === whole.id)));
    for (const part of Object.keys(item) as (keyof Item)[]) assert.deepEqual(whole[part], item[part], part);
    assert.deepEqual(scoreItem(item, whole.expects, whole.runs).checks.filter(({ met, of }) => met < of), whole.failed);
    assert.equal(whole.shown.length, item.times);
  }
  console.log("each whole answer is sent once under its test, with its whole item, and the hold settled with what the ledger counted");

  const alike = await trial({}, ["--each=2"], false, twins);
  assert.equal(alike.code, 0, alike.out);
  const wholes = of(alike, "whole").map((said) => JSON.parse(said));
  const both = of(alike, "answer").map((said) => JSON.parse(said));
  assert.equal(both.length, 2, alike.out);
  for (const { item, failed, cost } of both) {
    const { id, held, runs, ...own } = wholes.find((one) => one.id === item);
    assert.deepEqual(failed, [], alike.out);
    // What it answered is of its own paper, and what it cost of its own calls.
    assert.ok(id === `real_fact-${days.findIndex((day) => held[0].text.includes(day))}`);
    assert.ok(runs.every(({ item }: { item: string }) => item === id));
    assert.equal(own.cost / 1e9, cost);
  }
  assert.notEqual(both[0].cost, both[1].cost);
  console.log("two items that ask the same question each get their own answer, and are sent with it");

  for (const how of [
    { tests: [] },
    { tests: forms.map((name) => ({ name, version: 1, state: "draft", digest: "" })) },
    { tests: forms.flatMap((name) => [{ name, version: 1, state: "confirmed", digest: "a", to_read: 1 }, { name, version: 2, state: "retired", digest: "a", to_read: 1 }]) },
    { broken: "test" },
    // Its sentences are to be read, and the store has it as one that code can judge.
    { tests: forms.map((name) => ({ name, version: 1, state: "draft", digest: "a", to_read: 0 })) },
    { tests: forms.map((name) => ({ name, version: 1, state: "draft", digest: "a" })) },
  ]) {
    const none = await trial(how);
    assert.notEqual(none.code, 0);
    assert.deepEqual([...of(none, "hold"), ...of(none, "settle"), ...of(none, "answer")], []);
  }
  // A key by which every right answer would fail, or that asks for what the answer has no field for.
  // Or by which none can be scored, whatever it lacks. None of its words is told.
  const slips = [
    [{ check: "outcome", is: "anwsered" }, /outcome: "is" is none of answered/],
    [{ check: "labels", labels: { T0: "minutes" } }, /labels is asked of an answer that has no labels/],
    [{ check: "outcome" }, /the program's own good answer falls short in outcome, for right_answer$/m],
    [{ check: "empty" }, /empty lacks something that it needs$/m],
    [{ check: "cites", quotes: [{ passage: "T0" }], never: [] }, /cites lacks something that it needs$/m],
    [{ check: "says" }, /says lacks something that it needs$/m],
  ] as const;
  for (const [n, [wrong, slip]] of slips.entries()) {
    const folder = join(scratch, `wrong-${n}`);
    cpSync(twins, folder, { recursive: true });
    const [item] = JSON.parse(readFileSync(join(folder, "items.json"), "utf8"));
    writeFileSync(join(folder, "items.json"), JSON.stringify([{ ...item, expects: [...item.expects, { ability: "right_answer", ...wrong }] }]));
    const none = await trial({}, [], false, folder);
    assert.ok(none.code === 1 && none.out.includes("real_fact-0: the key is wrong") && slip.test(none.out) && !none.out.includes("4 May"), none.out);
    assert.deepEqual(none.calls, []);
  }
  const refused = await trial({ refuses: true });
  assert.ok(refused.code !== 0 && /didn't hold/.test(refused.out) && !/calls:/.test(refused.out));
  assert.deepEqual([...of(refused, "settle"), ...of(refused, "answer")], []);
  console.log("nothing is held without a test for every form, and nothing asked without a hold");

  const lost = await trial({ once: "answer" });
  assert.equal(lost.code, 0, lost.out);
  assert.equal(of(lost, "answer").length, forms.length + 1);
  assert.equal(kept(made), 0);
  const gone = await trial({ broken: "answer" });
  assert.ok(gone.code === 1 && /3 ANSWERS ARE NOT IN THE STORE/.test(gone.out), gone.out);
  assert.equal(kept(made), 2 * forms.length);
  settled(gone);
  const open = await trial({ broken: "settle" });
  assert.ok(open.code === 1 && /THE HOLD h1234567 IS NOT SETTLED/.test(open.out) && /settle h1234567 0\.\d+/.test(open.out), open.out);
  console.log("an answer that didn't come through is sent again and kept, and a hold that can't be settled is told with its amount");

  const early = await trial({ signal: "hold" });
  assert.equal(early.code, 143, early.out);
  assert.equal(settled(early), 0);
  // Slowed, so that the signal comes while items are being asked.
  const midway = await trial({ signal: "answer" }, ["--each=10", "--pace=9000"]);
  assert.equal(midway.code, 143, midway.out);
  assert.ok(settled(midway) > 0 && of(midway, "answer").length < 30, midway.out);
  // What was asked is on this machine too, where the file of a whole run comes at its end alone.
  const own = readdirSync(join(scratch, `store-${made}`), { recursive: true, encoding: "utf8" }).find((path) => path.endsWith(".jsonl")) ?? assert.fail(midway.out);
  const lines = readFileSync(join(scratch, `store-${made}`, own), "utf8").trim().split("\n").map((line) => JSON.parse(line).id);
  assert.ok(of(midway, "answer").every((said) => lines.includes(JSON.parse(said).item)));
  const left = await trial({}, ["--each=10", "--pace=9000"], false, null, true);
  assert.equal(left.code, 143, left.out);
  assert.ok(settled(left) > 0 && of(left, "answer").length < 30, left.out);
  const cut = await trial({}, [], true);
  assert.notEqual(cut.code, 0);
  settled(cut);
  console.log("a signal, before the first call or midway, the end of the program that began it, and a failure of the program's own settle the hold once");

  // The claim is lost once the money is held, and the program that began it stops it for that too.
  const ending = await trial({ broken: "renew", signal: "settle" }, ["--task=k1234567"]);
  assert.equal(ending.code, 1, ending.out);
  assert.doesNotMatch(ending.out, /IS NOT SETTLED/);
  assert.equal(settled(ending), 0);
  console.log("a first signal while a failure is being settled waits for that");

  const practice = await trial({}, ["--draw=one"]);
  assert.equal(practice.code, 0, practice.out);
  assert.match(of(practice, "hold")[0] ?? "", /--for practice-/);
  assert.deepEqual(of(practice, "answer"), []);
  settled(practice);
  console.log("practice holds its money and sends no answer");
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
