// A filter begun from a project, and what an import would add: worked out from a part, or counted whole.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { looksUnder } from "@civicsmith/slice-looks";
import type { RegisterRead, RowFilter } from "@civicsmith/slice-registers";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, HOUR, TIPS, value, type World } from "@civicsmith/world";
import {
  type ImportPlan,
  type PartSettled,
  planImport,
  prefillFilter,
  REGISTER_IMPORTS_PACKAGE,
  readPlan,
  registerProjectFacts,
  stopCounting,
} from "../../contract.ts";
import {
  brought,
  COLUMNS,
  EVERY,
  importingOf,
  listed,
  looks,
  named,
  PART,
  profilesOf,
  reads,
  sourcesOf,
  world,
} from "./world.ts";

const AT = "https://records.example.gov/contributions.csv";
const HEAD = "Contributor,Amount,Filing ID\n";
const csv = (...rows: readonly string[]): string => `${HEAD}${rows.map((row) => `${row}\n`).join("")}`;
const ADA = "Ada Lane,100.00,F-1";
const BEN = "Ben Stone,50.00,F-2";
const CID = "Cid Moor,75.00,F-3";

const yearIs = (year: number): PartSettled => ({
  part: PART,
  covers: { covers: "period", period: { unit: "year", start: `${year}-01-01`, end: `${year}-12-31` } },
  date: null,
  standing: null,
});
type Asked = {
  by?: "estimate" | "count";
  filter?: Partial<RowFilter>;
  stated?: readonly PartSettled[];
  project?: string;
  document?: string;
  who?: string;
};
const argsOf = (
  read: RegisterRead,
  { by = "estimate", filter = {}, stated = [yearIs(2024)], project, document }: Asked,
) => ({
  register: read.register as string,
  parts: null,
  filter: { ...EVERY, ...filter },
  from: document === undefined ? ({ at: "source" } as const) : ({ at: "document", document } as const),
  for: project === undefined ? ("team" as const) : { project },
  stated,
  by,
});
const plans = (w: World, read: RegisterRead, asked: Asked = {}): Promise<ImportPlan> =>
  w.done(asked.who ?? "ann", planImport, argsOf(read, asked));
const figures = ({ adds, changes, behind, holds }: ImportPlan) =>
  [adds, changes, behind, holds].map(({ figure }) => figure);
const looked = async (w: World, plan: ImportPlan, who = "ann") =>
  value(
    looksUnder(looks(w), await w.as(who), { kind: "register", act: plan.plan as unknown as Id<string> }, null, 50),
  ).items.map(({ state }) => state);
/** A register too big for one turn: 41 bytes a row. */
const many = (rows: number): string =>
  `${HEAD}${Array.from({ length: rows }, (_, n) => `${"Contributor number".padEnd(22)},${n}.00,F-${String(n).padStart(9, "0")}\n`).join("")}`;

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a plan says what would come in beside what is held, and its maker alone reads it": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA, BEN));
    await w.pass(HOUR);
    sourcesOf(w).at.set(AT, { body: csv(ADA, "Ben Stone,60.00,F-2", CID), etag: '"b"' });
    const plan = await plans(w, read);
    assert.deepEqual(figures(plan), [1, 1, 0, 1]);
    assert.equal(plan.adds.figure !== null && plan.adds.how, "counted");
    assert.equal(plan.counted.count, "not_asked");
    assert.deepEqual(plan.watched, { watched: false, why: "no_project" });
    // Read again it says the same, and asks the source nothing; to anybody else it isn't there.
    const asked = sourcesOf(w).asked.length;
    assert.deepEqual(await w.done("ann", readPlan, { plan: plan.plan }), plan);
    assert.equal(sourcesOf(w).asked.length, asked);
    assert.equal(await w.refused("bo", readPlan, { plan: plan.plan }), "plan_unknown");
    // A filter narrows it, and an estimate is in no log of looks.
    assert.deepEqual(figures(await plans(w, read, { filter: { names: ["cid moor"] } })), [1, 0, 0, 0]);
    assert.deepEqual(await looked(w, plan), []);
    await w.pass(8 * DAY);
    assert.equal(await w.refused("ann", readPlan, { plan: plan.plan }), "plan_unknown");
  },
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "rows of another period are set against nothing held, and a file of no known period against none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA, BEN));
    await w.pass(HOUR);
    sourcesOf(w).at.set(AT, { body: csv(ADA, BEN), etag: '"b"' });
    assert.deepEqual(figures(await plans(w, read)), [0, 0, 0, 2]);
    const other = await plans(w, read, { stated: [yearIs(2026)] });
    assert.deepEqual(figures(other), [2, 0, 0, 0]);
    const unsaid = await plans(w, read, { stated: [] });
    assert.deepEqual([figures(unsaid), unsaid.files[0]?.covers, unsaid.files[0]?.opened], [[2, 0, 0, 0], null, true]);
  },
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  "a file less final than one held names that one, by its standing before its date": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv(ADA), { standing: "final" });
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"b"' });
    const standing = { standing: "preliminary", words: "preliminary count", passage: { in: "headings" } } as const;
    const lesser = await plans(w, read, { stated: [{ ...yearIs(2024), standing }] });
    assert.equal(lesser.files[0]?.better?.standing.standing, "final");
    // What the source gives now is the later beside it, and of another year nothing better is held.
    assert.equal((await plans(w, read)).files[0]?.better, null);
    assert.equal((await plans(w, read, { stated: [{ ...yearIs(2026), standing }] })).files[0]?.better, null);
  },
  // canon:sygewt — Every look is recorded, including one that found nothing
  "a count reads a file bigger than one turn in several, and comes to every row once": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    await reads(w, read, csv("Contributor number,8.00,F-000000007", ADA));
    await w.pass(HOUR);
    const body = many(250_000);
    sourcesOf(w).at.set(AT, { body, etag: '"big"' });
    const plan = await plans(w, read, { by: "count" });
    assert.equal(plan.counted.count, "going_on");
    assert.equal(plan.adds.figure !== null && plan.adds.how, "estimated");
    await w.settle();
    const done = await w.done("ann", readPlan, { plan: plan.plan });
    assert.equal(done.counted.count, "done");
    // One row held reads otherwise; the other isn't in the file, which a plan says nothing of.
    assert.deepEqual(figures(done), [249_999, 1, 0, 0]);
    assert.deepEqual([done.asks.figure, done.adds.figure !== null && done.adds.how], [body.length, "counted"]);
    // It was asked for the rest where the turn before had stopped, never for the whole again.
    assert.ok(sourcesOf(w).asked.some(({ from }) => from > 0));
    assert.deepEqual(await looked(w, plan), ["present"]);
    assert.deepEqual(await looked(w, plan, "bo"), []);
    await w.pass(8 * DAY);
    assert.deepEqual([await looked(w, plan), w.keeps(REGISTER_IMPORTS_PACKAGE, "F-00000")], [["present"], []]);
  },
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a count that can't go on ends with why, and leaves the figures as they were estimated": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const { at } = sourcesOf(w);
    at.set(AT, { body: csv(ADA, BEN), etag: '"b"' });
    const failing = await plans(w, read, { by: "count" });
    at.set(AT, { body: "", fails: true });
    await w.pass(3 * HOUR);
    const failed = await w.done("ann", readPlan, { plan: failing.plan });
    assert.deepEqual([failed.counted.count, figures(failed)], ["ended", figures(failing)]);
    assert.equal(failed.counted.count === "ended" && failed.counted.cut.why, "source");
    assert.deepEqual(
      await looked(w, failing),
      Array.from({ length: 5 }, () => "looked_indeterminate"),
    );
    // Another file at the address, while the first was still being read.
    at.set(AT, { body: many(250_000), etag: '"one"' });
    const changing = await plans(w, read, { by: "count" });
    const { asked } = sourcesOf(w);
    const before = asked.length;
    asked.push = (...more) => {
      if (Array.prototype.push.apply(asked, more) === before + 1) at.set(AT, { body: many(250_001), etag: '"two"' });
      return asked.length;
    };
    await w.settle();
    const changed = await w.done("ann", readPlan, { plan: changing.plan });
    assert.equal(changed.counted.count === "ended" && changed.counted.cut.why, "file_changed");
    assert.deepEqual(await looked(w, changing), ["partial"]);
  },
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  "a document is counted as the source's file would be, asks no source, and is no look": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const document = await brought(w, csv(ADA, BEN));
    await w.settle();
    const plan = await plans(w, read, { by: "count", document, project: TIPS });
    assert.deepEqual(plan.watched, { watched: false, why: "act_required" });
    await w.settle();
    const done = await w.done("ann", readPlan, { plan: plan.plan });
    assert.deepEqual([done.counted.count, figures(done)], ["done", [2, 0, 0, 0]]);
    assert.deepEqual([await looked(w, plan), sourcesOf(w).asked.filter(({ address }) => address === AT)], [[], []]);
  },
  "its maker stops a count, which then goes on no more": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"b"' });
    const plan = await plans(w, read, { by: "count" });
    assert.equal(await w.refused("bo", stopCounting, { plan: plan.plan }), "plan_unknown");
    const stopped = await w.done("ann", stopCounting, { plan: plan.plan });
    assert.deepEqual(stopped.counted.count === "ended" && stopped.counted.cut, { why: "stopped", by: "ann" });
    const asked = sourcesOf(w).asked.length;
    await w.settle();
    assert.equal(sourcesOf(w).asked.length, asked);
    assert.equal(await w.refused("ann", stopCounting, { plan: plan.plan }), "nothing_under_way");
  },
  "a register that answers for one number at a time is asked for each number, and each is a look": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    listed(w, ["Filing ID"]);
    const rowsFor = [{ is: "other", space: null, address: "https://records.example.gov/one?filing={value}" }];
    profilesOf(w).registers = profilesOf(w).registers.map((one) => ({ ...one, rowsFor }) as typeof one);
    const { at, asked } = sourcesOf(w);
    at.set("https://records.example.gov/one?filing=F-1", { body: csv(ADA) });
    at.set("https://records.example.gov/one?filing=F-2", { body: csv(BEN) });
    const identifiers = ["F-1", "F-2"].map((number) => ({ is: "other", space: null, value: number }) as const);
    const plan = await plans(w, { register: "ellery" } as unknown as RegisterRead, {
      by: "count",
      filter: { identifiers },
    });
    await w.settle();
    assert.deepEqual(figures(await w.done("ann", readPlan, { plan: plan.plan })), [2, 0, 0, 0]);
    assert.deepEqual(await looked(w, plan), ["present", "present"]);
    assert.ok(asked.every(({ address }) => address.includes("/one?filing=")));
  },
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a plan is refused with what was wrong of what was asked": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA), etag: '"b"' });
    const refused = async (over: Asked, who = "ann") => {
      const got = await w.ask(who, planImport, argsOf(read, over));
      return got.ok
        ? "taken"
        : [
            got.code,
            ...((got as { facts?: readonly { name: string; code?: string }[] }).facts ?? []).map(
              ({ code, name }) => code ?? name,
            ),
          ];
    };
    assert.deepEqual(await refused({ project: TIPS }, "dee"), ["not_joined"]);
    assert.deepEqual(await refused({ filter: { places: ["Port Ellery"] } }), ["filter_unanswerable", "places"]);
    assert.deepEqual(await refused({ stated: [{ ...yearIs(2024), part: "loans" }] }), ["part_unknown", "part"]);
    const backwards = { unit: "year", start: "2024-12-31", end: "2024-01-01" } as const;
    assert.deepEqual(
      await refused({ stated: [{ ...yearIs(2024), covers: { covers: "period", period: backwards } }] }),
      ["file_misstated", "covers"],
    );
    const date = { on: "2025-01-05T00:00:00Z", reason: "https://records.example.gov/paid?q=ada" };
    assert.deepEqual(await refused({ stated: [{ ...yearIs(2024), date }] }), ["reason_malformed"]);
    // A document that is no archive is the file of one part, and says of none which.
    const files = ["contributions", "loans"].map((name) => ({ name, address: `${AT}?${name}`, inside: null }));
    const two = await named(w, { files: files as never }, "two");
    const document = await brought(w, csv(ADA));
    const both = await w.ask("ann", planImport, argsOf(two, { document, stated: [] }));
    assert.equal(!both.ok && both.code, "part_unknown");
    // The place that a standing's words stand at is one that the document has.
    const stands = (place: unknown): Asked => {
      const passage = { in: "document", document: document as string, place } as never;
      return { stated: [{ ...yearIs(2024), standing: { standing: "final", words: "final", passage } }] };
    };
    assert.equal(await refused(stands({ kind: "document", ref: "The page" })), "taken");
    const nowhere = { kind: "sheet-cell", ref: "A1", sheet: "No such sheet", cell: "A1" };
    assert.deepEqual(await refused(stands(nowhere)), ["file_misstated", "standing"]);
    sourcesOf(w).at.clear();
    assert.deepEqual(await refused({}), ["source_unread", "source_failed", "unreachable"]);
    // Of its headings, at an address of their own, it says by whose code they can't be read.
    const headings = "https://records.example.gov/headings.csv";
    const form = { ...read.form, headings: { stand: "at_address", address: headings } };
    const apart = await named(w, { form: form as never }, "apart");
    sourcesOf(w).at.set(headings, { body: "<html><body>Down</body></html>" });
    const unread = await w.ask("ann", planImport, argsOf(apart, {}));
    assert.deepEqual((unread as { facts?: unknown }).facts, [
      { name: "reason", code: "no_rows", owner: "@civicsmith/found-register-files" },
      { name: "field", code: "headings_address" },
    ]);
  },
  "a filter is begun from whom a project is about, by number before name, and says whom it leaves out": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    listed(w, ["Filing ID"], [...COLUMNS, { heading: "Day", role: { holds: "day", order: null } }]);
    const { entity: ada } = await w.done("ann", createEntity, { kind: "person", label: "Ada Lane", aliases: [] });
    const asked = { register: "ellery", project: TIPS as string };
    assert.equal((await w.done("bo", prefillFilter, asked)).unread, true);
    value(
      registerProjectFacts(importingOf(w), () => ({
        about: [{ entity: ada }],
        days: { from: "2024-01-01", to: null },
        places: ["Port Ellery"],
      })),
    );
    // The register keeps no column of places, so the project's aren't asked for.
    const begun = await w.done("bo", prefillFilter, asked);
    assert.deepEqual(
      [begun.filled, begun.filter.names, begun.without, begun.unread],
      [["names", "days"], ["Ada Lane"], [], false],
    );
    assert.equal(await w.refused("dee", prefillFilter, { ...asked, project: "nobody's" }), "project_unknown");
  },
});
