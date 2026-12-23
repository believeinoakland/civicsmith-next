// What is large: a note, a name, a volume, a sheet, the records on one document, and what the index has not taken in.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { browse, checkIndex, countMatches, type FoundInThis, findInThis, findRebuild } from "../../contract.ts";
import { asked, everyPage, hitsOf, idsOf, laneOf, searched, WHOLE } from "./asks.ts";
import { docx } from "./made.ts";
import { tableOf, type World, world } from "./support.ts";

const whole = (document: string) => ({ document: document as never, extent: { kind: "document", ref: "whole" } });
const faults = async (w: World) => (await w.done("operator", checkIndex, { after: null, limit: 200 })).faults;

export const Cases = casesObject({
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  "a note of any script, as large as the record holds, is found by its words, and stops nothing after it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const cyrillic = await w.note({ title: "Отчет", body: `${"бюджет города ".repeat(34_000)}маяк` });
    const hangul = await w.note({
      title: "보고서",
      body: `${"한국어 ".repeat(100_000)}등대`,
      priority: "high",
      weight: 3,
    });
    const quoted = await w.note({ title: "Quoted", body: `${'"\\'.repeat(450_000)} beacon` });
    const small = await w.note({ title: "Small", body: "after them" });
    const document = await w.read("A page.\n");
    const check = async () => {
      const ids = async (query: string) => idsOf(await searched(w, query, { lanes: ["team"], join: "all" }), "team");
      assert.deepEqual(await ids("маяк бюджет"), [cyrillic]);
      assert.deepEqual(await ids("등대"), [hangul]);
      assert.deepEqual(await ids("등* note.priority:high"), [hangul]);
      assert.deepEqual(await ids("beacon"), [quoted]);
      assert.deepEqual(await ids("after"), [small]);
      const [hit] = hitsOf(await searched(w, "등대", { lanes: ["team"] }), "team");
      assert.deepEqual([hit?.title, hit?.excerpt?.text.endsWith("등대")], ["보고서", true]);
      assert.equal((await ids("state:draft sort:note.weight:asc"))[0], hangul);
    };
    await check();
    await w.settle();
    assert.equal(w.state.storage.sql.exec(`SELECT * FROM "${tableOf(w, "item")}"`).toArray().length, 4);
    await check();
    assert.deepEqual(await faults(w), []);
    const { sql } = w.state.storage;
    const rebuild = findRebuild(w.finding);
    for (const name of [...rebuild.tables, "place"]) sql.exec(`DELETE FROM "${tableOf(w, name)}"`);
    let after: string | null = null;
    do after = rebuild.rebuild(after);
    while (after !== null);
    await check();
    assert.deepEqual(idsOf(await searched(w, "page"), "passages"), [document]);
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "what is put in order by a very long name is read a page at a time": async (state, env) => {
    const w = await world(state, env);
    const notes: string[] = [];
    for (const letter of ["a", "b", "c"]) notes.push(await w.note({ title: letter.repeat(25_000) }));
    const order = { by: "name", descending: false } as const;
    const seen: string[] = [];
    let after: string | null = null;
    do {
      const page: { items: readonly { id: string }[]; next: string | null } = await w.done("ann", browse, {
        ...{ kinds: ["note"], within: WHOLE, only: null, order, after, limit: 1 },
      });
      seen.push(...page.items.map(({ id }) => id));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(seen, notes);
    assert.deepEqual((await everyPage(w, "state:draft sort:name:asc", "team", {}, 1)).ids, notes);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "the text of a long volume is taken in some at a time, each run going on where the last stood": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(`${Array.from({ length: 17_000 }, (_, n) => `Row ${n}`).join("\n\n")}\n`);
    const { sql } = w.state.storage;
    for (const name of ["document", "document_words", "unit", "unit_words", "place"])
      sql.exec(`DELETE FROM "${tableOf(w, name)}"`);
    const rebuild = findRebuild(w.finding);
    const held = () => Number(sql.exec(`SELECT COUNT(*) AS n FROM "${tableOf(w, "unit")}"`).one().n);
    const each: number[] = [];
    let after: string | null = null;
    do {
      after = rebuild.rebuild(after);
      each.push(held());
    } while (after !== null);
    assert.ok(each.length > 1 && (each[0] ?? 0) > 0 && (each[0] ?? 0) < 17_000, String(each));
    assert.equal(each.at(-1), 17_000);
    assert.deepEqual(idsOf(await searched(w, '"row 16999"'), "passages"), [document]);
    assert.deepEqual(await faults(w), []);
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  "an owner of very many records on one document is asked a bounded number of times for a page": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("The ferry sailed.\n");
    const other = await w.read("The ferry sank.\n", { name: "b.txt" });
    w.tolls.most = 20_000;
    w.tolls.records = Array.from({ length: 10_000 }, (_, n) => ({
      record: `TOLL-${n}`,
      cites: [whole(n === 9_999 ? other : document)],
      amount: 9,
    }));
    w.tolls.asked = 0;
    const answer = await searched(w, "ferry tolls.amount:>5", { lanes: ["passages"] }, "ann", null, 1);
    assert.ok(w.tolls.asked <= 40, `asked ${w.tolls.asked} times`);
    const lane = laneOf(answer, "passages");
    assert.deepEqual(lane.searched && lane.looked === "bounded" && lane.cuts, [{ by: "narrowing", lane: "tolls" }]);
    const all = await everyPage(w, "ferry tolls.amount:>5", "passages", {}, 1);
    assert.deepEqual([...all.ids].sort(), [document, other].sort());
    const counted = await w.done("ann", countMatches, {
      ask: asked("ferry tolls.amount:>5", { lanes: ["passages"] }),
    });
    assert.deepEqual(counted.lanes, [{ lane: "passages", searched: true, n: 2, undetermined: 0, looked: "whole" }]);
  },

  // canon:r36beb — "Find in this", and browse
  "a table that runs over many batches of a document is told alike however it is paged": async (state, env) => {
    const w = await world(state, env);
    const rows = Array.from({ length: 300 }, (_, n) => [`Pier ${n}`, `$${n + 1}`]);
    const document = await w.read(docx(["Before, $7."], [["Item", "Cost"], ...rows]), { name: "t.docx" });
    const csv = ["Vendor,Paid ($)", ...Array.from({ length: 9_000 }, (_, n) => `Crane ${n},${n}`)].join("\n");
    const sheet = await w.read(`${csv}\n`, { name: "paid.csv", mediaType: "text/csv" });
    const read = async (limit: number) => {
      const found: string[] = [];
      let after: string | null = null;
      do {
        const page: FoundInThis = await w.done("ann", findInThis, {
          ask: {
            within: { in: "documents", documents: [document, sheet] },
            kinds: ["money", "term"],
            term: "pier 299",
          },
          after,
          limit,
        });
        found.push(...page.matches.map(({ read: one, words }) => (one.as === "column" ? `${one.rows}` : words)));
        after = page.next;
      } while (after !== null);
      return found.sort();
    };
    assert.deepEqual(await read(200), ["$7", "300", "9000", "Pier 299"]);
    assert.deepEqual(await read(1), ["$7", "300", "9000", "Pier 299"]);
  },

  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  "a search is answered however much the index has not taken in": async (state, env) => {
    const w = await world(state, env);
    const note = await w.note({ title: "Beacon" });
    await w.settle();
    const { sql } = w.state.storage;
    const jot = await w.note({ title: "Later" });
    const names = sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%kernel_record%'")
      .toArray()
      .map(({ name }) => String(name));
    const isFeed = (name: string): boolean =>
      sql.exec(`SELECT * FROM "${name}" LIMIT 1`).columnNames.includes("change") &&
      sql.exec(`SELECT 1 FROM "${name}" WHERE bundle = ?`, jot).toArray().length > 0;
    const feed = names.find(isFeed);
    assert.ok(feed !== undefined, names.join());
    // Written as the record's own rows are, by nobody but this case.
    for (const { name } of sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ?", feed)
      .toArray())
      sql.exec(`DROP TRIGGER "${name}"`);
    const columns = sql.exec(`SELECT * FROM "${feed}" LIMIT 1`).columnNames;
    const cloned = columns.map((name) =>
      name === "position"
        ? "position + n"
        : name === "bundle"
          ? "'NOTE-2026-' || printf('%026d', n)"
          : name === "entry"
            ? "entry || n"
            : name,
    );
    sql.exec(
      `WITH RECURSIVE more(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM more WHERE n < 80000) INSERT INTO "${feed}" (${columns.join(", ")}) SELECT ${cloned.join(", ")} FROM "${feed}", more WHERE bundle = ?`,
      jot,
    );
    const answer = await searched(w, "beacon OR later", { lanes: ["team"] });
    assert.deepEqual([...idsOf(answer, "team")].sort(), [note, jot].sort());
    assert.equal(answer.unread, false);
  },
});
