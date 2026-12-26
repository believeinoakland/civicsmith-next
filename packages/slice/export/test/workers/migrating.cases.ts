// Export's tables as the release before kept them, brought to what this one keeps.
import assert from "node:assert/strict";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  parseActor,
  parseStoreName,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { EXPORT_PACKAGE, exportLog, exportProgress } from "../../contract.ts";
import { OWNER, signedFor } from "./signing.ts";
import { looked, PROBE, testClock, value, world } from "./support.ts";

const NEW = ["asking", "withdrawal", "asking_here", "source_page"];
/** How many steps of each changed table the release before had. */
const STEPS: Readonly<Record<string, number>> = { log: 2, tally: 1, run: 1, part: 2, page: 2 };
const EARLIER = {
  ...EXPORT_PACKAGE,
  tables: EXPORT_PACKAGE.tables
    .filter(({ name }) => !NEW.includes(name))
    .map((table) =>
      value(declareTable({ ...table, migrations: table.migrations.slice(0, STEPS[table.name] ?? undefined) })),
    ),
};
const earlier = (name: string): TableDeclaration =>
  EARLIER.tables.find((one) => String(one.name) === name) ?? assert.fail(`no table ${name}`);

export const Cases = casesObject({
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "an export begun by the release before is a reduced one in the log, goes on being taken, and a complete copy can be signed for beside it":
    async (s, env) => {
      const clock = testClock();
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const store = value(openStore(s.storage, value(parseStoreName("migrated")), clock, randomness));
      const by = {
        producedBy: { component: EXPORT_PACKAGE.name, version: "0.1.0" },
        actor: value(parseActor("operator")),
      };
      const [began, ends, id] = ["2026-12-22T09:00:00.000Z", "2027-01-05T09:00:00.000Z", "EXPT-2026-abcdefgh12345678"];
      const log = {
        export: id,
        began,
        ends,
        by_actor: "operator",
        reason: "Moving.",
        kind: "reduced",
      };
      value(
        transact(value(bindPackage(store, EARLIER)), by, (tx) => {
          const rows: readonly Statement[] = [
            sql`INSERT INTO ${earlier("tally")} (export, rows, markers, files, last_at) VALUES (${id}, 3, 0, 1, ${began})`,
            sql`INSERT INTO ${earlier("run")} (export, ends) VALUES (${id}, ${ends})`,
            sql`INSERT INTO ${earlier("part")} (export, part, shape, pages, done, stale) VALUES (${id}, ${`corpus:${PROBE}:audit`}, ${'["administrators_only",1,["id"]]'}, 1, 1, 0)`,
            sql`INSERT INTO ${earlier("page")} (export, part, page, held, unread, size, fingerprint, moves) VALUES (${id}, ${`corpus:${PROBE}:audit`}, 0, 0, 0, 2, ${"0".repeat(64)}, '[0]')`,
          ];
          for (const row of rows) value(run(tx, row));
          return append(tx, earlier("log"), log);
        }),
      );
      const w = await world(s, env, { name: "migrated", clock, locked: [OWNER] });
      const [entry] = (await looked(w, exportLog, { after: null }, "admin")).entries;
      assert.deepEqual(
        [entry?.kind, entry?.signed, entry?.withdrawn, entry?.taken],
        ["reduced", null, null, { rows: 3, markers: 0, files: 1, sourcePages: 0, lastAt: began }],
      );
      const { kind, tables } = await looked(w, exportProgress, { export: id });
      assert.equal(kind, "reduced");
      // Whether a table was written in since is not known of a page the release before took.
      const pages = tables.filter((one) => one.pages > 0).map((one) => [String(one.table), one.done, one.written]);
      assert.deepEqual(pages, [["audit", true, true]]);
      assert.equal((await signedFor(w)).stands, "waits");
    },
});
