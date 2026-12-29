// What `model.ts` and `rescore.ts` take from the tests' store: its answers to a command, a test with its form as this
// program has it, and the papers that the form is asked on.
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { commandOf, isOf, keptAt } from "./store.ts";
import { type FormAsked, inventedForms, paperForms } from "./test-file.ts";
import { scoringState } from "./tried.ts";

export type Test = { readonly name: string; readonly version: number; readonly state: string; readonly digest: string; readonly to_read?: number };
/** An answer as the store lists it. `failed` is a list of the checks, as JSON. */
export type Listed = {
  readonly id: string;
  readonly item: string;
  readonly run: string;
  readonly protocol: string;
  readonly failed: string;
  readonly cost: number | null;
  readonly ms: number;
  /** When the store took it. */
  readonly at: string;
};

/** What the store refused, by its own word for it. */
export class Refused extends Error {
  readonly code: string;
  /** Whether it was asked before, and the answer to that was lost: the store may have done it then. */
  readonly isRepeated: boolean;
  constructor(why: string, isRepeated = false) {
    super(why);
    this.isRepeated = isRepeated;
    this.code = /\((\w+)\)$/.exec(why)?.[1] ?? "";
  }
}
/** Why nothing more is done at all. */
export class Stop extends Error {}
/** Asks the store by one command after another, and three times where it can't be reached, after a pause. */
export const askOf = (canon: string, pause: () => Promise<unknown>) => {
  const command = commandOf(resolve(canon));
  return async <Answer>(...args: string[]): Promise<Answer> => {
    for (let tries = 1; ; tries++) {
      const { code, out, why } = await command(...args, "--json");
      if (code === 0) return JSON.parse(out || "null");
      if (code !== 3) throw new Refused(why, tries > 1);
      if (tries === 3) throw new Stop(why);
      await pause();
    }
  };
};
export type Ask = ReturnType<typeof askOf>;

/** What is asked for once is kept, so that a material of many tests is fetched and read once. */
export function once<Value>(make: (key: string) => Promise<Value>): (key: string) => Promise<Value> {
  const made = new Map<string, Promise<Value>>();
  return (key) => {
    const known = made.get(key) ?? make(key);
    made.set(key, known);
    return known;
  };
}
/** Does the work for each of a list, so many at a time. */
export async function inTurn<Of>(list: readonly Of[], atOnce: number, work: (one: Of) => Promise<void>, isOver: () => boolean = () => false): Promise<void> {
  const left = [...list];
  await Promise.all(
    Array.from({ length: atOnce }, async () => {
      for (let next = left.shift(); next !== undefined && !isOver(); next = left.shift()) await work(next);
    }),
  );
}

const itemsIn = (into: string): readonly string[] =>
  readdirSync(into, { recursive: true, encoding: "utf8" }).filter((path) => path.split(sep).at(-1) === "items.json").map((path) => dirname(join(into, path)));
/** Writes a material's files out, {path: text}, into a folder of their own. A folder of items without texts gets the ones
 *  that the material holds for all. */
function unpack(held: string, into: string): void {
  mkdirSync(into, { mode: 0o700 });
  if (!relative(realpathSync(fileURLToPath(new URL("../..", import.meta.url))), realpathSync(into)).startsWith("..")) throw new Error("papers are never written into the repository");
  let files: unknown = null;
  try {
    files = JSON.parse(held);
  } catch {
    // What it says of its place would be a piece of the papers.
  }
  if (typeof files !== "object" || files === null) throw new Error("the material isn't {path: text}");
  for (const [path, text] of Object.entries(files)) {
    const to = resolve(into, path);
    if (isAbsolute(path) || !to.startsWith(into + sep) || typeof text !== "string") throw new Error(`the material has a path that isn't its own: ${path}`);
    mkdirSync(dirname(to), { recursive: true, mode: 0o700 });
    writeFileSync(to, text, { flag: "wx", mode: 0o600 });
  }
  const texts = join(into, "text");
  for (const folder of itemsIn(into)) if (existsSync(texts) && !existsSync(join(folder, "text"))) symlinkSync(relative(folder, texts), join(folder, "text"));
}

/** The present version of each test, but for those that are retired. */
export const presentOf = (tests: readonly Test[]): readonly Test[] =>
  tests.filter((test) => test.state !== "retired" && !tests.some((other) => other.name === test.name && other.version > test.version));

/** The answers of another state of the scoring that were scored again by the present one on this machine, and turned nothing. */
const COMPARED = keptAt(!process.env.CANON_DB).compared;
const comparedAt = (): ReadonlySet<string> => {
  const [state, ...ids] = existsSync(COMPARED) ? readFileSync(COMPARED, "utf8").trim().split("\n") : [];
  return new Set(state === scoringState() ? ids : []);
};
export function sawNoTurn(ids: readonly string[]): void {
  mkdirSync(dirname(COMPARED), { recursive: true, mode: 0o700 });
  writeFileSync(COMPARED, [scoringState(), ...new Set([...comparedAt(), ...ids])].join("\n"), { mode: 0o600 });
}

/** Which of these tests have answers of a model that were scored by another state of the scoring than this program's, as a
 *  run's name tells it (`trial.ts`), and how many. One without it is of before the state was kept. */
export async function scoredOtherwise(ask: Ask, tests: readonly Test[], models: readonly string[]): Promise<readonly { readonly test: string; readonly model: string; readonly many: number; readonly of: number }[]> {
  const known = comparedAt();
  const found: { test: string; model: string; many: number; of: number }[] = [];
  await inTurn(tests.flatMap(({ name, version }) => models.map((model) => [`${name}@${version}`, model] as const)), 8, async ([test, model]) => {
    const { answers } = await ask<{ answers: readonly Listed[] }>("answers", test, model).catch((failure) => {
      // A model that the store doesn't know was never asked.
      if (failure instanceof Refused && failure.code === "no_such_model") return { answers: [] };
      throw failure;
    });
    const many = answers.filter(({ id, run }) => !run.endsWith(`-scored-${scoringState().slice(0, 8)}`) && !known.has(id)).length;
    if (many > 0) found.push({ test, model, many, of: answers.length });
  });
  return found.sort((a, b) => (a.test < b.test ? -1 : 1));
}
/** The same in words, or nothing. */
export function sayOtherwise(found: Awaited<ReturnType<typeof scoredOtherwise>>): void {
  if (found.length === 0) return;
  const tests = [...new Set(found.map(({ test }) => test))];
  console.log(`${found.reduce((sum, { many }) => sum + many, 0)} stored answers of ${tests.length} tests were scored by another state of the scoring than this program's: ${tests.join(", ")}`);
  console.log(`  whether a verdict turns: rescore.ts --store=<path of canon.mjs> --test=${tests.map((test) => test.split("@")[0]).join(",")}`);
}

export type Found = { readonly form: FormAsked; readonly folder: string | null };
/** Finds a test's form, with the folder of its papers where it has any, written into `scratch`. It fails where the store's
 *  test isn't what this program asks, and why. */
export function formsIn(ask: Ask, scratch: string): (test: Test) => Promise<Found> {
  const fetched = async (digest: string): Promise<string> => {
    const file = join(scratch, `file-${digest}`);
    await ask("material", digest, "--out", file);
    return readFileSync(file, "utf8");
  };
  /** Every folder of a material that holds items, with its forms. */
  const papersOf = once(async (digest) => {
    const into = join(scratch, digest);
    unpack(await fetched(digest), into);
    return itemsIn(into).map((folder) => ({ folder, forms: paperForms(folder) }));
  });
  let invented: ReadonlyMap<string, FormAsked> | null = null;
  return async (test) => {
    if (test.digest === "") throw new Error("its words aren't in the store: register.ts makes its file");
    const words = await fetched(test.digest);
    const material = /store's material ([0-9a-f]{64})/.exec(words)?.[1];
    const all = material === undefined ? [{ folder: null, forms: (invented ??= inventedForms()) }] : await papersOf(material);
    const found = all.filter(({ forms }) => forms.has(test.name));
    // Which of them the mark is of would be a guess for whoever reads the answers.
    if (found.length > 1) throw new Error(`its papers have the form in ${found.length} folders, ${found.map(({ folder }) => relative(join(scratch, material ?? ""), folder ?? "") || ".").join(", ")}: take the old one out`);
    const form = found[0]?.forms.get(test.name);
    if (form === undefined) throw new Error("this program has no such form: bring this checkout up to date");
    const other = isOf(form, words, test);
    if (other !== null) throw new Error(other);
    return { form, folder: found[0]?.folder ?? null };
  };
}
