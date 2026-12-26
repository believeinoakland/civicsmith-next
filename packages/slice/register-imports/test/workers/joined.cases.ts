// What crosses the three packages of the registers, from a register's name to a row removed and a copy put back.
import assert from "node:assert/strict";
import { REGISTER_LIST_PACKAGE, registerListRebuild } from "@civicsmith/slice-register-list";
import {
  filesOfRegister,
  REGISTERS_PACKAGE,
  type RegisterRow,
  registersRebuild,
  removeRow,
  rowsBetween,
  type SourceFile,
  searchRegisters,
} from "@civicsmith/slice-registers";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, HOUR, TIPS, type World } from "@civicsmith/world";
import {
  REGISTER_IMPORTS_PACKAGE,
  type RegisterImport,
  readImportAgain,
  registerImportsRebuild,
} from "../../contract.ts";
import { ADA, AT, BEN, broughtIn, CID, csv, importOf, stopsAfter, yearOf } from "./bringing.ts";
import { brought, dayOf, EVERY, importingOf, listOf, named, PART, registersOf, sourcesOf, world } from "./world.ts";

const PACKAGES = [REGISTER_LIST_PACKAGE, REGISTERS_PACKAGE, REGISTER_IMPORTS_PACKAGE];
const tips = { project: TIPS as string };
const ADA_LATER = "Ada Lane,120.00,F-1";
const written = ({ latest }: Pick<RegisterRow, "latest">) => latest.cells.map((cell) => cell.written);
const rows = async (w: World): Promise<readonly RegisterRow[]> =>
  (
    await w.done("bo", searchRegisters, {
      registers: null,
      filter: EVERY,
      standing: false,
      order: "as_filed",
      after: null,
      limit: 20,
    })
  ).items;
/** Each row held: its cells, what it is of by its first day, and how it stands. */
const held = async (w: World) =>
  (await rows(w))
    .map((row) => [
      written(row).join(),
      row.of.covers.covers === "period" ? row.of.covers.period.start.slice(0, 4) : "",
      row.standing.standing,
      row.versions,
    ])
    .sort();
const files = async (w: World, one: RegisterImport): Promise<readonly SourceFile[]> =>
  (await w.done("bo", filesOfRegister, { register: one.register as string, part: PART, after: null, limit: 20 })).items;
const again = async (w: World, one: RegisterImport) => {
  await w.pass(DAY);
  await w.done("bo", readImportAgain, { import: one.import, from: { at: "source" }, stated: [], reason: null });
  await w.settle();
  return (await importOf(w, one)).last;
};

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a register a member names comes in for a project, says what changed since, and never brings back a row removed":
    async (state, env) => {
      const w = world(state, env);
      const read = await named(w);
      const { at } = sourcesOf(w);
      at.set(AT, { body: csv(ADA, BEN), etag: '"a"' });
      const one = await broughtIn(w, read, tips);
      assert.deepEqual([one.last.files[0]?.confirmed?.by, one.watched.watched], ["ann", true]);
      at.set(AT, { body: csv(ADA_LATER, CID), etag: '"b"' });
      const { added, changed, gone } = (await again(w, one)).rows;
      assert.deepEqual([added, changed, gone], [1, 1, 1]);
      assert.deepEqual(await held(w), [
        [ADA_LATER, "2024", "stands", 2],
        [BEN, "2024", "gone", 1],
        [CID, "2024", "stands", 1],
      ]);
      const ada = (await rows(w)).find((row) => written(row)[0] === "Ada Lane");
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", removeRow, { row: ada?.row as string, ground, reason: "It may not be held." });
      at.set(AT, { body: csv("Ada Lane,130.00,F-1", CID, "Dot Hale,5.00,F-9"), etag: '"c"' });
      const last = await again(w, one);
      assert.deepEqual([last.rows.added, last.rows.changed, last.rows.passedOver], [1, 0, 1]);
      assert.deepEqual(
        (await held(w)).map(([cells]) => cells),
        [BEN, CID, "Dot Hale,5.00,F-9"],
      );
    },

  // canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  "an older file brought in afterward stands behind what is shown, and one of another period beside it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await named(w);
    sourcesOf(w).at.set(AT, { body: csv(ADA_LATER, CID), etag: '"b"' });
    const one = await broughtIn(w, read, tips);
    const before = await held(w);
    const why = "to show how the count changed";
    const older = await brought(w, csv(ADA, BEN, CID));
    const said = { covers: one.covers[0]?.covers as SourceFile["data"]["covers"], standing: null };
    const settled = { part: PART, ...said, date: { on: dayOf("2024-07-01"), reason: "It is on its cover page." } };
    const second = await broughtIn(w, read, { document: older, settled, reason: why });
    assert.equal(second.last.cut, null);
    // Ada's row has a version more and reads as it did. Ben's comes in, and is gone by the file that came before it.
    assert.deepEqual([second.last.rows.added, second.last.rows.behind], [1, 1]);
    assert.deepEqual(await held(w), [[ADA_LATER, "2024", "stands", 2], [BEN, "2024", "gone", 1], before[1]]);
    const [last, earlier] = await files(w, one);
    assert.ok(last !== undefined && earlier !== undefined);
    assert.deepEqual([last.order, last.why, earlier.order], ["last", "none_needed", "earlier"]);
    assert.equal(typeof earlier.why === "object" && earlier.why.reason, why);
    const between = await w.done("bo", rowsBetween, {
      first: earlier.file as string,
      second: last.file as string,
      which: "changed",
      after: null,
      limit: 5,
    });
    assert.deepEqual(
      [between.stands, between.items.map(({ before, after }) => [before, after].map((one) => one?.cells[1]?.written))],
      ["earlier", [["100.00", "120.00"]]],
    );
    const other = await brought(w, csv(ADA));
    const third = await broughtIn(w, read, { document: other, year: 2023 });
    assert.deepEqual([third.last.rows.added, third.last.files[0]?.why], [1, "none_needed"]);
    assert.deepEqual(await held(w), [
      [ADA, "2023", "stands", 1],
      [ADA_LATER, "2024", "stands", 2],
      [BEN, "2024", "gone", 1],
      [CID, "2024", "stands", 1],
    ]);
  },

  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "a copy put back in the midst of a reading has what was held, and goes on to the same rows": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const gray = "Zed Gray,1.00,F-0";
    await broughtIn(w, read, { document: await brought(w, csv(gray)), year: 1999 });
    const [row] = await rows(w);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", removeRow, { row: row?.row as string, ground, reason: "It may not be held." });
    /** What stands of three packages in a copy: no table that never leaves, and no derived file. */
    const putBack = async () => {
      for (const { name, tables } of PACKAGES)
        for (const { name: table } of tables.filter(({ exportClass }) => exportClass === "never")) {
          const like = `%${name.replace(/^@civicsmith\//, "").replaceAll("-", "_")}\\_\\_${table}`;
          const [found] = state.storage.sql
            .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ? ESCAPE '\\'", like)
            .toArray();
          assert.ok(found, `no table ${table} of ${name}`);
          state.storage.sql.exec(`DELETE FROM "${found.name}"`);
        }
      const { objects } = await env.FILES.list({ prefix: `${w.filesName}/derived/slice-register` });
      if (objects.length > 0) await env.FILES.delete(objects.map(({ key }) => key));
      for (const { rebuild } of [
        registerListRebuild(listOf(w)),
        registersRebuild(registersOf(w)),
        registerImportsRebuild(importingOf(w)),
      ])
        for (let at = rebuild(null); at !== null; at = rebuild(at));
    };
    const ends = async (year: number, stopAt: number) => {
      const own = `Year ${year},${year}.00,F-${year}`;
      const dated = (day: string) =>
        ({
          part: PART,
          covers: yearOf(year),
          date: { on: dayOf(`${year}-${day}`), reason: "It is on its cover page." },
          standing: null,
        }) as const;
      const document = await brought(w, csv(ADA, BEN, own));
      const first = await broughtIn(w, read, { document, year, settled: dated("02-01") });
      const then = await brought(w, csv(ADA_LATER, CID, gray, own));
      await w.pass(HOUR);
      await w.done("ann", readImportAgain, {
        import: first.import,
        from: { at: "document", document: then as string },
        stated: [dated("03-01")],
        reason: null,
      });
      const writes = await stopsAfter(w, stopAt);
      if (stopAt > 0) await putBack();
      await w.pass(DAY);
      const { last } = await importOf(w, first);
      const these = (await held(w))
        .filter(([, of]) => of === String(year))
        .map(([cells, , ...stands]) => [String(cells).replaceAll(String(year), "this year"), ...stands]);
      return { writes, came: [last.doing, last.rows, last.files.length, last.documents.length, these] };
    };
    const whole = await ends(2001, 0);
    assert.deepEqual(whole.came.at(-1), [
      [ADA_LATER, "stands", 2],
      [BEN, "gone", 1],
      [CID, "stands", 1],
      ["Year this year,this year.00,F-this year", "stands", 1],
    ]);
    // As its rows arrive, once they are compared, and as the last of it is written.
    for (const stopAt of [1, Math.ceil(whole.writes / 2), whole.writes])
      assert.deepEqual((await ends(2001 + stopAt, stopAt)).came, whole.came, `put back after ${stopAt}`);
  },
});
