// What holds over the whole repository, and is seen nowhere else: that every package with code is started here, and that
// no op's name is held by two.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { mainConfiguration, ownCivicsmith } from "../contract.ts";

const PACKAGES = new URL("../../../", import.meta.url);
const TIERS = ["kernel", "intake", "substrate", "slice"] as const;

/** Libraries of their tier: they keep nothing, start nothing and offer no op. */
const LIBRARIES = ["kernel/grammar", "slice/basis", "slice/case-document", "slice/seal-format"];

/** Packages with a contract alone when this was written. One that gets its code is started here next, and leaves this
 *  list as it is. */
const AWAITED = [
  "slice/action",
  "slice/assistant",
  "slice/case-preparation",
  "slice/case-signing",
  "slice/determinations",
  "slice/docket",
  "slice/escalation",
  "slice/filings",
  "slice/import",
  "slice/plans",
  "slice/projects",
  "slice/registers",
  "slice/understanding",
];

const all = TIERS.flatMap((tier) =>
  readdirSync(new URL(`${tier}/`, PACKAGES)).map((name) => {
    const contract = readFileSync(new URL(`${tier}/${name}/contract.ts`, PACKAGES), "utf8");
    // A contract whose items are declared and not bound has no code behind it yet.
    const isBuilt = existsSync(new URL(`${tier}/${name}/src`, PACKAGES)) && !/^export declare const/mu.test(contract);
    return { path: `${tier}/${name}`, isBuilt };
  }),
);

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
  const compose = readFileSync(new URL("app/plane/src/compose.ts", PACKAGES), "utf8");
  const bound = readFileSync(new URL("app/plane/src/bound.ts", PACKAGES), "utf8");
  const missing = all
    .filter(({ path, isBuilt }) => isBuilt && ![...LIBRARIES, ...AWAITED].includes(path))
    .filter(({ path }) => !`${compose}${bound}`.includes(`"@civicsmith/${path.replace("/", "-")}"`))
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
