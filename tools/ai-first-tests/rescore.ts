// Scores stored answers again by the key and the scoring that this program has now, and says which turned. It asks no model.
//   node --no-warnings tools/ai-first-tests/rescore.ts --store=<path of canon.mjs> --test=<name or name@version,...>
//     [--model=<id>] [--to=<new folder outside the repository>] [--keep]
//   node --no-warnings tools/ai-first-tests/rescore.ts --from=<folder> [--store=<path of canon.mjs> [--keep]] [--papers=<folder>]
// `--test` fetches a test's answers at the version named, or at every version; `--to` leaves them there as they came, and
// `--from` takes such a folder. The papers of a form come from the store's present test, or from `--papers`. `--keep` stores
// each answer under the test's present version, where all that the AI was shown is the same to the letter.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { instructionsFor } from "../../packages/fleet/agent/contract.ts";
import { type Expect, GATE_VERSION, type Item, type ItemSet, type Run, type SetAnswers, scoreItem } from "../../packages/found/ai-gate/contract.ts";
import { redrawSet } from "../../packages/found/ai-gate/src/set.ts";
import { askOf, formsIn, type Found, inTurn, type Listed, once, Refused, sawNoTurn, type Test } from "./from-store.ts";
import { INCOMPLETE, MODELS } from "./settings.ts";
import { paperForms, sha256 } from "./test-file.ts";
import { scoringState, shownIn } from "./tried.ts";

const AT_ONCE = 8;
const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(keep|(store|test|model|from|to|papers)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const names = given.map((one) => one.split("=")[0]);
if (new Set(names).size !== names.length) throw new Error("an option is given twice, and one would be passed over");
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const [canon, wanted, model, from, to, papers, isKept] = [option("store"), option("test")?.split(","), option("model"), option("from"), option("to"), option("papers"), given.includes("--keep")];
if ((wanted === undefined) === (from === undefined)) throw new Error("give either --test=<name> with --store, or --from=<folder>");
if (canon === undefined && (wanted !== undefined || isKept)) throw new Error("give --store=<path of canon.mjs>");
if (from !== undefined && (to ?? model) !== undefined) throw new Error("--to and --model go with --test");
if (to !== undefined) {
  mkdirSync(to, { mode: 0o700 });
  if (!relative(realpathSync(fileURLToPath(new URL("../..", import.meta.url))), realpathSync(to)).startsWith("..")) {
    rmSync(to, { recursive: true });
    throw new Error("answers are never written into the repository");
  }
}
const ask = canon === undefined ? null : askOf(canon, () => new Promise((done) => setTimeout(done, process.env.CANON_DB ? 50 : 3_000)));

/** What `trial.ts` stores of an item. Answers of before 29 December 2026 lack much of it. */
type Whole = Partial<Item> & {
  readonly id: string;
  readonly form: string;
  readonly run?: string;
  readonly expects: readonly Expect[];
  readonly failed: readonly { readonly ability: string; readonly check: string; readonly met: number; readonly of: number }[];
  readonly runs: readonly Run[];
  readonly drawn?: { readonly version: string; readonly secret: string; readonly number: number } | null;
  readonly shown?: readonly string[];
  /** The state of the scoring by which `failed` came about. */
  readonly scoring?: string;
  /** The test at the version that it was asked by, where it stands under a later one. */
  readonly asked_as?: string;
};
/** An answer, and what the store says of it. */
type Answer = { readonly file: string; readonly whole: Whole; readonly about: (Listed & { readonly test: string; readonly version: number; readonly model: string }) | null };

const read = (file: string, text: string): Answer => {
  const said = JSON.parse(text);
  // As `ai-tests read <id> --json` has it, or the whole answer alone, of which the store's own words aren't known.
  if (typeof said.whole === "string") {
    const { whole, ...about } = said;
    return { file, whole: JSON.parse(whole), about };
  }
  if (typeof said.id !== "string" || !Array.isArray(said.runs)) throw new Error(`${file} is no answer`);
  return { file, whole: said, about: null };
};

// ---------- the answers ----------

const answers: Answer[] = [];
const tests: readonly Test[] = ask === null ? [] : await ask<readonly Test[]>("test");
if (from !== undefined) for (const name of readdirSync(from).sort()) if (name.endsWith(".json")) answers.push(read(name, readFileSync(join(from, name), "utf8")));
if (ask !== null && wanted !== undefined) {
  const at = wanted.flatMap((one) => {
    const [name, version] = one.split("@");
    const found = tests.filter((test) => test.name === name && (version === undefined || test.version === Number(version)));
    if (found.length === 0) throw new Error(`the store has no test ${one}`);
    return found.flatMap((test) => (model === undefined ? Object.keys(MODELS) : [model]).map((of) => [`${test.name}@${test.version}`, of] as const));
  });
  const listed: Listed[] = [];
  await inTurn(at, AT_ONCE, async ([test, of]) => {
    // A model that the store doesn't know was never asked.
    const { answers: own } = await ask<{ answers: readonly Listed[] }>("answers", test, of).catch((failure) => {
      if (failure instanceof Refused && failure.code === "no_such_model" && model === undefined) return { answers: [] };
      throw failure;
    });
    listed.push(...own);
  });
  await inTurn(listed, AT_ONCE, async ({ id }) => {
    const text = JSON.stringify(await ask("read", id));
    if (to !== undefined) writeFileSync(join(to, `${id}.json`), text, { flag: "wx", mode: 0o600 });
    answers.push(read(`${id}.json`, text));
  });
}
answers.sort((a, b) => a.whole.form.localeCompare(b.whole.form) || (a.about?.version ?? 0) - (b.about?.version ?? 0) || a.whole.id.localeCompare(b.whole.id, "en", { numeric: true }) || (a.about?.at ?? "").localeCompare(b.about?.at ?? "") || a.file.localeCompare(b.file));

// ---------- the present key ----------

const scratch = mkdtempSync(join(tmpdir(), "ai-rescore-"));
const present = (name: string): Test | undefined => tests.filter((test) => test.name === name).sort((a, b) => b.version - a.version)[0];
const formOf = ask === null ? null : formsIn(ask, scratch);
const local = papers === undefined ? null : paperForms(papers);
/** The store's present test of a form, as this program asks it, or why there is none. */
const standing = once(async (name): Promise<Found | string> => {
  const test = present(name);
  if (formOf === null) return "no store is given";
  if (test === undefined || test.state === "retired") return "the store has no such test now";
  return formOf(test).catch((failure) => {
    if (failure instanceof Error) return `${test.name}@${test.version}: ${failure.message}`;
    throw failure;
  });
});
type Keyed = { readonly item: Item; readonly expects: readonly Expect[] };
/** A set is drawn again whole, so it is kept for the other answers to it. */
const sets = new Map<string, { readonly set: ItemSet; readonly answers: SetAnswers }>();
/** The item that an answer is to, as this program has it now, or why there is none. */
async function keyOf({ id, form, drawn }: Whole): Promise<Keyed | string> {
  if (drawn === undefined) return "it was stored without what its item was drawn from or whether that was on papers";
  if (drawn === null) {
    const found = local?.get(form) ?? (await standing(form));
    if (typeof found === "string") return `its papers aren't there: ${found}`;
    const { items } = "form" in found && typeof found.form !== "string" ? found.form : (found as { readonly items: readonly Keyed[] });
    return items.find(({ item }) => item.id === id) ?? "its papers have no such item now";
  }
  const { version, secret, number } = drawn;
  const name = `${version} ${secret} ${number}`;
  let set = sets.get(name);
  if (set === undefined) {
    const made = redrawSet(version, secret, number + 1, sha256, instructionsFor, [version]);
    if (!made.ok) return `its set can't be drawn: ${made.code}`;
    set = made;
    sets.set(name, set);
  }
  const item = set.set.items.find((one) => one.id === id);
  return item === undefined ? "this program has no such form now" : { item, expects: set.answers.expects[id] ?? [] };
}
/** What an AI was shown of an item, and what bounded its asking. */
const SHOWN = ["told", "asked", "given", "held", "tools", "page", "member", "answer", "times", "turns"] as const satisfies readonly (keyof Item)[];

// ---------- the scoring ----------

type Failed = Whole["failed"];
type Scored = Answer & { readonly keyed: Keyed; readonly failed: Failed; readonly isTurned: boolean };
const inWords = (failed: Failed): string => failed.map(({ ability, check, met, of }) => `${ability} (${check}) ${met}/${of}`).join(", ") || "passes";
async function scored(answer: Answer): Promise<Scored | string> {
  const { whole } = answer;
  const lacks = [...SHOWN, "shown" as const].filter((part) => whole[part] === undefined);
  // What it lacks is never taken from the present item: that would only suppose that it was asked the same.
  if (lacks.length > 0) return `it was stored without ${lacks.join(", ")}`;
  const keyed = await keyOf(whole);
  if (typeof keyed === "string") return keyed;
  const item: Item = JSON.parse(JSON.stringify(keyed.item));
  const others = SHOWN.filter((part) => !isDeepStrictEqual(item[part], whole[part]));
  if (others.length > 0) return `it was asked otherwise than now, in ${others.join(", ")}`;
  if (!isDeepStrictEqual(whole.runs.map(({ replies }) => shownIn(item, replies)), whole.shown)) return "its page would be drawn otherwise now, or its tools answer otherwise";
  const failed = scoreItem(item, keyed.expects, whole.runs).checks.filter(({ met, of }) => met < of);
  return { ...answer, keyed, failed, isTurned: (failed.length === 0) !== (whole.failed.length === 0) };
}

// ---------- the store ----------

let kept = 0;
let there = 0;
const not: string[] = [];
/** What stands under a present version: each item with the run that asked it, and each with the protocol alone. */
const standsAt = once(async (name): Promise<Set<string>> => {
  const [test, of] = name.split(" ");
  const { answers: own } = (await ask?.<{ answers: readonly Listed[] }>("answers", test ?? "", of ?? "")) ?? { answers: [] };
  return new Set(own.flatMap(({ run, item, protocol }) => [`${run.replace(/-again-\d+-scored-\w+$|-again-\d+$/, "")} ${item}`, `${protocol} ${item}`]));
});
async function keep({ file, whole, about, keyed, failed }: Scored): Promise<void> {
  const test = present(whole.form);
  const found = await standing(whole.form);
  if (ask === null) return;
  if (typeof found === "string" || test === undefined) return void not.push(`${file}: ${typeof found === "string" ? found : "the store has no such test"}`);
  if (about === null || whole.run === undefined) return void not.push(`${file}: the file lacks what the store says of it; fetch it by --test and --to`);
  const at = `${test.name}@${test.version}`;
  const stands = await standsAt(`${at} ${about.model}`);
  // An item counts once, so one whose number was asked under this version already isn't stored beside that. Of two runs before
  // it an invented item was drawn anew, and both are stored; one on papers is the same one, and the latest answer will do.
  const [own, number] = [`${whole.run} ${whole.id}`, `${about.protocol} ${whole.id}`];
  if (about.version === test.version || stands.has(own) || stands.has(number)) return void (there += 1);
  const { cost, ms, model: of, protocol } = about;
  const again: Whole & { readonly gate: string } = { ...whole, asked_as: whole.asked_as ?? `${about.test}@${about.version}`, gate: GATE_VERSION, scoring: scoringState(), failed, expects: keyed.expects };
  const path = join(scratch, `answer-${file}`);
  writeFileSync(`${path}.whole`, JSON.stringify(again, null, 1), { mode: 0o600 });
  // The run's name is made of the first one's, the version and the state of the scoring, so that sent twice it is stored once.
  writeFileSync(path, JSON.stringify({ test: at, model: of, protocol, item: whole.id, run: `${whole.run}-again-${test.version}-scored-${scoringState().slice(0, 8)}`, failed: failed.map((one) => inWords([one])), cost: cost === null ? null : cost / 1e9, ms }), { mode: 0o600 });
  try {
    await ask("answer", path, `${path}.whole`);
    stands.add(own);
    if (whole.drawn === null) stands.add(number);
    kept += 1;
  } catch (failure) {
    if (!(failure instanceof Refused)) throw failure;
    not.push(`${file}: the store refuses it: ${failure.message}`);
  }
}

/** Forms of which a stored answer turned, under the mark that the form still has. */
const unseen = new Set<string>();
try {
  const came: (readonly [Answer, Scored | string])[] = [];
  for (const answer of answers) came.push([answer, await scored(answer)]);
  for (const form of new Set(answers.map(({ whole }) => whole.form))) {
    const own = came.filter(([{ whole }]) => whole.form === form);
    const again = own.flatMap(([, one]) => (typeof one === "string" ? [] : [one]));
    const passed = (list: readonly { readonly failed: Failed }[]): number => list.filter(({ failed }) => failed.length === 0).length;
    const others = own.filter(([{ whole }]) => whole.scoring !== scoringState()).length;
    console.log(`${form}: ${again.length} of ${own.length} answers scored again; passed before ${passed(again.map(({ whole }) => whole))}, now ${passed(again)}${others === 0 ? "" : `; ${others} were scored by another state of the scoring`}`);
    if (again.length < own.length) process.exitCode = INCOMPLETE;
    const stands = formOf === null ? null : await standing(form);
    if (typeof stands === "string") {
      process.exitCode = INCOMPLETE;
      console.log(`  !!! ${stands}`);
    }
    for (const { file, whole, about, failed, isTurned } of again)
      if (isTurned || inWords(failed) !== inWords(whole.failed)) {
        console.log(`  ${isTurned ? "turned" : "still falls short, in other checks"}: ${whole.id}${about === null ? "" : `, ${about.model}, of version ${about.version}`} (${file}): ${inWords(whole.failed)} -> ${inWords(failed)}`);
        const test = present(form);
        // The mark should have changed with the scoring, and the old answers would count beside others scored otherwise.
        if (about !== null && about.version === test?.version && typeof (await standing(form)) !== "string") {
          unseen.add(form);
        }
      }
    const why = Map.groupBy(own.filter(([, one]) => typeof one === "string"), ([, one]) => one as string);
    for (const [said, list] of why) console.log(`  can't be scored again, ${list.length} of them: ${said}: ${list.map(([{ file }]) => file).join(", ")}`);
  }
  // Of these nobody has to be told again.
  sawNoTurn(came.flatMap(([, one]) => (typeof one === "string" || one.about === null || one.isTurned || inWords(one.failed) !== inWords(one.whole.failed) ? [] : [one.about.id])));
  if (unseen.size > 0) {
    process.exitCode = 1;
    console.log(`!!! under the mark that they still have, answers turned of: ${[...unseen].join(", ")}. Make these anew: register.ts --anew=${[...unseen].join(",")} --why=<what changed>`);
  }
  if (answers.length === 0) {
    process.exitCode = INCOMPLETE;
    console.log("there are no answers");
  }
  if (isKept) {
    const again = came.flatMap(([, one]) => (typeof one === "string" ? [] : [one]));
    // The later version of an answer first: one that was stored again before isn't stored a third time from its first. Of
    // two at one version the later one, by when the store took it.
    await inTurn(again.toReversed(), 1, keep);
    console.log(`${kept} answers are stored under their test's present version; ${there} stood there already; ${came.length - again.length + not.length} are not stored`);
    for (const one of not) console.error(`  not stored: ${one}`);
    if (not.length > 0) process.exitCode = 1;
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
