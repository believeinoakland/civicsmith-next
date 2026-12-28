// The joining of a trial to the tests' store, over a stand-in for the `canon` command: nothing is asked without a test and a
// hold, and a hold is settled once, whatever ends the run.
//   node --no-warnings tools/ai-first-tests/store-checks.ts
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inventedForms, testFile } from "./test-file.ts";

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
function trial(how: How, more: readonly string[] = [], cutOff = false): Promise<Came> {
  const at = join(scratch, `store-${++made}`);
  mkdirSync(at);
  const tests = forms.map((name) => ({ name, version: 2, state: "draft", digest: "a" }));
  writeFileSync(join(at, "how.json"), JSON.stringify({ tests, ...how }));
  const known = inventedForms();
  writeFileSync(join(at, "words"), forms.map((form) => testFile(known.get(form) ?? assert.fail(form), "1", null)).join("\n"));
  return new Promise((resolve) => {
    const program = fileURLToPath(new URL("trial.ts", import.meta.url));
    const child = spawn(process.execPath, ["--no-warnings", program, `--store=${canon}`, `--forms=${forms}`, "--most=0.5", ...more], { env: { ...process.env, CANON_DB: at, TMPDIR: at } });
    let out = "";
    child.stdout.on("data", (some) => (out += some));
    child.stderr.on("data", (some) => (out += some));
    if (cutOff) child.stdout.destroy();
    child.on("close", (code) => {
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
  console.log("each whole answer is sent once under its test, and the hold settled with what the ledger counted");

  for (const how of [
    { tests: [] },
    { tests: forms.map((name) => ({ name, version: 1, state: "draft", digest: "" })) },
    { tests: forms.flatMap((name) => [{ name, version: 1, state: "confirmed", digest: "a" }, { name, version: 2, state: "retired", digest: "a" }]) },
    { broken: "test" },
  ]) {
    const none = await trial(how);
    assert.notEqual(none.code, 0);
    assert.deepEqual([...of(none, "hold"), ...of(none, "settle"), ...of(none, "answer")], []);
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
  const cut = await trial({}, [], true);
  assert.notEqual(cut.code, 0);
  settled(cut);
  console.log("a signal, before the first call or midway, and a failure of the program's own settle the hold once");

  const practice = await trial({}, ["--draw=one"]);
  assert.equal(practice.code, 0, practice.out);
  assert.match(of(practice, "hold")[0] ?? "", /--for practice-/);
  assert.deepEqual(of(practice, "answer"), []);
  settled(practice);
  console.log("practice holds its money and sends no answer");
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
