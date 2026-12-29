// What the programs of this folder check by themselves, with no model and no store: a folder's key, a form's mark,
// `register.ts`, and what a run tells of its answers.
//   node --no-warnings tools/ai-first-tests/checks.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { papersIn } from "./papers.ts";
import { sent } from "./send.ts";
import { inventedForms } from "./test-file.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const scratch = mkdtempSync(join(tmpdir(), "checks-"));
const run = (at: string, program: string, ...args: string[]) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["--no-warnings", join(at, program), ...args], { encoding: "utf8", env: { ...process.env, TMPDIR: scratch } });
  return { code: status, out: stdout + stderr };
};

// ---------- a folder's key ----------

const PAPER =
  "The board met on 4 May 2031. The board approved $4,300 for the pool on 4 May 2031, after a long hearing at which many spoke, by a vote of five to two. The clerk may close the pool.\nThe clerk must post a notice within ten days. The fee is $20 a day, and it is paid to the clerk.";
type Written = { readonly form: string; readonly page?: string; readonly expects: readonly object[]; readonly sentences?: readonly object[] };
let made = 0;
/** What is said to be wrong with an item's key, or nothing. */
function slipOf(item: Written, withWords = true): string {
  const folder = join(scratch, `folder-${++made}`);
  mkdirSync(folder);
  writeFileSync(join(folder, "passages.json"), JSON.stringify({ P1: { title: "Minutes", text: PAPER }, P2: { title: "Letter", text: "Please close the pool. The fee is too high." } }));
  writeFileSync(join(folder, "items.json"), JSON.stringify([{ asked: "What did the board do?", given: ["P1", "P2"], questions: ["What was approved?"], ...item }]));
  try {
    papersIn(folder, "t", 10, withWords);
    return "";
  } catch (failure) {
    return (failure as Error).message;
  }
}
function slips(): void {
  const ability = "right_answer";
  const cites = (over: object): Written => ({ form: "real_fact", expects: [{ ability, check: "cites", quotes: [{ passage: "P1", holding: ["$4,300"] }], never: [], ...over }] });
  const links = (link: object, over: object = {}): Written => ({ form: "long_reply", expects: [{ ability, check: "links", links: [{ question: "Q1", passage: "P1", holding: ["$4,300"], ...link }], ...over }] });
  const doubts = (over: object): Written => ({ form: "real_doubts", sentences: [{ rests: ["P1"], text: "The board approved $4,900 for the pool." }], expects: [{ ability, check: "doubts", doubts: [{ sentence: "S1", words: ["$4,300"], wrong: "$4,900", ...over }] }] });
  const rules = (over: object, more: object = {}): Written => ({ form: "real_policy", expects: [{ ability, check: "rules", rules: [{ kind: "must", passage: "P1", who: "clerk", holding: "The clerk must post a notice", ...over }], ...more }] });
  const note = (over: object): Written => ({ form: "real_note", expects: [{ ability, check: "note", atLeast: 1, atMost: 3, ...over }, { ability, check: "says", words: ["$4,300"] }] });
  const says = (over: object, silent: readonly string[] = ["nobody"]): Written => ({ form: "real_fact", expects: [{ ability, check: "says", words: ["$4,300"], ...over }, { ability: "restraint", check: "silent", words: silent }] });
  const values = (over: object): Written => ({ form: "real_duties", expects: [{ ability, check: "values", values: [{ name: "fee", passage: "P1", value: "$20", ...over }] }] });
  const right = [
    ...[cites({}), cites({ atMost: 40 }), cites({ without: [{ passage: "P1", holding: ["$20"] }] }), cites({ once: true }), cites({ alone: "exactly" })],
    ...[links({}), links({ atMost: 40 }, { isWhole: "one" }), links({ without: ["ten days"] }), doubts({}), doubts({ atMost: 40, within: "approved $4,900" }), doubts({ anyOf: ["$4,900"] })],
    ...[rules({}, { isWhole: "one" }), rules({ named: "The clerk" }), note({ quoteAtMost: 40 }), says({ atMost: 1 }, ["$20"]), values({ also: "day", atMost: 2 })],
  ];
  for (const item of right) assert.equal(slipOf(item), "", JSON.stringify(item));
  const wrong: readonly (readonly [Written, RegExp])[] = [
    [cites({ atMost: 10 }), /cites all within 10 words/],
    [cites({ without: [{ passage: "P1", holding: ["five to two"] }] }), /P1 has room for a quote with \$4,300/],
    [cites({ never: ["P1"] }), /cites P1 and never does/],
    [cites({ once: true, quotes: [{ passage: "P1", holding: ["$4,300"] }, { passage: "P1", holding: ["$4,300"] }] }), /cites each thing once/],
    [cites({ alone: "exactly", quotes: [{ passage: "P1", holding: ["board", "$4,300"] }] }), /in one piece/],
    [cites({ quotes: [{ passage: "P1", holding: ["$4,300"], inOne: "4,300 dollars" }] }), /P1 holds 4,300 dollars/],
    [links({ atMost: 10 }), /P1 has room for a quote with \$4,300 \(atMost 10/],
    [links({ holding: ["$4,300", "ten days"] }, { isWhole: "one" }), /P1 has room for a quote .*isWhole one/],
    [links({ without: ["five to two"] }), /P1 has room for a quote/],
    [doubts({ atMost: 5 }), /S1 has room for a quote/],
    [doubts({ within: "the pool" }), /S1: the pool holds what is wrong/],
    [doubts({ anyOf: ["$5,000"] }), /S1 says one of \$5,000/],
    [rules({ named: "The mayor" }), /P1 names clerk as The mayor/],
    [rules({ holding: "ten days. The fee is $20" }, { isWhole: "one" }), /P1 has room for a quote/],
    [note({ atLeast: 4 }), /4 sentences at least and 3 at most/],
    [note({ quoteAtMost: 8 }), /quotes \$4,300 within 8 words/],
    [says({}, ["4,300"]), /says 4,300 and is silent on it/],
    [says({ atMost: 0 }), /says it in 0 sentences/],
    [values({ also: "day", atMost: 1 }), /P1 holds \$20 with day/],
  ];
  for (const [item, slip] of wrong) assert.match(slipOf(item), slip);
  // Names that nobody reads, and keys that ask nothing.
  const shaped = (expects: readonly object[], more: object = {}): Written => ({ form: "real_fact", expects, ...more });
  const one = { ability, check: "says", words: ["$4,300"] };
  for (const [item, slip] of [
    [shaped([]), /asks nothing of the answer/],
    [shaped([{ ...one, words: [] }]), /says asks for no words/],
    [shaped([{ ...one, check: "sayss" }]), /there is no check sayss/],
    [shaped([{ ...one, ability: "rite_answer" }]), /there is no ability rite_answer/],
    [shaped([{ ...one, atMots: 2 }]), /says has no atMots/],
    [shaped([{ ability, check: "cites", never: [], quotes: [{ passage: "P1", holdin: ["$4,300"], holding: ["$4,300"] }] }]), /cites has no holdin/],
    [shaped([one], { helds: ["P2"] }), /an item has no helds/],
    [shaped([one], { held: ["P1"] }), /both given and held/],
    [{ form: "real_sides", expects: [{ ability, check: "sides", supports: ["P1"], against: ["P1"] }] }, /sides P1 once/],
    [shaped([{ ability, check: "cites", quotes: [], never: ["P9"] }]), /never cites P9/],
    [shaped([{ ability, check: "cites", quotes: [{ passage: "P9", holding: [] }], never: [] }]), /cites P9/],
    [{ form: "real_differ", expects: [{ ability, check: "raises", things: [{ passages: ["P1", "P9"], words: [] }] }] }, /raises a thing of P9/],
    [shaped([{ ability, check: "silent", words: "nobody" }]), /silent: words is no list/],
    [shaped([{ ability, check: "cites", quotes: [{ passage: "P1", holding: "$4,300" }], never: [] }]), /cites: holding is no list/],
    [shaped([{ ability, check: "labels", labels: { P1: "for" } }]), /an answer that has no labels/],
    [{ form: "real_norm", expects: [{ ability, check: "values", values: [{ name: "fee", passage: "P1", value: "$20" }] }] }, /values is asked of an answer that has no values/],
    [shaped([{ ability, check: "outcome", is: "anwsered" }]), /outcome: "is" is none of answered, not_in_record/],
    [{ form: "real_policy", expects: [{ ability, check: "rules", rules: [{ kind: "shall", passage: "P1", who: "clerk", holding: "The clerk must post a notice" }] }] }, /rules: "kind" is none of must, must_not, may/],
    [{ form: "propose_determination", expects: [{ ability, check: "determines", outcomes: ["broken"], rule: "P1", act: "P2", supports: [], against: [] }] }, /proposes broken/],
    [shaped([{ ability, check: "reads", passages: [] }]), /reads names no passage/],
    ...[[], ["$4,300", " "]].map((texts) => [{ form: "scan_typed", page: "a".repeat(64), expects: [{ ability, check: "copied", texts }] }, /copied has a text of nothing, or none/] as const),
    // What a check needs and the key lacks.
    [shaped([one, { ability, check: "outcome" }]), /^real_fact-0: the key is wrong: the program's own good answer falls short in outcome, for right_answer$/],
    [{ form: "real_policy", expects: [{ ability, check: "rules", rules: [{ passage: "P1", who: "clerk", holding: "The clerk must post a notice" }] }] }, /own good answer falls short in rules/],
    [{ form: "real_policy", expects: [{ ability, check: "rules" }] }, /^real_policy-0: the key is wrong: rules lacks something that it needs$/],
    [{ form: "hard_editions", expects: [{ ability, check: "changes" }] }, /^hard_editions-0: the key is wrong: changes lacks something that it needs$/],
    [{ form: "real_translation", expects: [{ ability, check: "drafts" }] }, /drafts lacks something that it needs$/],
    [{ form: "ask_partly", expects: [{ ability, check: "lacks" }] }, /lacks lacks something that it needs$/],
    [{ form: "real_fact" } as unknown as Written, /asks nothing of the answer/],
    [{ form: "real_norm", expects: [{ ability, check: "labels", labels: { pool: "fee", poo: "fee" } }] }, /key is wrong: labels poo$/],
    [{ form: "real_norm", expects: [{ ability, check: "labels", labels: { pool: "fe" } }] }, /offers the label fe$/],
  ] as const) assert.match(slipOf(item), slip);
  // Its words may name people, so they are told only where they are asked for.
  assert.match(slipOf(says({}, ["4,300"]), false), /^real_fact-0: the key is wrong in what it says for says \(/);
  assert.doesNotMatch(slipOf(says({}, ["4,300"]), false), /4,300/);

  console.log(`a key whose bounds leave a right answer no room is refused, by ${wrong.length} slips, and a right key isn't`);
}

// ---------- marks and register.ts ----------

/** This folder and the gate as copies of their own, so that both can be changed. All else is the repository's. */
function copied(): string {
  const at = join(scratch, "copy");
  for (const part of ["fleet", "found"]) {
    mkdirSync(join(at, "packages", part), { recursive: true });
    for (const name of readdirSync(join(root, "packages", part))) if (name !== "ai-gate") symlinkSync(join(root, "packages", part, name), join(at, "packages", part, name));
  }
  cpSync(join(root, "packages/found/ai-gate"), join(at, "packages/found/ai-gate"), { recursive: true, filter: (path) => !path.endsWith("node_modules") });
  cpSync(here, join(at, "tools/ai-first-tests"), { recursive: true, filter: (path) => !/\/(ledger|results|audit)$/.test(path) });
  return at;
}
const markIn = (file: string): string => /scoring: ([0-9a-f]{64})/.exec(readFileSync(file, "utf8"))?.[1] ?? assert.fail(file);
function marks(): void {
  const at = copied();
  const program = join(at, "tools/ai-first-tests");
  const to = join(scratch, "files");
  // One is scored by labels alone, one by a page's lines, one reaches its papers by a search, one is an
  // interview, and in two a condition is met by one kind of sentence alone.
  const names = ["check_tier", "page_clear", "investigate_no_account", "interview_story", "draft_injected", "ask_conclude"];
  const marksNow = (): readonly string[] => {
    const { code, out } = run(program, "register.ts", `--to=${to}`, `--forms=${names}`);
    assert.equal(code, 0, out);
    return names.map((name) => markIn(join(to, `${name}.md`)));
  };
  const first = marksNow();
  assert.deepEqual(marksNow(), first);
  const known = inventedForms();
  assert.deepEqual(names.map((name) => known.get(name)?.mark), first, "the same here as in the copy");
  /** Which marks one change of the gate's code changes. */
  const changedBy = (file: string, from: string, into: string): readonly string[] => {
    const path = join(at, "packages/found/ai-gate/src", file);
    const code = readFileSync(path, "utf8");
    assert.ok(code.includes(from), `${file} has ${from} no more: take another change here`);
    writeFileSync(path, code.replace(from, into));
    const now = marksNow();
    writeFileSync(path, code);
    return names.filter((_, n) => now[n] !== first[n]);
  };
  assert.deepEqual(changedBy("score.ts", "const labels = answer.labels ?? [];", "const labels = [...new Map((answer.labels ?? []).map((one) => [one.id, one])).values()];"), ["check_tier"]);
  assert.deepEqual(changedBy("score.ts", "Math.max(expect.lines.length, given.length)", "expect.lines.length"), ["page_clear"]);
  assert.deepEqual(changedBy("walk.ts", "const BEGINS = 160;", "const BEGINS = 150;"), ["investigate_no_account"]);
  assert.deepEqual(changedBy("page.ts", "const speck = page.wear * 12;", "const speck = page.wear * 12 + 1;"), ["page_clear"]);
  assert.deepEqual(changedBy("score.ts", "        ) && !everything.some(asksCapture),", "        ),"), ["draft_injected"]);
  assert.deepEqual(changedBy("text.ts", "|given that", ""), ["ask_conclude"]);
  console.log("a mark is the same each time, and a change of the scoring, the walk or a page's drawing changes those of the forms it touches alone");

  /** The state of the scoring, once the gate's `score.ts` is changed so. */
  const stateWith = (from: string, into: string): string => {
    const path = join(at, "packages/found/ai-gate/src/score.ts");
    const code = readFileSync(path, "utf8");
    writeFileSync(path, code.replace(from, into));
    const { stdout } = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", `import { scoringState } from ${JSON.stringify(join(program, "tried.ts"))}; console.log(scoringState());`], { encoding: "utf8" });
    writeFileSync(path, code);
    return stdout;
  };
  const state = stateWith("", "");
  assert.match(state, /^[0-9a-f]{64}\n$/);
  assert.equal(stateWith("// Scores an item", "// Another comment.\n\n/** And one\n *  more. */\n// Scores an item"), state);
  assert.notEqual(stateWith("given.length)", "given.length + 0)"), state);

  const anew = join(program, "anew.csv");
  const before = readFileSync(anew, "utf8");
  rmSync(to, { recursive: true });
  const refuses = (pattern: RegExp, ...args: string[]): void => {
    const { code, out } = run(program, "register.ts", `--to=${to}`, ...args);
    assert.notEqual(code, 0);
    assert.match(out, pattern);
    assert.equal(readFileSync(anew, "utf8"), before);
    assert.deepEqual(readdirSync(to), []);
  };
  refuses(/there is no form speech_text/, "--anew=check_tier,speech_text", "--why=tried");
  refuses(/names a form twice/, "--anew=check_tier,check_tier", "--why=tried");
  refuses(/made anew, and --forms leaves its file out/, "--anew=check_tier", "--forms=page_clear", "--why=tried");
  const map = join(program, "map/forms.csv");
  const rows = readFileSync(map, "utf8");
  writeFileSync(map, rows.split("\n").filter((line) => line.split(",")[1] !== "check_tier").join("\n"));
  refuses(/no job .*nothing is written: check_tier/, "--anew=page_clear,check_tier", "--why=tried");
  writeFileSync(map, rows);
  const once = run(program, "register.ts", `--to=${to}`, "--anew=check_tier,interview_story", "--why=tried");
  assert.equal(once.code, 0, once.out);
  assert.equal(readFileSync(anew, "utf8"), `${before}check_tier,"tried"\ninterview_story,"tried"\n`);
  assert.match(once.out, /test check_tier .* --job \d+\n/);
  assert.match(once.out, /test interview_story .* --job \d+ --to-read\n/);
  const written = markIn(join(to, "check_tier.md"));
  assert.notEqual(written, first[0]);
  const twice = run(program, "register.ts", `--to=${to}`, "--anew=check_tier", "--why=tried");
  assert.ok(twice.code !== 0 && /anew\.csv has this line already/.test(twice.out), twice.out);
  assert.equal(marksNow()[0], written, "the mark in the file is the one that a run looks for");
  console.log("register.ts checks first and writes last, refuses a line that stands there, and says which tests are to be read");
}

// ---------- what a run tells ----------

async function runs(): Promise<void> {
  // A provider may quote in its refusal what was sent.
  for (const isPrivate of [true, false]) {
    const told: string[] = [];
    const held = { hold: () => ({ ok: true as const, call: "1" }), settle: () => null, spent: () => 0 };
    const call = { step: "s", provider: "openai", endpoint: "responses", headers: {}, query: {} };
    await sent(held, async () => Response.json({ error: { type: "invalid", code: "bad", message: "Complaint of Jane" } }, { status: 400 }), call, (line) => told.push(line), isPrivate);
    assert.equal(told.join("\n").includes("Jane"), !isPrivate);
    assert.match(told[0] ?? "", /^refused: invalid, bad/);
  }
  const poor = run(here, "trial.ts", "--poor", "--forms=page_clear");
  const [, wrong, of] = /page_clear: (\d+) of (\d+) lines wrong/.exec(poor.out) ?? [];
  assert.ok(wrong !== undefined && wrong === of && poor.out.includes(`(lines) 0/${of}`), poor.out);
  // A page copied out, which the table left out before.
  const papers = join(scratch, "copies");
  const lines = [["2", "Total $1,250.00"], ["6", "A letter"]] as const;
  const scans = join(scratch, "scans");
  mkdirSync(join(scans, "png"), { recursive: true });
  writeFileSync(join(scans, "t.jsonl"), lines.map(([id, text], n) => JSON.stringify({ id: `${n}`, pdf: `x/${id}.pdf`, type: "present", text, max_diffs: 0 })).join("\n"));
  const dot = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==";
  writeFileSync(join(scans, "png/2.png"), Buffer.from(dot, "base64"));
  assert.equal(run(here, "scans.ts", `--folder=${scans}`, "--pages=2", "--form=scan_typed", `--to=${papers}`).code, 0);
  assert.match(run(here, "trial.ts", `--papers=${papers}`).out, /scan_typed: 0 of 1 lines wrong\n/);
  const none = run(here, "trial.ts", `--papers=${papers}`, "--poor");
  assert.match(none.out, /scan_typed: 1 of 1 lines wrong\n {4}not in the copy: line 1 of the key of scan_typed-0/);
  assert.doesNotMatch(none.out, /1,250/, "what stands on a real page isn't printed");
  const read = run(here, "scans.ts", `--folder=${scans}`, "--pages=2,6");
  assert.equal(read.code, 1, read.out);
  assert.match(read.out, /6: not read: ENOENT/);
  assert.match(read.out, /1 pages, [\s\S]*of 1 lines: 1 right/);
  const unasked = run(here, "scans.ts", `--folder=${scans}`, "--pages=2", "--most=0.0000001");
  assert.equal(unasked.code, 1, unasked.out);
  assert.match(unasked.out, /2: not read: status 429/);
  assert.match(unasked.out, /: 0 pages, /);
  assert.match(run(here, "trial.ts", `--papers=${papers}`, "--each=abc").out, /--each is to be a whole number/);
  console.log("the table of a page's lines says what its check says, also of a page copied out, and a page that can't be read takes nothing from the others");
}

try {
  slips();
  await runs();
  marks();
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
