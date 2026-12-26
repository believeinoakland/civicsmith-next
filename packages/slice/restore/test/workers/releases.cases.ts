// A copy taken by another release: an earlier one's rows are brought forward by their owners, and a later one's, or
// tables this Civicsmith cannot fill, are refused by name; and tables rebuilt from others are rebuilt in their order.
import assert from "node:assert/strict";
import { SOURCE_PARTS_READINGS } from "@civicsmith/intake-source-parts";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import {
  type OwnerReadings,
  type OwnerRebuild,
  type PackageStore,
  read,
  run,
  SAYS_NOTHING,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { EXPORT_PACKAGE, EXPORT_READINGS, exportLog, verifyExport } from "@civicsmith/slice-export";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginRestoration,
  type CopyRead,
  completeRestoration,
  RESTORE_PACKAGE,
  RESTORE_READINGS,
  readCopy,
  restorationLog,
  writePage,
} from "../../contract.ts";
import {
  act,
  type Copy,
  copyOf,
  emptied,
  fingerprintOf,
  Giver,
  looked,
  type Options,
  PROBE,
  refusedWith,
  rewritten,
  rowsOf,
  table,
  taken,
  textOf,
  value,
  WRITER,
  world,
  write,
} from "./support.ts";

const says = (...names: readonly string[]): OwnerReadings => ({
  owner: PROBE,
  tables: Object.fromEntries(names.map((name) => [name, SAYS_NOTHING])),
  accounts: () => ({ items: [], texts: [] }),
});

const first = (t: Parameters<Parameters<typeof table>[4]>[0]) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, words TEXT)`,
];
const LOG_1 = table("log", "exported", ["id"], {}, first);
const LOG_2 = table("log", "exported", ["id"], {}, first, (t) => [
  sql`ALTER TABLE ${t} ADD COLUMN size INTEGER NOT NULL DEFAULT 0`,
  sql`UPDATE ${t} SET size = length(words)`,
]);
const simple = (
  name: string,
  exportClass: "exported" | "leaves_locked" | "never" = "exported",
  derivedFrom: readonly string[] = [],
) => table(name, exportClass, ["id"], { derivedFrom }, (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY)`]);

/** `noted` again, its rows for administrators alone. */
const NOTED_FOR_ADMINISTRATORS = table("noted", "administrators_only", ["id"], {}, (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY)`,
]);

/** Rebuilds a table as the ids of another, noting when it was asked. */
const copies =
  (asked: string[], from: ReturnType<typeof simple>, ...into: readonly ReturnType<typeof simple>[]) =>
  (probe: PackageStore): OwnerRebuild => ({
    owner: PROBE,
    tables: into.map((one) => one.name),
    rebuild: (after) => {
      asked.push(after ?? "start");
      const one = into[after === null ? 0 : Number(after)];
      if (one === undefined) return null;
      const rows = value(read(probe, sql`SELECT id FROM ${from}`));
      value(
        transact(probe, WRITER, (tx) => {
          for (const { id } of rows) value(run(tx, sql`INSERT OR IGNORE INTO ${one} (id) VALUES (${id ?? null})`));
          return { ok: true as const, value: true };
        }),
      );
      return String((after === null ? 0 : Number(after)) + 1);
    },
  });

async function takenFrom(
  s: DurableObjectState,
  env: { readonly FILES: R2Bucket },
  options: Options,
  ...fills: Parameters<typeof write>[1][]
): Promise<Copy> {
  await emptied(s);
  const old = await world(s, env, options);
  write(old, ...fills);
  const copy = await taken(old);
  await emptied(s);
  return copy;
}

const named = (all: CopyRead["misfits"] | CopyRead["empty"]) =>
  all.filter((one) => one.owner === PROBE).map((one) => [one.table, one.why]);

export const Cases = casesObject({
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a copy an earlier release took is put back and brought forward, and a table added since comes back empty and is said to":
    async (s, env) => {
      const copy = await takenFrom(
        s,
        env,
        { tables: [LOG_1], readings: says("log"), rebuilds: () => [] },
        sql`INSERT INTO ${LOG_1} (id, words) VALUES ('a', 'four'), ('b', 'eleven')`,
      );
      const later = simple("later");
      const w = await world(s, env, {
        tables: [LOG_2, later],
        readings: says("log", "later"),
        rebuilds: () => [],
      });
      // It was made before exports said what they leave out, their kind or what that lacks, and of logs that kept none.
      // canon:k0cnxx — A team can leave
      const isLogOf =
        (of: string) =>
        ({ owner, table }: { readonly [field: string]: unknown }) =>
          owner === of && table === "log";
      const [isExportLog, isRestoreLog] = [isLogOf(EXPORT_PACKAGE.name), isLogOf(RESTORE_PACKAGE.name)];
      const before = {
        export: "EXPORT-2026-0099",
        at: "2026-01-02T03:04:05Z",
        by_actor: "operator",
        reason: "Moved once before.",
        fingerprint: "0".repeat(64),
        known: 1,
        counts: "{}",
        remarks: 0,
        empty: "[]",
        write_order: 1,
      };
      const earlier = rewritten(copy, {
        page: (rows, entry) => {
          if (isRestoreLog(entry)) return [before];
          return isExportLog(entry) ? rows.map(({ kind: _, asking: __, ...row }) => row) : rows;
        },
        manifest: ({ leftOut: _, kind: __, lacks: ___, apart: ____, ...manifest }) => ({
          ...manifest,
          tables: (manifest.tables as { [field: string]: JsonValue }[]).map((one) =>
            isExportLog(one) || isRestoreLog(one) ? { ...one, step: 1 } : one,
          ),
        }),
      });
      const found = await looked(w, readCopy, { manifest: textOf(earlier) });
      assert.deepEqual([named(found.misfits), named(found.empty)], [[], [["later", "unstated"]]]);
      assert.deepEqual([found.leftOut, found.kind], [null, "reduced"]);
      const verdict = await new Giver(earlier, w).all();
      assert.deepEqual([verdict.verdict, verdict.unchecked.at(-1)], ["verified", "moment_unstated"]);
      assert.deepEqual(rowsOf(w, LOG_2), [
        { id: "a", words: "four", size: 4 },
        { id: "b", words: "eleven", size: 6 },
      ]);
      const [logged] = (await looked(w, exportLog, { after: null }, "admin")).entries;
      assert.deepEqual([logged?.export, logged?.kind], [copy.manifest.export, "reduced"]);
      const restored = (await looked(w, restorationLog, {}, "admin")).entries;
      assert.deepEqual(
        restored.map((one) => [one.export, one.kind]),
        [copy.manifest.export, before.export].map((id) => [id, "reduced"]),
      );
    },

  "a copy of a later release, or with rows this Civicsmith has no place for, is refused and its tables named": async (
    s,
    env,
  ) => {
    const gone = simple("gone");
    const cache = simple("cache", "exported", ["gone"]);
    const copy = await takenFrom(
      s,
      env,
      {
        tables: [LOG_2, gone, cache],
        readings: says("log", "gone"),
        rebuilds: (probe) => [copies([], gone, cache)(probe)],
      },
      sql`INSERT INTO ${gone} (id) VALUES ('g')`,
    );
    const w = await world(s, env, {
      tables: [LOG_1, simple("cache")],
      readings: says("log", "cache"),
      rebuilds: () => [],
    });
    const { misfits } = await looked(w, readCopy, { manifest: textOf(copy) });
    assert.deepEqual(
      new Map(named(misfits) as [string, string][]),
      new Map([
        ["log", "table_newer"],
        ["gone", "table_unknown"],
        ["cache", "table_not_rebuilt"],
      ]),
    );
    const args = { manifest: textOf(copy), fingerprint: fingerprintOf(copy), reason: "Moved." };
    refusedWith(await act(w, beginRestoration, args), "copy_misfits");
    const twice = rewritten(copy, {
      manifest: (manifest) => ({
        ...manifest,
        tables: [...(manifest.tables as never[]), (manifest.tables as never[])[0]] as never,
      }),
    });
    const [last] = (await looked(w, readCopy, { manifest: textOf(twice) })).misfits.slice(-1);
    assert.equal(last?.why, "table_repeated");
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "rows of a table since rebuilt from others are passed over, and it is rebuilt, a piece at a time": async (s, env) => {
    const [source, kept] = [simple("source"), simple("kept")];
    const copy = await takenFrom(
      s,
      env,
      { tables: [source, kept], readings: says("source", "kept"), rebuilds: () => [] },
      sql`INSERT INTO ${source} (id) VALUES ('s')`,
      sql`INSERT INTO ${kept} (id) VALUES ('stale')`,
    );
    const rebuilt = simple("kept", "exported", ["source"]);
    const more = simple("more", "never", ["source"]);
    const asked: string[] = [];
    const w = await world(s, env, {
      tables: [source, rebuilt, more],
      readings: says("source"),
      rebuilds: (probe) => [copies(asked, source, rebuilt, more)(probe)],
    });
    await new Giver(copy, w).all();
    assert.deepEqual([rowsOf(w, rebuilt), rowsOf(w, more)], [[{ id: "s" }], [{ id: "s" }]]);
    assert.deepEqual(asked, ["start", "1", "2"]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "rows of a class that never leaves today are put back from a copy that carried them": async (s, env) => {
    const open = simple("noted");
    const copy = await takenFrom(
      s,
      env,
      { tables: [open], readings: says("noted"), rebuilds: () => [] },
      sql`INSERT INTO ${open} (id) VALUES ('n')`,
    );
    const closed = simple("noted", "never");
    const w = await world(s, env, { tables: [closed], readings: says("noted"), rebuilds: () => [] });
    await new Giver(copy, w).all();
    assert.deepEqual(rowsOf(w, closed), [{ id: "n" }]);
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "a table that leaves only locked today, which a copy states as carried or as rebuilt, is named, and none is put back":
    async (s, env) => {
      const open = simple("noted");
      const old = { tables: [open], readings: says("noted"), rebuilds: () => [] };
      const copy = await takenFrom(s, env, old, sql`INSERT INTO ${open} (id) VALUES ('n')`);
      const w = await world(s, env, { ...old, tables: [simple("noted", "leaves_locked")] });
      const asRebuilt = rewritten(copy, {
        manifest: (manifest) => ({
          ...manifest,
          tables: (manifest.tables as { [field: string]: JsonValue }[]).map((one) => {
            const { scope, owner, table: name, class: under } = one as { [field: string]: string };
            if (owner !== PROBE) return one;
            return { scope, owner, table: name, class: under, carried: "rule", derivedFrom: ["other"] } as never;
          }),
        }),
      });
      for (const stated of [copy, asRebuilt]) {
        const { misfits } = await looked(w, readCopy, { manifest: textOf(stated) });
        assert.deepEqual(named(misfits), [["noted", "table_only_locked"]]);
        const args = { manifest: textOf(stated), fingerprint: fingerprintOf(stated), reason: "Moved." };
        refusedWith(await act(w, beginRestoration, args), "copy_misfits");
      }
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "rows of a class that never leaves today, with no reading here, are a fault, and none of the copy is written": async (
    s,
    env,
  ) => {
    const open = simple("noted");
    const old = { tables: [open], readings: says("noted"), rebuilds: () => [] };
    const copy = await takenFrom(s, env, old, sql`INSERT INTO ${open} (id) VALUES ('n')`);
    const closed = simple("noted", "never");
    const w = await world(s, env, { tables: [closed], readings: null, rebuilds: () => [] });
    const verdict = await new Giver(copy, w).checked();
    const whole = value(
      await verifyExport({
        copy: copyOf(copy),
        readings: [SOURCE_PARTS_READINGS, EXPORT_READINGS, RESTORE_READINGS],
        expects: null,
        fingerprint: fingerprintOf(copy),
      }),
    );
    assert.ok(verdict.verdict === "not_verified" && whole.verdict === "not_verified");
    assert.deepEqual(verdict.findings, whole.findings);
    assert.deepEqual(verdict.findings.listed, [
      { code: "table_unread", at: { scope: "corpus", owner: PROBE, table: "noted" } },
    ]);
    assert.deepEqual(rowsOf(w, closed), []);
  },

  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "a copy that would fill a table its owner has written a key of its own in is refused before anything is given":
    async (s, env) => {
      const open = simple("noted");
      const old = { tables: [open], readings: says("noted"), rebuilds: () => [] };
      const copy = await takenFrom(s, env, old, sql`INSERT INTO ${open} (id) VALUES ('n')`);
      const closed = simple("noted", "never");
      const w = await world(s, env, { ...old, tables: [closed] });
      write(w, sql`INSERT INTO ${closed} (id) VALUES ('its own key')`);
      const args = { manifest: textOf(copy), fingerprint: fingerprintOf(copy), reason: "Moved." };
      refusedWith(await act(w, beginRestoration, args), "copy_not_empty");
      assert.deepEqual(rowsOf(w, closed), [{ id: "its own key" }]);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a table that comes back empty is named, whether its rows never leave today or the copy kept them back": async (
    s,
    env,
  ) => {
    const [source, cache, kept] = [simple("source"), simple("cache", "exported", ["source"]), simple("kept", "never")];
    const copy = await takenFrom(s, env, {
      tables: [source, cache, kept],
      readings: says("source"),
      rebuilds: (probe) => [copies([], source, cache)(probe)],
    });
    const w = await world(s, env, {
      tables: [source, simple("cache", "never"), simple("kept")],
      readings: says("source", "kept"),
      rebuilds: () => [],
    });
    const { misfits, empty } = await looked(w, readCopy, { manifest: textOf(copy) });
    assert.deepEqual(named(misfits), []);
    assert.deepEqual(named(empty), [
      ["cache", "never_leaves"],
      ["kept", "withheld"],
    ]);
    const verdict = await new Giver(copy, w).all();
    assert.deepEqual([verdict.verdict, verdict.unchecked], ["verified", ["tables_unknown"]]);
    const [entry] = (await looked(w, restorationLog, {}, "admin")).entries;
    assert.deepEqual(named(entry?.empty ?? []), named(empty));
    // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
    const partly = await world(s, env, {
      tables: [source, simple("cache", "never"), simple("kept", "never")],
      readings: says("source"),
      rebuilds: () => [{ owner: PROBE, tables: [], inPart: ["cache"], rebuild: () => null }],
    });
    assert.deepEqual(
      named((await looked(partly, readCopy, { manifest: textOf(copy) })).empty),
      [
        ["cache", "in_part"],
        ["kept", "never_leaves"],
      ],
      "what is given again of a table that never leaves is told from what is lost",
    );
    // A table rebuilt here does not come back empty, whatever the copy says of it.
    const rebuilt = await world(s, env, {
      tables: [source, cache, simple("kept", "never", ["source"])],
      readings: says("source"),
      rebuilds: (probe) => [copies([], source, cache, simple("kept", "never", ["source"]))(probe)],
    });
    assert.deepEqual(named((await looked(rebuilt, readCopy, { manifest: textOf(copy) })).empty), []);
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a copy that states a table of another class than it has here says that its tables were not checked": async (
    s,
    env,
  ) => {
    const more = { readings: says("noted"), rebuilds: () => [] };
    const copy = await takenFrom(s, env, { ...more, tables: [simple("noted")] });
    const w = await world(s, env, { ...more, tables: [NOTED_FOR_ADMINISTRATORS] });
    assert.deepEqual((await new Giver(copy, w).checked()).unchecked, ["tables_unknown"]);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "rows no table here can hold, or no migration bring forward, are told, and the copy is never completed": async (
    s,
    env,
  ) => {
    const old = { tables: [LOG_1], readings: says("log"), rebuilds: () => [] };
    const copy = await takenFrom(s, env, old, sql`INSERT INTO ${LOG_1} (id, words) VALUES ('a', 'x'), ('b', 'x')`);
    const once = table("log", "exported", ["id"], {}, first, (t) => [
      sql`CREATE UNIQUE INDEX ${t}_once ON ${t} (words)`,
    ]);
    const w = await world(s, env, { ...old, tables: [once] });
    const giver = new Giver(copy, w);
    await giver.checked();
    await giver.pages(writePage);
    refusedWith(await act(w, completeRestoration), "migration_failed");
    await emptied(s);
    const strict = table("log", "exported", ["id"], {}, (t) => [
      sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, words TEXT UNIQUE)`,
    ]);
    const other = await world(s, env, { ...old, tables: [strict] });
    const again = new Giver(copy, other);
    await again.checked();
    await assert.rejects(again.pages(writePage), /row_malformed/);
    assert.equal(rowsOf(other, strict).length, 0);
  },
});
