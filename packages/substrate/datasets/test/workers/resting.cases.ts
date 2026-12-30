// What here rests on a document that is about to be limited to some projects, as seen from outside them; and what stays
// here of one that was expunged.
import assert from "node:assert/strict";
import type { HiddenReader } from "@civicsmith/kernel-authority";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type OutsideReader, outsideTogether, standsOutside } from "@civicsmith/kernel-passages";
import { factsOutside, moneyMoved } from "@civicsmith/substrate-money";
import { dutiesOutside } from "@civicsmith/substrate-obligations";
import { staffingAt } from "@civicsmith/substrate-organisations";
import { addParticipant, eventsOutside } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptBinding,
  type CountedRef,
  type DrawKey,
  datasetsOutside,
  datasetsResting,
  freezeSet,
  freezeUses,
  readDraw,
  readMoneyIngest,
  readTable,
  recordDraw,
  recordVisit,
  type SetKey,
  stateTableData,
  type TableKey,
  tableSources,
  tableStandIn,
  tablesRemoved,
  tableValidOn,
  writeMoneyFromTable,
} from "../../contract.ts";
import {
  act,
  attested,
  capture,
  captured,
  column,
  day,
  entity,
  expungeDocument,
  fireOnce,
  givesWay,
  heldUses,
  identifier,
  later,
  looked,
  PROJECT_A,
  page,
  refusedWith,
  spreadsheet,
  table,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const OTHER = "PRJ-2026-0002" as Id<string>;
const COLUMNS = [column("office"), column("closed")];
const csv = (n: number) => `office,closed\r\nClerk ${n},yes\r\n`;

/** Every project but those a case opens is hidden. */
const hiddenIn =
  (w: World): HiddenReader =>
  (project) => ({ hidden: !w.fakes.discoverable.has(project), lastHidden: null });

/** How whatever the record names stands, as the composition root joins it. */
const stands =
  (w: World): OutsideReader =>
  (asked) =>
    standsOutside(w.intake.hold, {
      EVT: (some) => eventsOutside(w.time, some),
      MNY: (some) => factsOutside(w.money, () => w.ctx.scheduler, some),
      DUT: dutiesOutside(w.obligations, () => w.ctx.scheduler),
    })(asked);

/** What rests on a document about to be limited to a project, by default Ann's. */
const resting = (w: World, on: string, within: Id<string> = PROJECT_A, how = stands(w)) =>
  datasetsResting(w.datasets, hiddenIn(w), how)([on as Id<string>], [within], [PROJECT_A, OTHER])?.toSorted() ?? null;

/** How what is counted stands once a document is limited to Ann's project. */
const standing = (w: World, on: string, counted: CountedRef) => {
  const seenBy = datasetsOutside(
    w.datasets,
    hiddenIn(w),
    stands(w),
  )({ documents: [on as Id<string>], within: [PROJECT_A], projects: [PROJECT_A, OTHER] })(counted);
  if (seenBy.includes("hidden")) return "hidden";
  return outsideTogether(seenBy.filter((one) => one !== null));
};

/** A table declared from a fresh capture, with the document it lies in. */
async function held(w: World, n: number, over: Record<string, unknown> = {}) {
  const address = capture(w, csv(n));
  const { key } = value(await table(w, csv(n), COLUMNS, { capture: address, ...over })).written;
  return { key, document: w.fakes.captures.get(address)?.document as string };
}

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a table goes with its document alone, and stays where another document shows it whole": async (s) => {
    const w = await world(s);
    const one = await held(w, 1);
    assert.deepEqual([resting(w, one.document), standing(w, one.document, { table: one.key })], [[], "goes"]);
    assert.equal(standing(w, captured(w), { table: one.key }), "apart");
    const again = value(await table(w, csv(1).replaceAll("\r\n", "\n"), COLUMNS)).written;
    assert.equal(again.key, one.key);
    assert.deepEqual([resting(w, one.document), standing(w, one.document, { table: one.key })], [[], "apart"]);
    assert.equal(standing(w, one.document, { table: "0".repeat(64) as TableKey }), "hidden", "one not held");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "what a project not named made rests on the document, and what a hidden one that is named made does not": async (
    s,
  ) => {
    const w = await world(s);
    const one = await held(w, 1, { focus: PROJECT_A });
    const draw = { set: one.key, n: 1, seed: "s", question: null, focus: PROJECT_A };
    const drawn = await wrote(w, recordDraw, draw);
    assert.deepEqual(resting(w, one.document, OTHER), [one.key, drawn.key].toSorted());
    assert.deepEqual([resting(w, one.document), standing(w, one.document, { draw: drawn.key })], [[], "hidden"]);
    w.fakes.discoverable.add(PROJECT_A);
    assert.equal(standing(w, one.document, { draw: drawn.key }), "goes", "a project anybody may learn of shows it");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  "a set rests on each document it holds, and a draw on its set's and on a visit's testimony and exhibits": async (
    s,
  ) => {
    const w = await world(s);
    const [one, two] = [captured(w), captured(w)];
    const freeze = (ids: readonly string[]) => wrote(w, freezeSet, { query: "late requests", ids, focus: null });
    const draw = (set: string, question: string | null) =>
      wrote(w, recordDraw, { set, n: 1, seed: "s", question, focus: null });
    const lone = await freeze([one]);
    const drawn = await draw(lone.key, "Was it answered?");
    const how = (on: string, key: DrawKey | SetKey) =>
      standing(w, on, key === lone.key ? { set: lone.key } : { draw: key });
    assert.deepEqual([resting(w, one), how(one, lone.key), how(one, drawn.key)], [[], "goes", "goes"]);
    const pair = await freeze([one, two]);
    assert.deepEqual(resting(w, one), [pair.key]);
    const mixed = await draw(pair.key, null);
    assert.deepEqual(resting(w, one), [pair.key, mixed.key].toSorted());
    const [testimony, exhibit] = [captured(w, false, "ann"), captured(w)];
    const visit = (item: string, exhibits: readonly string[], said = testimony) =>
      wrote(w, recordVisit, {
        draw: drawn.key,
        item,
        testimony: said,
        finding: "yes",
        exhibits,
        observedAt: day("2025-04-02"),
      });
    await visit(one, [exhibit]);
    assert.deepEqual([resting(w, testimony), resting(w, exhibit)], [[drawn.key], [drawn.key]]);
    assert.deepEqual(resting(w, one), [pair.key, mixed.key, drawn.key].toSorted(), "the visit's testimony stays");
    await visit(one, [], captured(w, true, "ann"));
    assert.deepEqual([resting(w, testimony), how(testimony, drawn.key)], [[], "hidden"], "nobody outside sees it now");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a frozen table of uses rests on each event, and nothing is told where how one stands can't be": async (s) => {
    const w = await world(s);
    const { events } = await heldUses(w, ["waiver", "discretion"]);
    const uses = await wrote(w, freezeUses, {
      powers: null,
      classBy: null,
      office: null,
      from: null,
      to: null,
      focus: null,
    });
    const doc = captured(w);
    const saying =
      (said: "goes" | "apart" | null): OutsideReader =>
      (asked) => {
        const how = stands(w)(asked);
        return (id) => (id === events[0]?.id ? said : how(id));
      };
    assert.deepEqual(
      (["goes", "apart", null] as const).map((said) => resting(w, doc, PROJECT_A, saying(said))),
      [[uses.table.key], [], null],
    );
    // A document that alone states whom an act concerned takes the table with it, though the act is seen without it.
    const only = await attested(w, events[0]?.id ?? "", "2026-02-10");
    const subject = { event: events[0]?.id, entity: await entity(w), role: "subject", vote: null };
    await wrote(w, addParticipant, { ...subject, attestation: only.attestation });
    const told = await wrote(w, freezeUses, {
      powers: null,
      classBy: null,
      office: null,
      from: null,
      to: null,
      focus: null,
    });
    const over = (key: TableKey) => standing(w, only.document, { table: key });
    assert.deepEqual([over(uses.table.key), over(told.table.key)], ["loses", "goes"]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  "a table resolved through a crosswalk rests on the crosswalk's document": async (s) => {
    const w = await world(s);
    const declared = async (text: string, columns: readonly unknown[], address = capture(w, text)) => {
      const { key } = value(await table(w, text, columns as never, { capture: address })).written;
      return { key, document: w.fakes.captures.get(address)?.document as string };
    };
    const pairs = "local,official\r\nacme,V-100\r\n";
    const ends = [
      column("local", "string", { role: "crosswalk_from" }),
      column("official", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
    ];
    const walk = await declared(pairs, ends);
    const payee = column("vendor", "string", { role: "payee", resolves: { crosswalk: walk.key } });
    const paid = await declared("vendor,amount\r\nacme,5.00\r\n", [payee, column("amount", "number")]);
    assert.deepEqual(
      [resting(w, walk.document), standing(w, walk.document, { table: paid.key })],
      [[paid.key], "loses"],
    );
    assert.deepEqual(resting(w, paid.document), [], "the crosswalk rests on nothing of the table's");
    const both = [walk.document as Id<string>, paid.document as Id<string>];
    assert.deepEqual(datasetsResting(w.datasets, hiddenIn(w), stands(w))(both, [PROJECT_A], [PROJECT_A]), []);
    const secret = capture(w, "vendor,amount\r\nacme,6.00\r\n", true);
    await declared("vendor,amount\r\nacme,6.00\r\n", [payee, column("amount", "number")], secret);
    assert.deepEqual(resting(w, walk.document), [paid.key], "nor one nobody outside sees");
    await declared(pairs.replaceAll("\r\n", "\n"), ends);
    assert.deepEqual(resting(w, walk.document), [], "another document shows the crosswalk whole");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a table rests on the document by which whoever sees it is told how settled it is, and not on an earlier one": async (
    s,
  ) => {
    const w = await world(s);
    const address = capture(w, csv(1));
    const { key } = value(await table(w, csv(1), COLUMNS, { capture: address })).written;
    const says = async (standing: string, document: string) => {
      const passage = page(document);
      const said = { standing: { standing, words: "So it says", passage }, resolution: null, sourceDate: null };
      await wrote(w, stateTableData, { table: key, capture: address, focus: null, said });
      return document;
    };
    const first = await says("partial", captured(w));
    assert.deepEqual(resting(w, first), [key]);
    await says("final", captured(w, true));
    assert.deepEqual(resting(w, first), [key], "those outside are told the first still");
    const last = await says("amended", captured(w));
    assert.deepEqual([resting(w, first), resting(w, last)], [[], [key]]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an ingest goes with the table it writes from, and rests with it where another project made it": async (s) => {
    const w = await world(s);
    for (const number of ["V-100", "V-999"])
      await identifier(w, await entity(w, "institution", number), "vendor", number);
    const text = "vendor,payer,amount,paid\r\nV-100,V-999,5.00,2025-03-15\r\n";
    const resolves = { space: "vendor" };
    const columns = [
      column("vendor", "string", { role: "payee", resolves }),
      column("payer", "string", { role: "payer", resolves }),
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
    const address = capture(w, text);
    const document = w.fakes.captures.get(address)?.document as string;
    const { key } = value(await table(w, text, columns, { capture: address, focus: PROJECT_A })).written;
    const binding = (await wrote(w, adoptBinding, { table: key, roles, reason: "It is so." })).key;
    const { ingest } = await wrote(w, writeMoneyFromTable, { binding, rows: [2], reason: null });
    assert.deepEqual(resting(w, document, OTHER), [key, ingest].toSorted());
    assert.deepEqual(resting(w, document), []);
    w.fakes.discoverable.add(PROJECT_A);
    assert.deepEqual(resting(w, document), [], "it goes with the document");
  },

  // canon:2fvj3r — Expunging
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:tnxf4b — The removal of cited material is never silent
  "what was read of an expunged document is gone, its declaration staying, and what others share or resolve through goes with the last of them":
    async (s) => {
      const w = await world(s);
      const rows = (name: string) => {
        const { sql } = s.storage;
        const [table] = sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%datasets%${name}`)
          .toArray();
        return sql.exec(`SELECT * FROM "${table?.name}"`).toArray();
      };
      const says = (word: string) =>
        [
          ...["data_table", "table_row", "roster_match", "table_said", "money_binding", "ingest_outcome", "held_list"],
          ...["ingest", "gone_document"],
        ].filter((name) => JSON.stringify(rows(name)).includes(word));
      const documentOf = (address: string) => w.fakes.captures.get(address)?.document ?? "";
      const expunged = async (document: string) => {
        await expungeDocument(w, document, { ground: "unlawful_to_hold" });
        later(w, 1);
        await fireOnce(w);
      };
      const [works, city] = [await entity(w), await entity(w)];
      await identifier(w, works, "vendor", "V-100");
      await identifier(w, city, "vendor", "V-999");
      const pairs = "shop,number\r\nHarbour Works,V-100\r\n";
      const walk = capture(w, pairs);
      const crosswalk = value(
        await table(
          w,
          pairs,
          [
            column("shop", "string", { role: "crosswalk_from" }),
            column("number", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
          ],
          { capture: walk },
        ),
      ).written.key;
      const ledger = "dockhand,mooring,amount\r\nHarbour Works,V-999,1500.00\r\n";
      const columns = [
        column("dockhand", "string", { role: "payee", resolves: { crosswalk } }),
        column("mooring", "string", { role: "payer", resolves: { space: "vendor" } }),
        column("amount", "number", { role: "amount", unit: "USD" }),
      ];
      const [first, second] = [capture(w, ledger), capture(w, `${ledger}\r\n`)];
      const estimate = captured(w);
      const vintage = {
        key: "berths",
        valid: { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } },
      };
      const said = {
        standing: { standing: "preliminary", words: "a harbour estimate", passage: page(estimate) },
        resolution: { rows: { unit: "fiscal_year", body: "the harbour board" } },
        sourceDate: { date: day("2025-04-05"), reason: "Ann saw its cover." },
      };
      const { key } = value(await table(w, ledger, columns, { capture: first, vintage, said })).written;
      assert.equal(value(await table(w, ledger, columns, { capture: second })).written.key, key);
      const one = (given: string) => ({ value: given });
      const roles = {
        ...{ amount: { column: "amount" }, payer: { column: "mooring" }, payee: { column: "dockhand" } },
        ...{ period: one("2025"), kind: one("payment"), phase: one("actual"), stage: one("paid") },
        ...{ basis: one("cash"), currency: one("USD") },
      };
      const bound = await wrote(w, adoptBinding, { table: key, roles, reason: "The ledger pays by it." });
      const { ingest } = await wrote(w, writeMoneyFromTable, { binding: bound.key, rows: [2], reason: null });
      const drawn = await wrote(w, recordDraw, { set: key, n: 1, seed: "s", question: null, focus: null });
      const lists = (of: string) => rows("held_list").filter(({ list }) => String(list).startsWith(of));
      assert.deepEqual([lists("asked").length, lists("drawn").length], [1, 1]);
      await fireOnce(w);
      const { outcomes } = await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 });
      assert.ok(outcomes.items.every((one) => "written" in one) && outcomes.items.length === 1);

      const roster = "unit,helm\r\nV-999,Harbour Works\r\n";
      const crew = await table(w, roster, [
        column("unit", "string", { role: "roster_organisation", resolves: { space: "vendor" } }),
        column("helm", "string", { role: "roster_person", resolves: { crosswalk } }),
      ]);
      assert.ok(crew.ok && says(works).includes("roster_match"));

      // What another document said of its data goes with that one alone.
      await expunged(estimate);
      assert.deepEqual(says("harbour estimate"), []);
      assert.deepEqual(says("Ann saw its cover."), ["table_said"]);

      // The rows are the other document's still; what was adopted over this one, and written by it, is not.
      const moved = moneyMoved(w.money, () => w.ctx.scheduler);
      await expunged(documentOf(first));
      assert.notEqual(
        moneyMoved(w.money, () => w.ctx.scheduler),
        moved,
      );
      const read = await looked(w, readTable, { table: key, after: null, limit: 10 });
      assert.deepEqual(read.rows.items, [{ row: 2, cells: ["Harbour Works", "V-999", "1500.00"] }]);
      assert.deepEqual(says("berths"), []);
      assert.deepEqual(says("2025-04-05"), []);
      assert.deepEqual(says("Ann saw its cover."), ["table_said"]);
      assert.deepEqual(says("The ledger pays by it."), ["money_binding"]);
      assert.deepEqual([rows("money_binding")[0]?.roles, rows("ingest_outcome").length], ["{}", 0]);
      assert.deepEqual(says("the harbour board"), []);
      const period = rows("table_said").find(({ part }) => part === "resolution");
      assert.deepEqual([period?.said, period?.author], [JSON.stringify({ rows: { unit: "fiscal_year" } }), "ann"]);
      assert.deepEqual([lists("asked").length, lists("drawn").length], [0, 1]);
      const readFrom = (named: typeof key) =>
        tableSources(w.datasets)(null, named).map(({ passage }) => passage.document);
      const standIn = tableStandIn(w.datasets, key);
      assert.ok(standIn !== null && standIn !== key);
      for (const named of [key, standIn]) assert.deepEqual(readFrom(named), [documentOf(first), documentOf(second)]);
      assert.deepEqual(tableSources(w.datasets)(w.ctx.ann, standIn), [], "no call reads a table by its stand-in");

      // With the last document the rows go, and the same bytes captured again are read again.
      await expunged(documentOf(second));
      assert.deepEqual(says("dockhand"), []);
      assert.deepEqual(
        rows("table_row").filter((row) => row.data_table === key),
        [],
      );
      const draw = rows("draw").find((row) => row.key === drawn.key);
      assert.deepEqual([draw?.frame_hash, draw?.frame_size, draw?.author, lists("drawn").length], ["", 0, "ann", 0]);
      const tombstones = s.storage.sql.exec("SELECT key_json FROM store__meaning__tombstones").toArray();
      assert.ok(!JSON.stringify(tombstones).includes(key), "a tombstone holds no digest of the cells");
      const anywhere = (word: string) => [
        ...says(word),
        ...(JSON.stringify(rows("draw")).includes(word) ? ["draw"] : []),
      ];
      assert.deepEqual(anywhere(key), [], "the key is a digest of the cells, and is held nowhere");
      assert.deepEqual(readFrom(standIn), [documentOf(first), documentOf(second)]);
      const newly = capture(w, `${ledger}\r\n\r\n`);
      const again = value(await table(w, ledger, columns, { capture: newly })).written;
      assert.equal(again.key, key);
      assert.deepEqual(
        [readFrom(key), readFrom(standIn)],
        [[documentOf(newly)], [documentOf(first), documentOf(second)]],
      );
      const back = await looked(w, readTable, { table: key, after: null, limit: 10 });
      assert.equal(back.rows.items.length, 1);

      // Whom a roster's rows name by a crosswalk goes with that; whom they name of themselves stays.
      await expunged(documentOf(walk));
      assert.deepEqual([says(works), says(city)], [[], ["roster_match"]]);

      // A document that alone states whom a frozen act concerned takes the frozen rows with it.
      const { events } = await heldUses(w, ["waiver"]);
      const only = await attested(w, events[0]?.id ?? "", "2026-02-10");
      const subject = { event: events[0]?.id, entity: await entity(w), role: "subject", vote: null };
      await wrote(w, addParticipant, { ...subject, attestation: only.attestation });
      const uses = await wrote(w, freezeUses, {
        powers: null,
        classBy: null,
        office: null,
        from: null,
        to: null,
        focus: null,
      });
      assert.ok(says(subject.entity).includes("table_row"));
      await expunged(only.document);
      assert.ok(!says(subject.entity).includes("table_row") && !says(uses.table.key).includes("data_table"));

      // So does one that a power was adopted from, by whose office alone the row says who decided.
      const report = captured(w);
      const from = { kind: "recommendation", cites: page(report), by: null };
      const kept = await heldUses(w, ["waiver"], false, undefined, from);
      const offices = await wrote(w, freezeUses, {
        powers: null,
        classBy: null,
        office: kept.clerk,
        from: null,
        to: null,
        focus: null,
      });
      const heldRows = () => rows("table_row").filter((row) => row.data_table === offices.table.key).length;
      assert.equal(heldRows(), 1);
      await expunged(report);
      assert.equal(heldRows(), 0);
      assert.deepEqual(rows("gone_document"), []);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2fvj3r — Expunging
  "what was read in a letter's file that gave way is shown to nobody from then on, and goes once no hold keeps it, while what the copy says is read as any":
    async (s) => {
      const w = await world(s);
      const rows = (name: string) =>
        s.storage.sql.exec(`SELECT * FROM "meaning__substrate_datasets__${name}"`).toArray();
      const gone = async (ground: "confidential" | "unlawful_to_hold") => {
        const other = captured(w);
        await expungeDocument(w, other, { ground });
        return other;
      };
      const [works, city] = [await entity(w), await entity(w)];
      await identifier(w, works, "vendor", "V-100");
      await identifier(w, city, "vendor", "V-999");
      const ledger = "payer,payee,amount\r\nV-999,V-100,1500.00\r\n";
      const copy = (n: number) => `${ledger}${"\r\n".repeat(n)}`;
      const party = (role: "payer" | "payee") => column(role, "string", { role, resolves: { space: "vendor" } });
      const columns = [party("payer"), party("payee"), column("amount", "number", { role: "amount", unit: "USD" })];
      const first = capture(w, ledger);
      const letter = w.fakes.captures.get(first)?.document ?? "";
      const declared = async (address: string, of: readonly Record<string, unknown>[] = columns) =>
        value(await table(w, ledger, of, { capture: address })).written.key;
      const key = await declared(first);
      const plain = await declared(first, [column("payer"), column("payee"), column("amount")]);
      const one = (given: string) => ({ value: given });
      const roles = {
        ...{ amount: { column: "amount" }, payer: { column: "payer" }, payee: { column: "payee" } },
        ...{ period: one("2025"), kind: one("payment"), phase: one("actual"), stage: one("paid") },
        ...{ basis: one("cash"), currency: one("USD") },
      };
      const written = async () => {
        const binding = (await wrote(w, adoptBinding, { table: key, roles, reason: "The ledger pays by it." })).key;
        const { ingest } = await wrote(w, writeMoneyFromTable, { binding, rows: [2], reason: null });
        await fireOnce(w);
        return ingest;
      };
      /** How many money facts hold the ledger's amount. */
      const amounts = () =>
        s.storage.sql.exec(`SELECT * FROM "meaning__substrate_money__fact" WHERE figure LIKE '%1500%'`).toArray()
          .length;
      const ingest = await written();
      const drawn = await wrote(w, recordDraw, { set: plain, n: 1, seed: "s", question: null, focus: null });
      const others = await held(w, 1);
      const says = async (standing: string, document: string) => {
        const said = {
          standing: { standing, words: `It is ${standing}.`, passage: page(document) },
          ...{ resolution: null, sourceDate: null },
        };
        const { captures } = w.fakes;
        const address = [...captures].find(([, { document }]) => document === others.document)?.[0];
        const told = await wrote(w, stateTableData, { table: others.key, capture: address, focus: null, said });
        return told.standing.standing;
      };
      assert.deepEqual([await says("preliminary", captured(w)), await says("final", letter)], ["preliminary", "final"]);
      const { events } = await heldUses(w, ["waiver"]);
      const report = await attested(w, events[0]?.id ?? "", "2026-02-10");
      const subject = { event: events[0]?.id, entity: await entity(w), role: "subject", vote: null };
      await wrote(w, addParticipant, { ...subject, attestation: report.attestation });
      const uses = await wrote(w, freezeUses, {
        powers: null,
        classBy: null,
        office: null,
        from: null,
        to: null,
        focus: null,
      });

      const seen = async (table: TableKey) => {
        const read = await act(w, readTable, { table, after: null, limit: 10 });
        return read.ok ? (read.value as { rows: { items: readonly unknown[] } }).rows.items.length : read.code;
      };
      const settled = async () =>
        (await looked(w, readTable, { table: others.key, after: null, limit: 1 })).table.standing;
      /** The letters named as those that a table read in them went from, or a standing of the other table. */
      const noted = async () => {
        const of = async (document: string) => (await looked(w, tablesRemoved, { document })).removed;
        const { table: other } = await looked(w, readTable, { table: others.key, after: null, limit: 1 });
        const told = [await of(letter), await of(report.document), other.standingRemoved];
        return told.map((notes) => notes.map(({ document }) => document));
      };
      assert.deepEqual(await noted(), [[], [], []]);
      const isHidden = async () => {
        assert.deepEqual([await seen(plain), await seen(uses.table.key)], ["table_unknown", "table_unknown"]);
        assert.equal((await settled()).standing, "preliminary");
        refusedWith(await act(w, readMoneyIngest, { ingest, after: null, limit: 10 }), "ingest_unknown");
        refusedWith(await act(w, readDraw, { draw: drawn.key, after: null, limit: 10 }), "set_unknown");
        assert.deepEqual(await noted(), [[letter], [report.document], [letter]]);
      };

      // It gave way, and a hold keeps what was read there.
      later(w, 1);
      const follows = await gone("confidential");
      const second = await givesWay(w, letter, follows, copy(1));
      await givesWay(w, report.document, follows, "the report without a passage");
      w.litigation.stands = true;
      assert.equal(await seen(key), "table_unknown");
      await isHidden();
      await fireOnce(w);
      await isHidden();
      assert.deepEqual([rows("gave_way").length, rows("table_row").length], [2, 4]);

      // The copy has the ledger's very cells, and is read as any other document.
      later(w, 1);
      assert.equal(await declared(second), key);
      assert.equal(await seen(key), 1);
      await written();
      assert.equal(amounts(), 2);
      assert.equal(await says("final", letter), "final");
      const saidSince = [[letter], [report.document], []];
      assert.deepEqual(await noted(), saidSince, "a standing said since governs, and lists stay noted");
      const unlawful = await gone("unlawful_to_hold");
      w.meanwhile.run = async () => void (await givesWay(w, report.document, unlawful, "the report again"));
      assert.equal(await says("amended", report.document), "amended", "judged again by the copy that stands");

      // With the hold away it goes, but for the rows that the copy shows too.
      w.litigation.stands = false;
      later(w, 24 * 60 + 1);
      await fireOnce(w);
      assert.deepEqual([rows("gave_way"), rows("gone_document")], [[], []]);
      assert.equal(
        amounts(),
        1,
        "of what money wrote, what it wrote from the copy stays, and what is of the file goes",
      );
      assert.deepEqual(
        [await seen(key), await seen(plain), (await settled()).standing],
        [1, "table_unknown", "amended"],
      );
      assert.deepEqual(await noted(), saidSince, "told alike once it is removed");
      const declarations = rows("data_table").filter(({ document }) => document === letter);
      assert.deepEqual(
        declarations.map((row) => [row.columns === "[]", row.key === key]),
        [
          [true, true],
          [true, false],
          [false, true],
        ],
      );
      assert.deepEqual(
        [
          rows("money_binding")
            .map((row) => [row.declaration, row.roles === "{}"])
            .toSorted(),
          rows("ingest_outcome").length,
        ],
        [
          [
            [declarations[0]?.seq, true],
            [declarations[2]?.seq, false],
          ],
          1,
        ],
      );
      assert.deepEqual([rows("draw")[0]?.frame_hash, rows("draw")[0]?.frame_size], ["", 0]);
      assert.deepEqual(JSON.stringify(rows("table_said")).match(/It is \w+/g), [
        "It is preliminary",
        "It is final",
        "It is amended",
      ]);
      assert.ok(!JSON.stringify(rows("table_row")).includes(subject.entity));

      // A second time takes what the first copy showed; and a file that gives way while its table is read is refused.
      w.meanwhile.run = async () => void (await givesWay(w, letter, follows, copy(2)));
      refusedWith(await table(w, ledger, columns, { capture: second }), "capture_unknown");
      assert.equal(await seen(key), "table_unknown");
      later(w, 1);
      await fireOnce(w);
      const anywhere = (word: string) =>
        ["data_table", "table_row", "money_binding", "draw", "held_list"].filter((name) =>
          JSON.stringify(rows(name)).includes(word),
        );
      assert.deepEqual(
        [rows("gave_way"), anywhere(key), anywhere("1500.00"), rows("ingest_outcome")],
        [[], [], [], []],
      );
      const tombstones = s.storage.sql.exec("SELECT key_json FROM store__meaning__tombstones").toArray();
      assert.ok(!JSON.stringify(tombstones).includes(key), "a tombstone holds no digest of the cells");

      // A document deleted is shown no more before anything of it is taken, and its copy's table goes with it.
      const [third] = [...w.fakes.captures].find(([, { document }]) => document === letter) ?? [];
      assert.equal(await declared(third ?? ""), key);
      assert.equal(await seen(key), 1);
      await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
      assert.equal(await seen(key), "table_unknown");
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual([rows("gone_document"), rows("gave_way"), anywhere(key)], [[], [], []]);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a table read again from the copy as the file gives way stands and is kept from nobody for the place an emptied reading left, and one frozen from a power that went with a letter is told of on it":
    async (s) => {
      const w = await world(s);
      const follows = captured(w);
      await expungeDocument(w, follows, { ground: "confidential" });
      const file = (note: string) =>
        spreadsheet([
          { name: "Dues", rows: [[{ text: "name" }], [{ text: "Ada Park" }]] },
          { name: "Code", rows: [[{ text: note }]] },
        ]);
      const first = capture(w, file("one"));
      const letter = w.fakes.captures.get(first)?.document ?? "";
      // The letter quotes a text kept inside the team on another sheet than the table's.
      w.fakes.keptIn.set(letter, (place) => !("sheet" in place) || place.sheet !== "Dues");
      const extent = { sheet: "Dues", range: null };
      const declared = async (address: string) =>
        value(await table(w, "", [column("name")], { capture: address, extent })).written.key;
      const key = await declared(first);
      const seen = async (ctx: CallContext) => {
        const read = await act(w, readTable, { table: key, after: null, limit: 10 }, ctx);
        return read.ok ? "shown" : read.code;
      };
      const report = captured(w);
      const { clerk } = await heldUses(w, ["waiver"], false, undefined, {
        ...{ kind: "recommendation", cites: page(report), by: null },
      });
      const uses = await wrote(w, freezeUses, {
        powers: null,
        classBy: null,
        office: clerk,
        from: null,
        to: null,
        focus: null,
      });
      const noted = async () => (await looked(w, tablesRemoved, { document: report })).removed.length;
      assert.deepEqual([await seen(w.ctx.assistant), await noted()], ["shown", 0]);

      // Twice in one millisecond, so that the last time is dated ahead of the clock.
      later(w, 1);
      await givesWay(w, letter, follows, file("two"));
      const copy = await givesWay(w, letter, follows, file("three"));
      await givesWay(w, report, follows, "the report without a passage");
      assert.equal(await seen(w.ctx.ann), "table_unknown");
      refusedWith(await act(w, readTable, { table: uses.table.key, after: null, limit: 1 }), "table_unknown");
      assert.equal(await declared(copy), key);
      for (const _ of ["before what was read goes", "after it went"]) {
        assert.deepEqual([await seen(w.ctx.ann), await seen(w.ctx.assistant), await noted()], ["shown", "shown", 1]);
        later(w, 1);
        await fireOnce(w);
      }
      assert.deepEqual([await seen(w.ctx.ann), await seen(w.ctx.assistant), await noted()], ["shown", "shown", 1]);
    },

  // canon:2fvj3r — Expunging
  "rows held before they named their document or their declaration go with it all the same": async (s) => {
    const w = await world(s);
    const physical = (name: string) => `meaning__substrate_datasets__${name}`;
    const every = (name: string) => s.storage.sql.exec(`SELECT * FROM "${physical(name)}"`).toArray();
    for (const number of ["V-100", "V-999"]) await identifier(w, await entity(w), "vendor", number);
    const ledger = "payer,payee,amount\r\nV-999,V-100,1500.00\r\n";
    const address = capture(w, ledger);
    const party = (role: "payer" | "payee") => column(role, "string", { role, resolves: { space: "vendor" } });
    const columns = [party("payer"), party("payee"), column("amount", "number", { role: "amount", unit: "USD" })];
    const { key } = value(await table(w, ledger, columns, { capture: address })).written;
    const roles = {
      ...{ amount: { column: "amount" }, payer: { column: "payer" }, payee: { column: "payee" } },
      ...{
        period: { value: "2025" },
        kind: { value: "payment" },
        phase: { value: "actual" },
        stage: { value: "paid" },
      },
      ...{ basis: { value: "cash" }, currency: { value: "USD" } },
    };
    const bound = await wrote(w, adoptBinding, { table: key, roles, reason: "The ledger pays by it." });
    await wrote(w, writeMoneyFromTable, { binding: bound.key, rows: [2], reason: null });
    await fireOnce(w);
    assert.equal(every("ingest_outcome").length, 1);
    // As the migration leaves rows held before it, which it may not change.
    for (const [name, left] of [
      ["money_binding", "document"],
      ["ingest_outcome", "document"],
      ["table_row", "declaration"],
    ] as const) {
      s.storage.sql.exec(`DROP TRIGGER "${physical(name)}__append_only_update"`);
      s.storage.sql.exec(`UPDATE "${physical(name)}" SET ${left} = NULL`);
    }
    await expungeDocument(w, w.fakes.captures.get(address)?.document ?? "", { ground: "unlawful_to_hold" });
    later(w, 1);
    await fireOnce(w);
    assert.deepEqual([every("ingest_outcome"), every("table_row")], [[], []]);
    assert.deepEqual(
      every("money_binding").map((row) => [row.roles, row.reason]),
      [["{}", "The ledger pays by it."]],
    );
    assert.deepEqual(every("gone_document"), []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was read in a document expunged already is told still to rest on it, whatever else of it is gone or limited":
    async (s) => {
      const w = await world(s);
      const [one, two] = [await held(w, 1), await held(w, 2, { focus: PROJECT_A })];
      const drawn = await wrote(w, recordDraw, { set: one.key, n: 1, seed: "s", question: null, focus: PROJECT_A });
      for (const { document } of [one, two]) await expungeDocument(w, document, { ground: "unlawful_to_hold" });
      const asked = { documents: [one.document as Id<string>], within: [], projects: [PROJECT_A, OTHER] };
      const how = datasetsOutside(w.datasets, hiddenIn(w), stands(w))(asked);
      const of = (counted: CountedRef) => outsideTogether(how(counted).filter((told) => told !== null));
      assert.deepEqual(
        [of({ table: one.key }), of({ draw: drawn.key }), of({ table: two.key })],
        [...["goes", "goes", "apart"]],
      );
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
  "an office's staffing says that a roster read in a letter's old file or in a document went, or a crosswalk that matched one":
    async (s) => {
      const w = await world(s);
      const follows = captured(w);
      await expungeDocument(w, follows, { ground: "unlawful_to_hold" });
      const town = await entity(w, "body", "Town of Harbor");
      await identifier(w, town, "vendor", "V-500");
      const declared = async (
        text: string,
        columns: readonly ReturnType<typeof column>[],
        more: Record<string, unknown> = {},
      ) => {
        const address = capture(w, text, false);
        const { key } = value(await table(w, text, columns, { capture: address, ...more })).written;
        return { key, document: w.fakes.captures.get(address)?.document ?? "" };
      };
      const vintage = {
        key: "staff",
        valid: { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } },
      };
      const roster = (resolves: unknown) => [
        column("unit", "string", { role: "roster_organisation", resolves }),
        column("staff", "string", { role: "roster_person", resolves: { space: "vendor" } }),
      ];
      const letter = await declared("unit,staff\r\nV-500,V-501\r\n", roster({ space: "vendor" }), { vintage });
      const hidden = await declared("unit,staff\r\nV-500,V-502\r\n", roster({ space: "vendor" }), {
        vintage,
        focus: PROJECT_A,
      });
      const whole = await declared("unit,staff\r\nV-500,V-504\r\n", roster({ space: "vendor" }), { vintage });
      const crossing = await declared("from,to\r\nU-1,V-500\r\n", [
        column("from", "string", { role: "crosswalk_from" }),
        column("to", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
      ]);
      const stays = await declared("unit,staff\r\nU-1,V-503\r\n", roster({ crosswalk: crossing.key }), { vintage });
      const told = async (ctx: CallContext) => {
        const read = await looked(w, staffingAt, { organisation: town, at: "2025-06-01" }, ctx);
        const tables = read.rosters.flatMap((one) => ("table" in one ? [one.table as string] : []));
        return [tables.sort(), read.removed.map(({ document }) => document as string).sort()];
      };
      assert.deepEqual(await told(w.ctx.ann), [[letter.key, hidden.key, whole.key, stays.key].sort(), []]);
      w.fakes.unawareOf.add(crossing.document);
      later(w, 1);
      for (const [i, { document }] of [letter, hidden, crossing].entries())
        await givesWay(w, document, follows, `a copy ${i}`);
      await expungeDocument(w, whole.document, { ground: "unlawful_to_hold" });
      const gone = [
        [[], [letter.document, hidden.document, whole.document, crossing.document].sort()],
        [[], [letter.document, whole.document].sort()],
      ];
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], gone);
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], gone, "told alike once it is taken");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "an older edition that answers for one read in a letter's old file, or in a document, says that it went, and no key of that edition stays":
    async (s) => {
      const w = await world(s);
      const follows = captured(w);
      await expungeDocument(w, follows, { ground: "unlawful_to_hold" });
      const vintage = (key: string, year: string) => ({
        key,
        valid: { valid: { from: `${year}-01-01`, to: `${year}-12-31`, precision: "day", zone: "America/Halifax" } },
      });
      const declared = async (n: number, of: Record<string, unknown>, restricted = false) => {
        const address = capture(w, csv(n), restricted);
        const { key } = value(await table(w, csv(n), COLUMNS, { capture: address, ...of })).written;
        return { key, document: w.fakes.captures.get(address)?.document ?? "" };
      };
      const old = await declared(1, { vintage: vintage("roster", "2024") });
      const letter = await declared(2, { vintage: vintage("roster", "2025") });
      const sealed = await declared(3, { vintage: vintage("told in the letter", "2025") }, true);
      const fenced = await declared(4, { vintage: vintage("of a project", "2025"), focus: PROJECT_A });
      const whole = await declared(5, { vintage: vintage("roster", "2026") });
      const told = async (ctx: CallContext) => {
        const all = [];
        for (const key of ["roster", "told in the letter", "of a project"]) {
          const { removed, ...read } = await looked(w, tableValidOn, { vintage: key, at: "2025-06-01" }, ctx);
          all.push(["table" in read ? read.table : read.undetermined, removed.map(({ document }) => document)]);
        }
        const { table: read } = await looked(w, readTable, { table: old.key, after: null, limit: 1 }, ctx);
        return [...all, read.editionsRemoved.map(({ document }) => document)];
      };
      assert.deepEqual(await told(w.ctx.ann), [[letter.key, []], [sealed.key, []], [fenced.key, []], []]);
      later(w, 1);
      for (const [i, { document }] of [letter, sealed, fenced].entries())
        await givesWay(w, document, follows, `a copy ${i}`);
      await expungeDocument(w, whole.document, { ground: "unlawful_to_hold" });
      const none = "none_settles";
      const both = [letter.document, whole.document].sort();
      const gone = [
        [[none, both], [none, [sealed.document]], [none, [fenced.document]], both],
        [[none, both], [none, []], [none, []], both],
      ];
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], gone);
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], gone, "told alike once it is taken");
      const every = () =>
        s.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'meaning__substrate_datasets__%'")
          .toArray()
          .map(({ name }) => [String(name), s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()] as const);
      const kept = JSON.stringify(every());
      for (const key of ["told in the letter", "of a project"])
        for (const one of [key, sha256(new TextEncoder().encode(key))]) assert.ok(!kept.includes(one), one);
      const marks = () => every().find(([name]) => name.endsWith("__edition_mark"))?.[1].length;
      assert.equal(marks(), 4);
      // Its mark stays though the letter itself is expunged later, and tells the same.
      await expungeDocument(w, letter.document, { ground: "unlawful_to_hold" });
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual([marks(), await told(w.ctx.ann)], [4, gone[0]]);
    },
});
