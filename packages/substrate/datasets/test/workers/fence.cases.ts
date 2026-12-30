// What was made in a hidden project is fenced to it: every read, list, draw and slot answers a caller outside it
// as if it were not held; and who may name a project as a record's focus is whoever joined it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptBinding,
  bindingResolver,
  countedOf,
  declareTable,
  freezeSet,
  freezeUses,
  readMoneyIngest,
  readTable,
  recordDraw,
  recordVisit,
  rosterSource,
  setWhole,
  spotCheck,
  supersessionSeen,
  supersessionsOf,
  type TableKey,
  tableSources,
  tablesHeld,
  tableValidOn,
  writeMoneyFromTable,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  day,
  entity,
  heldUses,
  identifier,
  issued,
  later,
  looked,
  PROJECT_A,
  refusedWith,
  table,
  value,
  world,
  wrote,
} from "./support.ts";

const CSV = "office,closed\r\nClerk,yes\r\n";
const COLUMNS = [column("office"), column("closed")];

const VALID = { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } };
const HIDDEN = { focus: PROJECT_A };
const LATER_CSV = `${CSV}Ports,no\r\n`;

export const Cases = casesObject({
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "a table, a set and a draw made in a hidden project are absent to a caller outside it": async (s) => {
    const w = await world(s);
    const own = { focus: PROJECT_A };
    const valid = { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } };
    const vintage = { key: "closed", valid };
    const first = await issued(w, CSV, "2025-02-03");
    const old = value(await table(w, CSV, COLUMNS, { vintage, capture: first })).written;
    const second = await issued(w, LATER_CSV, "2025-03-03");
    const t = value(await table(w, LATER_CSV, COLUMNS, { ...own, vintage, capture: second })).written;
    const read = (key: string, ctx = w.ctx.bo) => act(w, readTable, { table: key, after: null, limit: 1 }, ctx);
    refusedWith(await read(t.key), "table_unknown");
    refusedWith(countedOf(w.datasets, w.ctx.bo, { table: t.key }), "table_unknown");
    // The table that superseded an open one is named only to who may see it, and is no version of the dataset to others.
    assert.equal(
      (value(await read(old.key, w.ctx.ann)) as { table: { supersededBy: unknown } }).table.supersededBy,
      t.key,
    );
    assert.equal((value(await read(old.key)) as { table: { supersededBy: unknown } }).table.supersededBy, null);
    const at = { vintage: "closed", at: "2025-06-01" };
    assert.deepEqual(await looked(w, tableValidOn, at, w.ctx.bo), { table: old.key, removed: [] });

    const ids = [captured(w), captured(w)];
    const set = await wrote(w, freezeSet, { query: "the project's question", ids, ...own });
    refusedWith(setWhole(w.datasets, w.ctx.bo, set.key), "set_unknown");
    refusedWith(countedOf(w.datasets, w.ctx.bo, { set: set.key }), "set_unknown");
    refusedWith(
      await act(w, recordDraw, { set: set.key, n: 1, seed: "s", question: null, focus: null }, w.ctx.bo),
      "set_unknown",
    );
    const uses = await heldUses(w, ["waiver"]);
    const frozen = await wrote(w, freezeUses, {
      powers: null,
      classBy: null,
      office: uses.clerk,
      from: null,
      to: null,
      ...own,
    });
    refusedWith(await read(frozen.table.key), "table_unknown");
    // The tables are listed and paged without a word of those the call may not see.
    const list = async (after: unknown, limit: number, ctx = w.ctx.bo) => {
      const page = await looked(w, tablesHeld, { after, limit }, ctx);
      return [page.items.map((one) => one.key), page.next];
    };
    assert.deepEqual(await list(null, 1), [[old.key], null]);
    assert.deepEqual(await list(null, 2, w.ctx.ann), [[frozen.table.key, t.key], t.key]);
    assert.deepEqual(await list(t.key, 2, w.ctx.ann), [[old.key], null]);
    refusedWith(await act(w, tablesHeld, { after: t.key, limit: 1 }, w.ctx.bo), "position_malformed");
  },

  // canon:mwxrgv — A draw is made over a frozen set and reproduces exactly from its seed, the set's fingerprint and the items drawn
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the same draw made in a hidden project and outside it is two, each with its own visits, and reproduces alike":
    async (s) => {
      const w = await world(s);
      const ids = [captured(w), captured(w)];
      const set = await wrote(w, freezeSet, { query: "all", ids, focus: null });
      const asked = { set: set.key, n: 1, seed: "s", question: "Is it?" };
      const theirs = await wrote(w, recordDraw, { ...asked, focus: PROJECT_A });
      const visit = { draw: theirs.key, finding: "yes", exhibits: [], observedAt: null, item: theirs.sample[0] };
      await wrote(w, recordVisit, { ...visit, testimony: captured(w, false, "ann") });
      const open = await wrote(w, recordDraw, { ...asked, focus: null }, w.ctx.bo);
      assert.notEqual(open.key, theirs.key);
      assert.deepEqual([open.sample, open.by, open.focus], [theirs.sample, "bo", null]);
      refusedWith(await act(w, spotCheck, { draw: open.key, confidence: null }, w.ctx.bo), "none_judged");
      refusedWith(await act(w, spotCheck, { draw: theirs.key, confidence: null }, w.ctx.bo), "set_unknown");
      refusedWith(
        await act(w, recordVisit, { ...visit, testimony: captured(w, false, "bo") }, w.ctx.bo),
        "set_unknown",
      );
      assert.equal((await looked(w, spotCheck, { draw: theirs.key, confidence: null })).estimate.yes, 1);
      assert.deepEqual(await wrote(w, recordDraw, { ...asked, focus: PROJECT_A }), theirs);
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a project is named as a focus only by who joined it, whatever custody shows them": async (s) => {
    const w = await world(s);
    const ids = [captured(w)];
    const set = await wrote(w, freezeSet, { query: "all", ids, focus: null });
    const declared = { capture: capture(w, CSV), extent: { whole: "file" }, columns: COLUMNS };
    const named = async () => [
      await act(
        w,
        declareTable,
        { ...declared, header: ["office", "closed"], vintage: null, focus: PROJECT_A },
        w.ctx.ada,
      ),
      await act(w, freezeSet, { query: "q", ids, focus: PROJECT_A }, w.ctx.ada),
      await act(w, recordDraw, { set: set.key, n: 1, seed: "s", question: null, focus: PROJECT_A }, w.ctx.ada),
      await act(
        w,
        freezeUses,
        { powers: null, classBy: null, office: null, from: null, to: null, focus: PROJECT_A },
        w.ctx.ada,
      ),
    ];
    for (const position of ["uninvited", "invited"] as const) {
      w.fakes.positions.set(`ada ${PROJECT_A}`, position);
      for (const one of await named()) refusedWith(one as Parameters<typeof refusedWith>[0], "focus_refused");
    }
    // Custody still reads what the project's own member made in it.
    const made = value(await table(w, LATER_CSV, COLUMNS, HIDDEN)).written;
    const read = await looked(w, readTable, { table: made.key, after: null, limit: 1 }, w.ctx.ada);
    assert.equal(read.table.focus, PROJECT_A);
    w.fakes.positions.set(`ada ${PROJECT_A}`, "owner");
    for (const one of await named()) assert.equal(one.ok, true);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a table declared in a hidden project supersedes nothing for a caller outside it, and an open one still does": async (
    s,
  ) => {
    const w = await world(s);
    const { bo, ann } = w.ctx;
    const vintage = { key: "closed", valid: VALID };
    const t = value(await table(w, CSV, COLUMNS, { vintage, capture: await issued(w, CSV, "2025-02-03") }, bo)).written;
    const standing = async (ctx = bo) => ({
      seen: supersessionsOf(w.datasets, ctx, t.key).map((one) => supersessionSeen(w.datasets, ctx, one)),
      by: (await looked(w, readTable, { table: t.key, after: null, limit: 1 }, ctx)).table.supersededBy,
    });
    assert.deepEqual(await standing(), { seen: [], by: null });
    const hidden = value(
      await table(w, LATER_CSV, COLUMNS, { ...HIDDEN, vintage, capture: await issued(w, LATER_CSV, "2025-03-03") }),
    ).written;
    assert.deepEqual(await standing(), { seen: [false], by: null });
    assert.deepEqual(await standing(ann), { seen: [true], by: hidden.key });
    // An open table of the same vintage supersedes for everyone, though the hidden one came first.
    const last = `${LATER_CSV}Roads,no\r\n`;
    const open = value(
      await table(w, last, COLUMNS, { vintage, capture: await issued(w, last, "2025-04-03") }, bo),
    ).written;
    assert.deepEqual(await standing(), { seen: [false, true], by: open.key });
    assert.deepEqual(await standing(ann), { seen: [true, true], by: open.key });
    // The first table's cells come again, inside the hidden project, from a file later than both: it stands to those who
    // see that alone.
    const again = `\ufeff${CSV}`;
    const same = value(
      await table(w, again, COLUMNS, { ...HIDDEN, vintage, capture: await issued(w, again, "2025-05-05") }),
    ).written;
    assert.equal(same.key, t.key);
    assert.deepEqual(await standing(), { seen: [false, true], by: open.key });
    assert.deepEqual(await standing(ann), { seen: [false, false], by: null });
  },

  // canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
  // canon:m3nb22 — A count is a disclosure
  "bytes a hidden project declared from a weaker capture grade nothing for a caller who sees them declared openly":
    async (s) => {
      const w = await world(s);
      const { bo, ann } = w.ctx;
      const weak = capture(w, CSV, false, { scale: "capture", letter: null });
      const hidden = value(await table(w, CSV, COLUMNS, { ...HIDDEN, capture: weak })).written;
      const t = value(await table(w, CSV, COLUMNS, {}, bo)).written;
      assert.equal(hidden.key, t.key);
      const told = (ctx: typeof bo) => {
        const { fingerprint, grade, why } = value(countedOf(w.datasets, ctx, { table: t.key as TableKey }));
        return [fingerprint, grade, why];
      };
      assert.deepEqual(
        [told(bo), told(ann)],
        [
          [t.key, { scale: "capture", letter: "C" }, "derivation_cap"],
          [t.key, { scale: "capture", letter: null }, "capture"],
        ],
      );
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
  "a binding adopted and an ingest asked over a hidden project's table are absent to a caller who declares the same bytes":
    async (s) => {
      const w = await world(s);
      const { bo, ann } = w.ctx;
      const csv = "vendor,payer,amount,paid\r\nV-100,V-999,5.00,2025-03-15\r\n";
      const columns = [
        column("vendor", "string", { role: "payee", resolves: { space: "vendor" } }),
        column("payer", "string", { role: "payer", resolves: { space: "vendor" } }),
        column("amount", "number", { role: "amount", unit: "USD" }),
        column("paid", "date", { role: "period" }),
      ];
      const roles = {
        amount: { column: "amount" },
        payer: { column: "payer" },
        payee: { column: "vendor" },
        period: { column: "paid" },
        kind: { value: "payment" },
        phase: { value: "actual" },
        basis: { value: "cash" },
        currency: { value: "USD" },
      };
      const t = value(await table(w, csv, columns, HIDDEN)).written;
      const theirs = await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." });
      const asked = { binding: theirs.key, rows: [2], reason: null };
      const { ingest } = await wrote(w, writeMoneyFromTable, asked);
      const resolve = (ctx: typeof bo) => value(bindingResolver(w.datasets)(ctx, t.key, theirs.key))?.adoptedBy ?? null;
      const read = (ctx: typeof bo) => act(w, readMoneyIngest, { ingest, after: null, limit: 10 }, ctx);
      later(w, 60);
      value(await table(w, csv, columns, {}, bo));
      // Seeing the bytes openly tells nothing of what was done with them in the project.
      const sources = tableSources(w.datasets);
      const [hers, his] = sources(null, t.key).map(({ passage }) => passage.document);
      assert.deepEqual(
        [bo, ann].map((ctx) => sources(ctx, t.key).map(({ passage }) => passage.document)),
        [[his], [hers, his]],
      );
      assert.notEqual(hers, his);
      refusedWith(await act(w, writeMoneyFromTable, asked, bo), "binding_unknown");
      refusedWith(await read(bo), "ingest_unknown");
      assert.deepEqual([resolve(bo), resolve(ann)], [null, "ann"]);
      const own = await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." }, bo);
      assert.deepEqual([own.key, own.by, own.at > theirs.at], [theirs.key, "bo", true]);
      assert.deepEqual([resolve(bo), resolve(ann)], ["bo", "ann"]);
      refusedWith(await read(bo), "ingest_unknown");
      value(await read(ann));
      assert.deepEqual(await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." }), theirs);
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:m3nb22 — A count is a disclosure
  "a roster made in a hidden project is read by none outside it, and decides nothing of the same roster held openly":
    async (s) => {
      const w = await world(s);
      const office = await entity(w, "office", "Town Clerk");
      await identifier(w, office, "vendor", "V-500");
      const csv = "unit,staff,post\r\nV-500,V-501,Deputy Clerk\r\n";
      const columns = [
        column("unit", "string", { role: "roster_organisation", resolves: { space: "vendor" } }),
        column("staff", "string", { role: "roster_person", resolves: { space: "vendor" } }),
        column("post", "string", { role: "roster_post" }),
      ];
      const vintage = { key: "staff", valid: VALID };
      const roster = (ctx = w.ctx.bo) =>
        value(
          rosterSource(w.datasets)(ctx, { organisation: office, units: [], at: day("2025-06-01") as never }),
        ).rosters.flatMap((one) => one.entries.map((entry) => entry.person));
      value(await table(w, csv, columns, { ...HIDDEN, vintage }));
      assert.deepEqual([roster(), roster(w.ctx.ann)], [[], [null]]);
      // The person is registered only now, so what the project's own declaration matched is not what this one does.
      const person = await entity(w, "person", "Dana Reyes");
      await identifier(w, person, "vendor", "V-501");
      value(await table(w, csv, columns, { vintage }, w.ctx.bo));
      assert.deepEqual([roster(), roster(w.ctx.ann)], [[person], [null]]);
    },
});
