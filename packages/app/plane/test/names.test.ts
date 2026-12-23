// What holds over all the contracts together, and is seen nowhere else: that every package with code is started here, and
// that no op's name is held by two.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { mainConfiguration, ownCivicsmith } from "../contract.ts";

const PACKAGES = new URL("../../../", import.meta.url);
const TIERS = ["kernel", "intake", "substrate", "slice"] as const;

/** Libraries of their tier: they keep nothing, start nothing and offer no op. */
const LIBRARIES = ["kernel/grammar", "slice/basis", "slice/case-document", "slice/seal-format"];

const all = TIERS.flatMap((tier) =>
  readdirSync(new URL(`${tier}/`, PACKAGES)).map((name) => {
    const contract = readFileSync(new URL(`${tier}/${name}/contract.ts`, PACKAGES), "utf8");
    // A contract whose items are declared and not bound has no code behind it yet.
    const isBuilt = !/^export declare const/mu.test(contract);
    return { path: `${tier}/${name}`, isBuilt, contract };
  }),
);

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

/** The names of the ops a package's contract holds. */
async function opsOf(path: string): Promise<readonly string[]> {
  const items = (await import(new URL(`${path}/contract.ts`, PACKAGES).href)) as Readonly<Record<string, unknown>>;
  return Object.values(items).flatMap((held) => {
    const { description } = (held ?? {}) as {
      readonly description?: { readonly name?: unknown; readonly nature?: unknown };
    };
    return typeof description?.name === "string" && typeof description.nature === "string" ? [description.name] : [];
  });
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("no op's name is held by two packages", async () => {
  const holders = new Map<string, Set<string>>();
  const hold = (name: string, path: string) => holders.set(name, (holders.get(name) ?? new Set()).add(path));
  for (const { path, isBuilt } of all) if (isBuilt) for (const name of await opsOf(path)) hold(name, path);
  const named = holders.size;
  assert.ok(named > 500, `only ${named} ops were found`);
  const twice = [...holders].filter(([, by]) => by.size > 1).map(([name, by]) => `${name}: ${[...by].join(", ")}`);
  assert.deepEqual(twice, []);
});

test("every package that has code is started here, or is a library that keeps nothing", () => {
  const missing = all
    .filter(({ path, isBuilt }) => isBuilt && !LIBRARIES.includes(path))
    .filter(({ path, contract }) => {
      const starts = functionsOf(contract, "start|create|bind|open");
      return !root.some((source) => starts.some((name) => calls(source, path, name)));
    })
    .map(({ path }) => path);
  assert.deepEqual(missing, []);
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
