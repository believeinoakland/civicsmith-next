// A row as evidence: known again by its key or its cells, cited, extracted for a case, matched by a number, removed for
// good; and what is told of it all to the packages that rest on rows.
import assert from "node:assert/strict";
import { textOf } from "@civicsmith/intake-acquisition";
import { admitRegisterPart } from "@civicsmith/intake-gathering";
import { limitToProjects } from "@civicsmith/intake-withholding";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { readContent } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  citeRow,
  extractOf,
  identifierSubject,
  type ListedLimit,
  matchRow,
  type RegisterRow,
  type RowId,
  readRow,
  registersResting,
  removeRow,
  rowPlaces,
  rowsMovedAfter,
  rowsNamed,
  rowsRemovedUnderHold,
  rowsTakenFrom,
} from "../../contract.ts";
import {
  brought,
  cellsOf,
  DUES,
  entity,
  everyRow,
  FILINGS,
  filed,
  HOUR,
  importOf,
  listing,
  paged,
  refusedCode,
  search,
  serve_,
  THREE,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const LIMIT: ListedLimit = {
  limit: "federal_contributors",
  law: "52 U.S.C. 30111(a)(4)",
  words: "May not be sold or used to solicit contributions.",
  hosts: ["filings.example.gov"],
  headings: ["id", "committee"],
};
const USE = { limit: LIMIT.limit, law: LIMIT.law, words: LIMIT.words };

const held = async (state: DurableObjectState, env: never, over = {}): Promise<World> => {
  const w = await world(state, env);
  w.here.limits.push(LIMIT);
  w.here.listed.push(listing({ limit: LIMIT.limit, ...over }));
  serve_(w, filed(...THREE));
  return w;
};
const rowOf = async (w: World, first: string): Promise<RegisterRow> => {
  const { items } = await search(w);
  return (
    items.find(({ latest }) => latest.cells.some(({ written }) => written === first)) ?? assert.fail(`no ${first}`)
  );
};
const moved = (w: World) =>
  rowsMovedAfter(w.registers, null, 100).moved.map(({ did, row }) => [did, row === null ? null : "row"]);

export const Cases = casesObject({
  // canon:nnapet — The store is accretive
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a key on several rows, or none at all, loses no row and takes none for another's change": async (state, env) => {
    const w = await held(state, env as never);
    const [one, two] = THREE;
    if (one === undefined || two === undefined) return;
    const twice = { ...one, amount: "300", memo: "amended" };
    serve_(w, filed(one, twice, two, two));
    const made = await brought(w);
    assert.deepEqual([made.last.rows.added, (await search(w)).items.length], [4, 4]);
    let turn = 1;
    const again = async (...rows: typeof THREE) => {
      turn += 1;
      serve_(w, filed(...rows), `"${turn}"`);
      await w.again(made.import);
      await w.settle();
      const { added, changed, gone, notFound, held: stood } = (await importOf(w, made.import)).last.rows;
      return [added, changed, gone, notFound, stood];
    };
    assert.deepEqual(await again(two, one, two, twice), [0, 0, 0, 0, 4]);
    assert.deepEqual(await again(one, twice, two), [0, 0, 0, 1, 3]);
    assert.deepEqual(await again(one, { ...twice, amount: "301" }, two), [1, 0, 0, 1, 2]);

    w.here.listed[0] = listing({ keyed: [], key: "keyless" });
    const other = await brought(w, { register: "keyless" });
    assert.deepEqual([other.last.rows.added, other.last.rows.held], [3, 0]);
    const second = await brought(w, { register: "keyless" });
    assert.deepEqual([second.last.rows.added, second.last.rows.held], [0, 3]);
  },

  "a register given another key, or fewer columns, keeps its rows and makes none of them twice": async (state, env) => {
    const w = await held(state, env as never);
    const made = await brought(w, { project: TIPS });
    const jane = await rowOf(w, "Jane");
    w.here.listed[0] = listing({ keyed: ["last", "first"], limit: LIMIT.limit });
    serve_(w, `${filed(...THREE)}\r\n`, '"2"');
    await w.again(made.import);
    await w.pass(HOUR);
    const { rows } = (await importOf(w, made.import)).last;
    assert.deepEqual([rows.held, rows.added, rows.gone, rows.notFound], [3, 0, 0, 0]);
    assert.equal((await rowOf(w, "Jane")).row, jane.row);
    // A key the rows held never had: they are looked for no longer, and what comes is held beside them.
    const more = listing().columns.map((column) =>
      column.heading === "phone" ? { heading: "phone", keeps: false as const, why: "phone" as const } : column,
    );
    const columns = [...more, { heading: "extra", keeps: true as const, role: { holds: "words" as const } }];
    w.here.listed[0] = listing({ columns, keyed: ["extra"], limit: LIMIT.limit });
    const [head = "", ...lines] = filed(...THREE).split("\r\n");
    serve_(w, [`${head},extra`, ...lines.map((line, n) => `${line},k${n}`)].join("\n"), '"3"');
    await w.again(made.import);
    await w.pass(HOUR);
    const now = (await importOf(w, made.import)).last.rows;
    assert.deepEqual([now.added, now.gone, now.held], [3, 0, 0]);
    assert.equal((await w.done("ann", readRow, { row: jane.row, ...paged })).row.standing.standing, "not_read");
    assert.equal((await search(w, {}, { standing: true })).items.length, 3);
  },

  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "an extract from a source's answer that lost something states neither its fingerprint nor its size": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const rowsFor = [{ is: "filer", space: "person", address: "https://filings.example.gov/of/{value}.csv" }] as const;
    w.here.listed.push(listing({ columns: listing().columns.filter(({ heading }) => heading !== "phone"), rowsFor }));
    const extractFrom = async (value_: string, last: string, memo: string) => {
      const row = { id: Number(value_), last, amount: "5", filer: value_, memo };
      const text = filed(row).replaceAll(/,[^,\r]*(?=\r|$)/g, "");
      serve_(w, text, '"1"', `https://filings.example.gov/of/${value_}.csv`);
      await brought(w, { filter: { identifiers: [{ is: "filer", space: "person", value: value_ }] } });
      const { items } = await search(w, { names: [last] });
      const at = items[0]?.latest ?? assert.fail(`no ${last}`);
      const place = { kind: "sheet-range", ref: "x", sheet: "csv", range: "C2:C2" } as never;
      const { source, leftOut } = value(await extractOf(w.registers, await w.as("ann"), at.document, place));
      return [
        [source.of, source.sha256, source.bytes, leftOut.length],
        [w.sha256(text), text.length],
      ];
    };
    const [whole, [digest, size] = []] = await extractFrom("77", "Roe", "paid");
    assert.deepEqual(whole, ["answer", digest, size, 0]);
    const [lost] = await extractFrom("88", "Poe", "call 510-555-0199");
    assert.deepEqual(lost, ["answer", null, null, 0], "though the cell cited lost nothing");
  },

  // canon:hf5a4g — Every reference points at content, in one target vocabulary
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "a row is cited as a piece of the file that keeps it, and travels as an extract with its source and its limit":
    async (state, env) => {
      const w = await held(state, env as never);
      const text = filed(...THREE);
      await brought(w);
      const jane = await rowOf(w, "Jane");
      assert.deepEqual(jane.useLimit, USE);
      const cited = await w.done("ann", citeRow, { row: jane.row, document: null });
      assert.deepEqual([cited.document, cited.useLimit], [jane.latest.document, USE]);
      const same = await w.done("bo", citeRow, { row: jane.row, document: jane.latest.document });
      assert.equal(same.address, cited.address);
      const shown = await w.done("cy", readContent, { document: cited.document, address: cited.address });
      assert.deepEqual([shown.useLimit, JSON.stringify(shown.text).includes("250.00")], [USE, true]);
      const extract = value(await extractOf(w.registers, await w.as("bo"), cited.document, jane.latest.place as never));
      assert.deepEqual(
        [extract.is, extract.line, extract.source.sha256, extract.leftOut, extract.names, extract.laterVersion],
        ["register_extract", 2, w.sha256(text), ["phone"], ["Jane Roe"], false],
      );
      assert.deepEqual(extract.cells[5], { heading: "amount", written: "250.00" });
      const place = (range: string) => ({ kind: "sheet-range", ref: "x", sheet: "csv", range }) as never;
      const two = value(await extractOf(w.registers, await w.as("bo"), cited.document, place("C2:C2")));
      assert.deepEqual([two.cells, two.names], [[{ heading: "last", written: "Roe" }], ["Roe"]]);
      for (const range of ["A1:C1", "A2:C3", "A2:Z2", "A99:C99"])
        assert.equal(
          refusedCode(await extractOf(w.registers, await w.as("bo"), cited.document, place(range))),
          "not_a_row",
        );
      // The file is no text of the record's.
      const stands = await w.done("ann", textOf, { document: cited.document });
      assert.deepEqual(stands.state, { text: "register_rows" });
      const places = rowPlaces(w.registers);
      assert.deepEqual([places.holds(cited.document), places.size(cited.document)], [true, { rows: 4, columns: 9 }]);
      const rows = value(await places.cells(await w.as("ann"), cited.document, 1, 2));
      assert.deepEqual([rows.length, rows[0]?.[0], rows[1]?.[2]], [2, "id", "Roe"]);
      assert.equal(refusedCode(await places.cells(await w.as("ann"), cited.document, 3, 9)), "not_a_row");

      const unknown = { row: `ROW-${"0".repeat(32)}-0`, document: null };
      assert.equal(await w.refused("ann", citeRow, unknown), "row_unknown");
      assert.equal(await w.refused("ann", citeRow, { row: "ROW-1", document: null }), "row_unknown");
      assert.equal(await w.refused("ann", citeRow, { row: jane.row, document: "INFO-none" }), "document_unknown");
      const [named, none] = await rowsNamed(w.registers, await w.as("ann"), [jane.row, unknown.row as RowId]);
      assert.deepEqual([named?.row, none], [jane.row, null]);
    },

  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a kept file is no text of the record's from its filing on, also where the reading was stopped before it was noted":
    async (state, env) => {
      const w = await held(state, env as never);
      const bytes = new TextEncoder().encode("id,last\n1,Roe\n");
      const observed = {
        route: "register_part",
        locator: { locator: "address", address: "https://filings.example.gov/all.csv" },
        fetch: null,
        servedBy: null,
        fileOf: "file",
        inside: null,
        dropped: ["phone"],
        fromDocument: await w.read("id,last,phone\n1,Roe,555-0100\n"),
        file: w.sha256("id,last,phone\n1,Roe,555-0100\n") as Sha256Hex,
        fileAt: new Date(w.clock.now()).toISOString() as Instant,
      } as const;
      const text = async function* () {
        yield bytes;
      };
      const ctx = await w.as("ann");
      const { document } = value(await admitRegisterPart(w.start.gathering, ctx, observed, text(), "rows", ctx.caller));
      const places = rowPlaces(w.registers);
      assert.deepEqual([places.holds(document), places.size(document)], [true, null]);
      await w.pass(HOUR);
      assert.deepEqual((await w.done("ann", textOf, { document })).state, { text: "register_rows" });
    },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a row that reads otherwise or is gone says so in its extract, flags what cites it, and is in the feed": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w);
    const jane = await rowOf(w, "Jane");
    const { document } = await w.done("ann", citeRow, { row: jane.row, document: null });
    const [one, two] = THREE;
    const again = async (...rows: typeof THREE) => {
      serve_(w, filed(...rows), `"${rows.length}${rows[0]?.amount}"`);
      await w.again(made.import);
      await w.settle();
    };
    await again({ ...(one as (typeof THREE)[0]), amount: "20" }, two as (typeof THREE)[0]);
    const extract = value(await extractOf(w.registers, await w.as("ann"), document, jane.latest.place as never));
    assert.deepEqual([extract.laterVersion, extract.cells[5]?.written], [true, "250.00"]);
    const facts = await w.held(document);
    assert.equal(facts.source?.status, "modified");
    const read = await w.done("ann", readRow, { row: jane.row, ...paged });
    assert.deepEqual(
      read.items.map(({ cells }) => cells[5]?.written),
      ["20", "250.00"],
    );
    const first = await w.done("ann", readRow, { row: jane.row, after: null, limit: 1 });
    const second = await w.done("ann", readRow, { row: jane.row, after: first.next, limit: 1 });
    assert.deepEqual([second.items[0]?.cells[5]?.written, second.next], ["250.00", null]);
    assert.equal(await w.refused("ann", readRow, { row: jane.row, after: "x", limit: 1 }), "position_malformed");
    assert.deepEqual(
      moved(w)
        .map(([did]) => did)
        .sort(),
      ["changed", "gone"],
    );
    await again(...THREE);
    assert.deepEqual(
      moved(w)
        .slice(2)
        .map(([did]) => did)
        .sort(),
      ["came_back", "changed"],
    );
    const all = rowsMovedAfter(w.registers, null, 100).moved;
    const tail = rowsMovedAfter(w.registers, all[1]?.position ?? null, 100).moved;
    assert.deepEqual(tail, all.slice(2));
    // The profiles say otherwise of the limit, and of the register.
    w.here.limits[0] = { ...LIMIT, words: "Otherwise." };
    w.here.listed[0] = listing({ limit: LIMIT.limit, name: "Contributions" });
    await w.pass(25 * HOUR);
    const last = moved(w).slice(4);
    assert.deepEqual(last, [
      ["register_changed", null],
      ["use_limit_changed", null],
    ]);
  },

  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  "a row is matched to somebody by a number in its space, and never by a name": async (state, env) => {
    const w = await held(state, env as never);
    await brought(w);
    const jane = await entity(w, "person", "Jane Roe");
    const row = await rowOf(w, "Jane");
    assert.deepEqual(row.matches, []);
    const asked = { row: row.row, heading: "filer", entity: jane };
    assert.equal(await w.refused("ann", matchRow, { ...asked, heading: "last" }), "not_an_identifier");
    assert.equal(await w.refused("ann", matchRow, { ...asked, heading: "id" }), "name_alone");
    assert.equal(await w.refused("ann", matchRow, { ...asked, entity: "ENT-none" }), "entity_unknown");
    assert.equal(await w.refused("ann", matchRow, { ...asked, row: "ROW-none" }), "row_unknown");
    const poe = await rowOf(w, "Edgar");
    assert.equal(await w.refused("ann", matchRow, { ...asked, row: poe.row }), "not_an_identifier");
    const subject = await w.done("ann", identifierSubject, { register: FILINGS, is: "filer", value: " 77 " });
    assert.deepEqual(subject, {
      of: "register_query",
      address: "https://filings.example.gov/filer/77",
      identifier: "77",
      is: "filer",
      entity: null,
    });
    const one = (over: object) =>
      w.refused("ann", identifierSubject, { register: FILINGS, is: "filer", value: "77", ...over } as never);
    assert.equal(await one({ is: "docket" }), "no_answer_for_one");
    assert.equal(await one({ value: "Roe" }), "identifier_unnamed");
    assert.equal(await one({ register: "none" }), "register_unknown");
  },

  "a number a member says is somebody's joins every row that has it, citing the row": async (state, env) => {
    const w = await world(state, env);
    const columns = listing().columns.map((column) =>
      column.heading === "filer" ? { ...column, role: { holds: "identifier", is: "filer", space: "fund" } } : column,
    );
    w.here.listed.push(listing({ columns: columns as never }));
    const [one, two] = THREE as readonly [(typeof THREE)[0], (typeof THREE)[0]];
    serve_(w, filed({ ...one, filer: "101-20" }, { ...two, filer: "101-20" }));
    await brought(w);
    const jane = await entity(w, "institution", "The Harbor Fund");
    const row = await rowOf(w, "Jane");
    const matched = await w.done("ann", matchRow, { row: row.row, heading: "filer", entity: jane });
    assert.deepEqual(matched.matches, [{ heading: "filer", entity: jane }]);
    assert.deepEqual((await rowOf(w, "Edgar")).matches, [{ heading: "filer", entity: jane }]);
    const other = await entity(w, "institution", "Another Fund");
    assert.equal(
      await w.refused("ann", matchRow, { row: row.row, heading: "filer", entity: other }),
      "identifier_held",
    );
    const subject = await w.done("ann", identifierSubject, { register: FILINGS, is: "filer", value: "101-20" });
    assert.equal(subject.entity, jane);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a row whose file goes out of use shows no cell, is found by no search, and is not cited": async (state, env) => {
    const w = await held(state, env as never);
    await brought(w);
    const jane = await rowOf(w, "Jane");
    w.flagAll(true);
    await w.pass(8 * 24 * HOUR);
    const { row, items } = await w.done("ann", readRow, { row: jane.row, ...paged });
    assert.deepEqual([row.latest.cells, items[0]?.cells], [[], []]);
    assert.equal(row.latest.heldFrom, "scan_hold");
    assert.deepEqual((await search(w)).items, []);
    const { document } = jane.latest;
    assert.equal(await w.refused("ann", citeRow, { row: jane.row, document: null }), "row_held");
    const ann = await w.as("ann");
    assert.equal(refusedCode(await extractOf(w.registers, ann, document, jane.latest.place as never)), "row_held");
    assert.equal(refusedCode(await rowPlaces(w.registers).cells(ann, document, 1, 2)), "row_held");
    assert.deepEqual(await rowsNamed(w.registers, ann, [jane.row]), [null]);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a removed row is empty in every file that kept it, moves no other, and never comes back": async (state, env) => {
    const w = await held(state, env as never);
    const made = await brought(w);
    const [one, two, three] = THREE as readonly [(typeof THREE)[0], (typeof THREE)[0], (typeof THREE)[0]];
    serve_(w, filed({ ...one, memo: "secret word" }, two, three), '"2"');
    await w.again(made.import);
    await w.settle();
    const jane = await rowOf(w, "Jane");
    const edgar = await rowOf(w, "Edgar");
    const asked = { row: jane.row, ground: { ground: "court_order", order: "No. 5" }, reason: "An order." } as const;
    for (const reason of [" ", "https://db.example.com/?q=jane+doe"])
      assert.equal(await w.refused("ann", removeRow, { ...asked, reason }), "reason_malformed");
    assert.equal(
      await w.refused("ann", removeRow, { ...asked, ground: { ground: "court_order", order: "" } }),
      "ground_incomplete",
    );
    const demand = { ground: "lawful_demand", demandKind: "none", demand: "x" } as const;
    assert.equal(await w.refused("ann", removeRow, { ...asked, ground: demand }), "demand_kind_unlisted");
    w.here.hold = true;
    assert.equal(await w.refused("ann", removeRow, { ...asked, ground: { ground: "confidential" } }), "hold_in_place");
    w.here.hold = null;
    assert.equal(await w.refused("ann", removeRow, { ...asked, ground: { ground: "confidential" } }), "hold_unknown");
    w.here.hold = true;
    const gone = await w.done("ann", removeRow, asked);
    assert.deepEqual([gone.underHold, gone.copies.length, gone.stillHeld], [true, 2, []]);
    w.here.hold = false;
    await w.settle();
    assert.equal(await w.refused("ann", readRow, { row: jane.row, ...paged }), "row_removed");
    assert.equal(await w.refused("ann", removeRow, asked), "row_removed");
    const kept = await w.done("ann", readRow, { row: edgar.row, ...paged });
    assert.deepEqual(kept.row.latest.place, edgar.latest.place);
    assert.notEqual(kept.row.latest.document, edgar.latest.document);
    assert.deepEqual(cellsOf(await search(w), "first"), ["Edgar", "Janet"]);
    assert.deepEqual((await search(w, { names: ["jane"] })).items, []);
    assert.ok(!everyRow(w).includes("secret word"));
    assert.equal((await w.files()).includes("secret word"), false);
    const under = rowsRemovedUnderHold(w.registers, null, 10);
    assert.deepEqual(
      under.removed.map(({ row, hold }) => [row, hold]),
      [[jane.row, "in_place"]],
    );
    assert.deepEqual(rowsRemovedUnderHold(w.registers, under.next, 10).removed, []);

    const again = await brought(w);
    assert.deepEqual([again.last.rows.added, again.last.rows.passedOver, again.last.rows.held], [0, 1, 2]);
    assert.ok(moved(w).some(([did]) => did === "removed"));
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a kept file expunged takes its rows with it, and leaves those kept in another too with what is left of them": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    const made = await brought(w);
    const [one, two, three] = THREE as readonly [(typeof THREE)[0], (typeof THREE)[0], (typeof THREE)[0]];
    const jane = await rowOf(w, "Jane");
    const edgar = await rowOf(w, "Edgar");
    serve_(w, filed({ ...one, amount: "20" }, two, three), '"2"');
    await w.again(made.import);
    await w.settle();
    await w.expunge(jane.latest.document);
    await w.settle();
    const left = await w.done("ann", readRow, { row: jane.row, ...paged });
    assert.deepEqual([left.items.length, left.row.standing.standing], [1, "not_read"]);
    assert.equal(await w.refused("ann", readRow, { row: edgar.row, ...paged }), "row_removed");
    const again = await brought(w);
    assert.deepEqual([again.last.rows.added, again.last.rows.passedOver], [0, 3]);
    assert.deepEqual(cellsOf(await search(w), "amount"), ["20"]);
    assert.equal((await rowOf(w, "Jane")).standing.standing, "not_read");
    // What a reading sets aside goes within hours of its end.
    await w.pass(3 * HOUR);
    assert.ok(!(await w.files()).includes("Edgar"));
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  "a register behind an account comes in from a document, which says where from, and is then not limited": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never, { access: "account" });
    assert.equal(refusedCode(await w.planned({})), "act_required");
    const document = await w.read(filed(...THREE));
    assert.equal(refusedCode(await w.planned({ document: "INFO-none" })), "document_unknown");
    const other = await w.read("a,b\n1,2\n");
    assert.equal(refusedCode(await w.planned({ document: other })), "not_that_register");
    w.here.scanning = false;
    const unjudged = await w.read(`${filed(...THREE)}\n\n`);
    assert.equal(refusedCode(await w.planned({ document: unjudged })), "document_not_in_use");
    w.here.scanning = true;
    const made = await brought(w, { document, project: TIPS });
    assert.deepEqual(made.watched, { watched: false, why: "act_required" });
    const [file] = made.last.files;
    assert.deepEqual([file?.origin.came, file?.document], ["given", document]);
    assert.equal(rowsTakenFrom(w.registers)(document), true);
    assert.deepEqual(registersResting(w.registers)([document], [TIPS], null as never), [document]);
    assert.deepEqual(rowPlaces(w.registers).limitOn(document), USE);
    const limit = { documents: [document], projects: [TIPS], reason: "It was given in confidence." };
    assert.equal(await w.refused("ann", limitToProjects, limit), "rests_elsewhere");
    const confided = await w.read(`${filed(...THREE)}\n`, { limitedTo: [DUES] } as never);
    assert.equal(refusedCode(await w.planned({ document: confided })), "document_limited");
    const row = await rowOf(w, "Jane");
    const gone = await w.done("ann", removeRow, {
      row: row.row,
      ground: { ground: "unlawful_to_hold" },
      reason: "It may not be held.",
    });
    assert.deepEqual(gone.stillHeld, [document]);
  },

  "a document that rows of two registers came from is under the limit of either": async (state, env) => {
    const w = await held(state, env as never);
    w.here.limits.length = 0;
    w.here.listed.push(listing({ key: "open", access: "account" }), listing({ key: "under", access: "account" }));
    const document = await w.read(filed(...THREE));
    await brought(w, { register: "open", document });
    assert.equal(rowPlaces(w.registers).limitOn(document), null);
    w.here.limits.push(LIMIT);
    w.here.listed[2] = listing({ key: "under", access: "account", limit: LIMIT.limit });
    await brought(w, { register: "under", document });
    assert.deepEqual(rowPlaces(w.registers).limitOn(document), USE);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a row removed while the hold could not be asked is told so, and not as under one": async (state, env) => {
    const w = await held(state, env as never);
    await brought(w);
    const jane = await rowOf(w, "Jane");
    w.here.hold = null;
    const asked = { row: jane.row, ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." } as const;
    const gone = await w.done("ann", removeRow, asked);
    assert.equal(gone.underHold, true);
    const { removed } = rowsRemovedUnderHold(w.registers, null, 10);
    assert.deepEqual(
      removed.map(({ row, hold }) => [row, hold]),
      [[jane.row, "unknown"]],
    );
  },
});
