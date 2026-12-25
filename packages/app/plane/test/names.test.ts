// What holds over all the contracts together, and is seen nowhere else: that every package with code is started here, and
// that no two ops have one name.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { mainConfiguration, ownCivicsmith } from "../contract.ts";

const PACKAGES = new URL("../../../", import.meta.url);
const TIERS = ["kernel", "intake", "substrate", "slice"] as const;

/** Libraries of their tier: they keep nothing, start nothing and offer no op. The two readers of `kernel/passages` are
 *  registered with the record. */
const LIBRARIES = [
  "kernel/grammar",
  "kernel/passages",
  "kernel/record-forms",
  "intake/addresses",
  "slice/basis",
  "slice/case-document",
  "slice/case-facts",
  "slice/case-judging",
  "slice/seal-format",
  "substrate/obligation-forms",
];

/** What packages declare to the record is opened by `kernel/record` as it is created here, and not by this package. */
const STARTED_BY_THE_RECORD = "kernel/record-declared";

/** Nobody uses it, and it owns types of the record that the old `slice/inquiry` owns too, which the record refuses. The
 *  commit that starts it (`claude/w8-question-family`) takes this away: the test below fails once it is started. */
const NOT_STARTED_BESIDE_INQUIRY = "slice/question-keeping";

const all = TIERS.flatMap((tier) =>
  readdirSync(new URL(`${tier}/`, PACKAGES)).map((name) => {
    const contract = readFileSync(new URL(`${tier}/${name}/contract.ts`, PACKAGES), "utf8");
    // A contract whose items are declared and not bound has no code behind it yet.
    const isBuilt = !/^export declare const/mu.test(contract);
    return { path: `${tier}/${name}`, isBuilt, contract };
  }),
);

/** Whether a contract holds nothing but items passed on from others' contracts, with at most its package's declaration,
 *  its readings, and its handle, which is another's: such a package has no code to start. */
function onlyPassesOn(contract: string): boolean {
  const said = contract.replace(/\/\*[^]*?\*\/|\/\/.*/g, "").trim();
  const more = said
    .replace(/^export (?:type )?\{[^}]*\} from "@civicsmith\/[^"]+";$/gmu, "")
    .replace(/^import (?:type )?\{[^}]*\} from "[^"]+";$/gmu, "")
    .replace(/^export const [A-Z_]+_(?:PACKAGE|READINGS): [^;]+;$/gmu, "")
    .replace(/^export type \w+ = \w+;$/gmu, "");
  return said !== "" && more.trim() === "";
}

/** The functions of a package's contract that begin with one of the words given. */
const functionsOf = (contract: string, words: string): readonly string[] =>
  [...contract.matchAll(new RegExp(`^export const ((?:${words})[A-Z]\\w*)`, "gmu"))].flatMap(([, name]) => name ?? []);

/** Whether a source calls a function of a package's contract, under the name it imports it by. */
function calls(source: string, path: string, name: string): boolean {
  const from = `"@civicsmith/${path.replace("/", "-")}"`;
  return [...source.matchAll(/^import (?:type )?\{([^}]*)\} from ("[^"]+");$/gmu)].some(([, items = "", at]) => {
    const taken = at === from ? new RegExp(`(?:^|[\\s,])${name}(?: as (\\w+))?(?:,|\\s|$)`, "u").exec(items) : null;
    return taken !== null && new RegExp(`\\b${taken[1] ?? name}(?:<[^()]*>)?\\(`, "u").test(source);
  });
}

/** Every module of this package's own code. */
const own = new URL("../src/", import.meta.url);
const root = readdirSync(own).map((file) => readFileSync(new URL(file, own), "utf8"));

/** The ops a package's contract holds, each with its name. */
async function opsOf(path: string): Promise<readonly { readonly name: string; readonly op: unknown }[]> {
  const items = (await import(new URL(`${path}/contract.ts`, PACKAGES).href)) as Readonly<Record<string, unknown>>;
  return Object.values(items).flatMap((held) => {
    const { description } = (held ?? {}) as {
      readonly description?: { readonly name?: unknown; readonly nature?: unknown };
    };
    return typeof description?.name === "string" && typeof description.nature === "string"
      ? [{ name: description.name, op: held }]
      : [];
  });
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("no two ops have one name, one that a package passes on being the same op", async () => {
  const holders = new Map<string, Map<unknown, string>>();
  for (const { path, isBuilt } of all)
    if (isBuilt)
      for (const { name, op } of await opsOf(path)) {
        const held = holders.get(name) ?? new Map<unknown, string>();
        holders.set(name, held.set(op, path));
      }
  const named = holders.size;
  assert.ok(named > 500, `only ${named} ops were found`);
  const twice = [...holders]
    .filter(([, by]) => by.size > 1)
    .map(([name, by]) => `${name}: ${[...by.values()].join(", ")}`);
  assert.deepEqual(twice, []);
});

test("every package that has code of its own is started here or by the record, or is a library that keeps nothing", () => {
  const missing = all
    .filter(({ path, isBuilt, contract }) => isBuilt && !onlyPassesOn(contract) && !LIBRARIES.includes(path))
    .filter(({ path }) => path !== STARTED_BY_THE_RECORD)
    .filter(({ path, contract }) => {
      const starts = functionsOf(contract, "start|create|bind|open");
      return !root.some((source) => starts.some((name) => calls(source, path, name)));
    })
    .map(({ path }) => path);
  assert.deepEqual(missing, [NOT_STARTED_BESIDE_INQUIRY]);
});

test("what is declared for the program that takes a copy names each table once, and a reading for each owner once", () => {
  const { readings, tables } = ownCivicsmith();
  const places = tables.map(({ scope, owner, table }) => `${scope} ${owner} ${table}`);
  assert.equal(new Set(places).size, places.length);
  assert.equal(new Set(readings.map(({ owner }) => owner)).size, readings.length);
  const readers = new Set<string>(readings.map(({ owner }) => owner));
  const unread = tables.filter(({ carried, owner }) => carried === "rows" && !readers.has(owner));
  assert.deepEqual(unread, []);
});

test("the program is installed with room for an edition's files and the platform's longest run", () => {
  assert.ok(mainConfiguration.subrequests > 20_000);
  assert.equal(mainConfiguration.cpuMilliseconds, 300_000);
});
