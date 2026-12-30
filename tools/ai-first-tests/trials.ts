// The stand-in runs of `trial.ts`, by which every kind of question is shown to work with no AI: the good stand-in falls
// short in nothing, and the poor one in everything. Each kind is kept in the record of passes by itself
// (`tools/build-cache`, `once.ts`), so that a change of one question, or of one folder of papers, runs that kind alone.
//   node --no-warnings tools/ai-first-tests/trials.ts [--papers=<folder>] [--forms=<name,name>] [--dry]
// `--papers`: every folder in it that holds items, in place of the invented kinds. `--forms`: these kinds alone. `--dry`: says what would run.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { environment } from "../build-cache/src/machine.ts";
import { isHeld, keepIn, ownPasses } from "../build-cache/src/once.ts";
import { type Counted, restsOf } from "../build-cache/src/rests.ts";
import { FORMS } from "./papers.ts";
import { inventedForms } from "./test-file.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(dry|(papers|forms)=.+)$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const papers = option("papers");
const forms = option("forms")?.split(",");
/** Of every kind so many items are asked, the same each time, by so many runs at once. */
const [EACH, DRAW, AT_ONCE] = [10, "proof", 4];
/** Longer than any run takes. */
const MOST_MS = 170_000;

/** The questions themselves count by the items of each kind (below), so what only holds them doesn't count as code, nor
 *  does the gate's version, which every change of a question raises, nor the marks made anew, which only a store asks. */
const GATE = "packages/found/ai-gate/src";
const QUESTIONS = [`${GATE}/forms.ts`, `${GATE}/matters.ts`, `${GATE}/read-forms.ts`, "tools/ai-first-tests/anew.csv"];
const counted: Counted = (file, text) => {
  if (QUESTIONS.includes(file)) return null;
  if (file === `${GATE}/set.ts`) return without(file, text, /GATE_VERSION = "[^"]*"/);
  // The questions on real papers stand in a table among the code.
  if (file === "tools/ai-first-tests/papers.ts") return without(file, text, /^export const FORMS: [^]*?^\};$/m);
  return text;
};
function without(file: string, text: string, part: RegExp): string {
  if (!part.test(text)) throw new Error(`${file} no longer has ${part}: say here what of it is a question`);
  return text.replace(part, "");
}

type Kind = { readonly form: string; readonly hash: string };
/** Kinds that one run asks together: those of one part, or of one folder of papers. */
type Run = { readonly name: string; readonly args: readonly string[]; readonly kinds: readonly Kind[] };
const digest = (value: unknown): string => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);
const program = join(here, "trial.ts");
const rests = () => restsOf(root, program, [`--each=${EACH}`], counted);
const before = rests();

const foldersIn = (folder: string): readonly string[] =>
  readdirSync(folder)
    .map((name) => join(folder, name))
    .filter((path) => statSync(path, { throwIfNoEntry: false })?.isDirectory())
    .flatMap((path) => (existsSync(join(path, "items.json")) ? [path] : foldersIn(path)));
const scratch = mkdtempSync(join(tmpdir(), "trials-"));
/** The folder as `trial.ts` reads it. Several may share the pages in a folder `text` beside them, as they come from the store. */
function withText(folder: string): string {
  const texts = join(folder, "../text");
  if (existsSync(join(folder, "text")) || !existsSync(texts)) return folder;
  const own = mkdtempSync(join(scratch, "papers-"));
  for (const name of readdirSync(folder)) symlinkSync(join(folder, name), join(own, name));
  symlinkSync(texts, join(own, "text"));
  return own;
}
/** The runs over some kinds, `of` which is all that is theirs alone: their items with the key, and the papers of these. */
function runsOf(name: string, args: readonly string[], kinds: readonly { readonly form: string; readonly of: unknown }[]): readonly Run[] {
  return ["", "--poor"].map((how) => ({
    name: `${name}${how === "" ? "" : ", the poor stand-in"}`,
    args: [...args, ...(how === "" ? [] : [how])],
    kinds: kinds.map(({ form, of }) => ({ form, hash: digest(["trial", before.hash, how, form, of]) })),
  }));
}
/** The kinds that `forms.ts` draws, by the twenty items of each that its mark is made of. */
function invented(): readonly Run[] {
  const parts = Map.groupBy(inventedForms().values(), ({ items }) => items[0]?.item.part ?? "");
  return [...parts].flatMap(([part, forms]) => runsOf(part, [], forms.map(({ form, items }) => ({ form, of: items }))));
}
type Written = { readonly form: string; readonly given?: readonly string[]; readonly held?: readonly string[] };
/** The kinds on papers, by their items as they are written, the table's words on them, and the passages that they name. */
function onPapers(folder: string): readonly Run[] {
  return foldersIn(folder).flatMap((each) => {
    const own = withText(each);
    const read = (file: string) => JSON.parse(readFileSync(join(own, file), "utf8"));
    const passages: { readonly [id: string]: { readonly file?: string } | undefined } = read("passages.json");
    const passage = (id: string) => [id, passages[id], passages[id]?.file === undefined ? null : readFileSync(join(own, passages[id].file), "utf8")];
    const kinds = Map.groupBy(read("items.json") as readonly Written[], ({ form }) => form);
    return runsOf(relative(folder, each), [`--papers=${own}`], [...kinds].map(([form, items]) => ({ form, of: [items, FORMS[form], items.flatMap(({ given = [], held = [] }) => [...given, ...held]).map(passage)] })));
  });
}

const stores = [ownPasses(root)];
/** Asks the kinds of a run that no pass is held for, and keeps each that came out as it should. */
async function asked({ name, args, kinds }: Run): Promise<number> {
  const said: string[] = [];
  const child = spawn(process.execPath, ["--no-warnings", program, `--each=${EACH}`, `--draw=${DRAW}`, `--forms=${kinds.map(({ form }) => form)}`, ...args], { cwd: root, env: environment(root, process.env), stdio: ["ignore", "pipe", "pipe"], timeout: MOST_MS });
  for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (piece: string) => said.push(piece));
  const code = await new Promise((done) => child.on("close", done));
  const out = said.join("");
  const isPoor = args.includes("--poor");
  const isRight = ({ form }: Kind): boolean => {
    const [, items, flawless] = new RegExp(`^  ${form}: (\\d+), (\\d+), `, "m").exec(out) ?? [];
    return code === 0 && Number(items) > 0 && flawless === (isPoor ? "0" : items);
  };
  const right = kinds.filter(isRight);
  const now = rests();
  const stood = now.hash === before.hash && now.times === before.times;
  if (stood) for (const { hash } of right) await keepIn(hash, stores);
  const wrong = kinds.filter((kind) => !right.includes(kind));
  console.log(`${wrong.length === 0 ? "passed" : "FAILED"}: ${name}: ${(wrong.length === 0 ? kinds : wrong).map(({ form }) => form).join(", ")}${stood ? "" : "; not kept, since the programs changed meanwhile"}`);
  if (wrong.length > 0) console.log(out.split("\n").slice(-40).join("\n"));
  return wrong.length;
}

try {
  const known = papers === undefined ? invented() : onPapers(resolve(papers));
  for (const form of forms ?? []) if (!known.some(({ kinds }) => kinds.some((kind) => kind.form === form))) throw new Error(`there is no form ${form}`);
  const all = known.map((run) => ({ ...run, kinds: run.kinds.filter(({ form }) => forms?.includes(form) ?? true) }));
  const waiting: Run[] = [];
  const lacking = await Promise.all(all.map(async ({ kinds }) => Promise.all(kinds.map(async ({ hash }) => !(await isHeld(hash, stores))))));
  for (const [at, run] of all.entries()) {
    const kinds = run.kinds.filter((_, n) => lacking[at]?.[n]);
    if (kinds.length > 0) waiting.push({ ...run, kinds });
  }
  const count = (runs: readonly Run[]): number => runs.reduce((sum, { kinds }) => sum + kinds.length, 0);
  console.log(`passed already, nothing they rest on has changed: ${count(all) - count(waiting)} of ${count(all)}`);
  if (given.includes("--dry")) for (const { name, kinds } of waiting) console.log(`to run: ${name}: ${kinds.map(({ form }) => form).join(", ")}`);
  else {
    let failed = 0;
    const next = async (): Promise<void> => {
      for (let run = waiting.shift(); run !== undefined; run = waiting.shift()) failed += await asked(run);
    };
    await Promise.all(Array.from({ length: AT_ONCE }, next));
    if (failed > 0) process.exitCode = 1;
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
