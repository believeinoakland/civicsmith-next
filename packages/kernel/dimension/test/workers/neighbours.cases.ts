// The registry in workerd, over a real store: a dimension's read answers from its own table through its own handle,
// synchronously, and the registry judges what it reads there, validity included, as it would any answer.
import assert from "node:assert/strict";
import type { Id, Instant, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import {
  admitCaller,
  type CallContext,
  createOps,
  registerClassResolver,
  registerSightProducer,
} from "@civicsmith/kernel-ops";
import {
  bindPackage,
  declareTable,
  openStore,
  type PackageStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  read,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindDimensionPackage,
  createDimensions,
  dimensionsReader,
  type NeighboursRead,
  neighbours,
  type Relationship,
  type RelationshipId,
  type RelationshipKindName,
  registerDimension,
} from "../../contract.ts";

function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

const NOW = Date.UTC(2026, 11, 21, 9, 30);
const TIES = value(parsePackageName("@civicsmith/ties"));
const NODE = "ENT-2026-0001" as Id<string>;

const tiesTable = () =>
  value(
    declareTable({
      name: "ties",
      mode: "mutable",
      key: ["id"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [
        {
          step: 1,
          statements: (t) => [
            sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, a TEXT, b TEXT, kind TEXT, starts TEXT, ends TEXT, letter TEXT)`,
          ],
        },
      ],
    }),
  );

async function contextOf(): Promise<CallContext> {
  const ops = createOps<never, never>({ now: () => NOW });
  const ann = value(parseActor("ann"));
  value(
    registerClassResolver(ops, async () => ({
      ok: true,
      value: { caller: ann, class: "interface", actsFor: ann, session: null },
    })),
  );
  value(registerSightProducer(ops, () => ({ ok: true, value: { projects: [], skeleton: [], administers: false } })));
  return value(await admitCaller(ops, "session-ann"));
}

/** The ties dimension over the case's own storage object, its validities in the zone given or stating none: its table, its read and the registry it is registered in. */
function world(state: DurableObjectState, zone: string | null = "America/Los_Angeles") {
  const store = value(
    openStore(
      state.storage,
      value(parseStoreName("oakland-team")),
      { now: () => NOW },
      { fill: (bytes) => crypto.getRandomValues(bytes) },
    ),
  );
  const table = tiesTable();
  const own: PackageStore = value(
    bindPackage(store, { name: TIES, scope: "meaning", tables: [table], idKinds: [], dependsOn: [] }),
  );
  const seed = (rows: readonly (readonly (string | null)[])[]) =>
    value(
      transact(own, { producedBy: { component: TIES, version: "1.0.0" }, actor: value(parseActor("seed")) }, (tx) => {
        for (const [tieId, a, b, kind, starts, ends, letter] of rows) {
          const written = run(
            tx,
            sql`INSERT INTO ${table} (id, a, b, kind, starts, ends, letter) VALUES (${tieId ?? null}, ${a ?? null}, ${b ?? null}, ${kind ?? null}, ${starts ?? null}, ${ends ?? null}, ${letter ?? null})`,
          );
          if (!written.ok) return written;
        }
        return { ok: true, value: null };
      }),
    );
  // The read marks a tie undetermined where its validity states a start and no end, which is what civil-time answers
  // at a moment after its start; a tie that states neither it holds at all times, and says so.
  const ownRead: NeighboursRead = (_ctx, ask) => {
    const rows = value(
      read(
        own,
        sql`SELECT id, a, b, kind, starts, ends, letter FROM ${table} WHERE a = ${ask.node} OR b = ${ask.node} ORDER BY id`,
      ),
    );
    const items: Relationship[] = rows.map((row) => ({
      ...(row.starts === null && row.ends === null ? { timeless: true as const } : {}),
      id: String(row.id) as RelationshipId,
      from: String(row.a) as Id<string>,
      to: String(row.b) as Id<string>,
      kind: String(row.kind) as RelationshipKindName,
      owner: TIES,
      valid: {
        valid: {
          from: row.starts as string | null,
          to: row.ends as string | null,
          precision: "day",
          ...(zone === null ? {} : { zone }),
        },
      },
      grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: row.letter as "A" | "B" | "C" | "D" } },
      undeterminedAt: ask.at !== null && row.starts !== null && row.ends === null,
    }));
    return { ok: true, value: { items: items.slice(0, ask.limit), next: null, hub: null } };
  };
  const registry = createDimensions();
  const hold = value(
    bindDimensionPackage(registry, { name: TIES, scope: "meaning", tables: [table], idKinds: [], dependsOn: [] }),
  );
  value(
    registerDimension(hold, {
      recordTypes: ["tie" as ObjectTypeName],
      relationshipKinds: [{ name: "worked_with", graded: true, hubBound: 1000 }],
      removed: () => [],
      neighbours: ownRead,
    }),
  );
  return { seed, reader: dimensionsReader(registry) };
}

const ask = (moment: string | null) => ({
  node: NODE,
  kinds: null,
  at: moment as Instant | null,
  after: null,
  limit: 100,
});

export const Cases = casesObject({
  "a read answers from its own table through its own handle, judged at the moment asked in its zone": async (state) => {
    const { seed, reader } = world(state);
    seed([
      ["T-1", NODE, "ENT-2026-0002", "worked_with", "2026-01-01", "2026-12-31", "B"],
      ["T-2", "ENT-2026-0003", NODE, "worked_with", "2026-03-01", null, "D"],
      ["T-3", "ENT-2026-0004", "ENT-2026-0005", "worked_with", "2026-01-01", null, "A"],
    ]);
    const got = value(neighbours(reader, await contextOf(), TIES, ask("2026-06-01T12:00:00Z")));
    assert.deepEqual(
      got.items.map((item) => [item.id, item.undeterminedAt]),
      [
        ["T-1", false],
        ["T-2", true],
      ],
    );
  },

  // canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
  "a tie its owner holds at all times stands unmarked at any moment asked, its validity stating no bound": async (
    state,
  ) => {
    const { seed, reader } = world(state);
    seed([["T-1", NODE, "ENT-2026-0002", "worked_with", null, null, "B"]]);
    const ctx = await contextOf();
    for (const moment of ["1900-01-01T00:00:00Z", "2026-06-01T12:00:00Z", "2999-01-01T00:00:00Z", null]) {
      const [item] = value(neighbours(reader, ctx, TIES, ask(moment))).items;
      assert.deepEqual(
        [item?.timeless, item?.undeterminedAt, item?.valid.valid.from, item?.valid.valid.to],
        [true, false, null, null],
      );
    }
  },

  "a row the owner holds of a kind never registered is refused whole": async (state) => {
    const { seed, reader } = world(state);
    seed([
      ["T-1", NODE, "ENT-2026-0002", "worked_with", "2026-01-01", "2026-12-31", "B"],
      ["T-2", NODE, "ENT-2026-0003", "knows", "2026-01-01", "2026-12-31", "B"],
    ]);
    assert.deepEqual(neighbours(reader, await contextOf(), TIES, ask(null)), {
      ok: false,
      code: "answer_nonconforming",
    });
  },

  "a tie out at the moment asked, as the team's zone reads the day, is refused": async (state) => {
    const { seed, reader } = world(state);
    // The tie ends on 31 May in Los Angeles, which is still 31 May there at 06:00 UTC on 1 June, and over by 08:00.
    seed([["T-1", NODE, "ENT-2026-0002", "worked_with", "2026-01-01", "2026-05-31", "C"]]);
    const ctx = await contextOf();
    assert.equal(value(neighbours(reader, ctx, TIES, ask("2026-06-01T06:00:00Z"))).items.length, 1);
    assert.deepEqual(neighbours(reader, ctx, TIES, ask("2026-06-01T08:00:00Z")), {
      ok: false,
      code: "answer_nonconforming",
    });
  },

  "a validity stating no zone is judged in every offset a zone keeps, with the zones workerd holds": async (state) => {
    const { seed, reader } = world(state, null);
    seed([["T-1", NODE, "ENT-2026-0002", "worked_with", "2026-06-01", "2026-06-01", "C"]]);
    const ctx = await contextOf();
    // At 11:00 UTC that day is over in the zones furthest east and not begun in those furthest west, but holds between.
    assert.equal(value(neighbours(reader, ctx, TIES, ask("2026-06-01T11:00:00Z"))).items.length, 1);
    // A day later it is over in every zone.
    assert.deepEqual(neighbours(reader, ctx, TIES, ask("2026-06-03T00:00:00Z")), {
      ok: false,
      code: "answer_nonconforming",
    });
  },
});
