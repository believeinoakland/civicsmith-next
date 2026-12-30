// "Find in this": what is found by kind, where, how it is read, and what is said of what was not.
import assert from "node:assert/strict";
import { combine } from "@civicsmith/found-jurisdictions";
import { openPart } from "@civicsmith/intake-interpretation";
import { registerRegisterFiles } from "@civicsmith/intake-text";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FindAsk, type FoundHere, type FoundInThis, findInThis, subjectsIn } from "../../contract.ts";
import { docx, pdf, SCAN, workbook } from "./made.ts";
import { type CallerName, DUES, everyRow, fakeOcr, TIPS, value, type World, world } from "./support.ts";

const para = (n: number) => ({ kind: "doc-para", para: n, ref: `paragraph ${n + 1}` });
const find = (
  w: World,
  documents: readonly string[],
  kinds: readonly string[],
  more: { term?: string; after?: string | null; limit?: number; within?: FindAsk["within"] } = {},
  who: CallerName = "ann",
): Promise<FoundInThis> => {
  const { term = null, after = null, limit = 200, within = { in: "documents", documents } } = more;
  return w.done(who, findInThis, { ask: { within, kinds, term }, after, limit }) as Promise<FoundInThis>;
};
const read = (one: FoundHere): string => {
  switch (one.read.as) {
    case "people":
      return `${one.read.name} by ${one.read.by}`;
    case "money":
      return one.read.figure === null ? one.read.fault : JSON.stringify(one.read.figure);
    case "date":
      return `date ${one.read.date}`;
    case "period":
      return `${one.read.amount} ${one.read.unit}`;
    case "column":
      return `${one.read.holds} column ${one.read.column} of ${one.read.rows} under ${one.read.header}`;
    default:
      return one.read.as;
  }
};
const cameOut = ({ kinds }: FoundInThis) => Object.fromEntries(kinds.map(({ kind, cameOut: how }) => [kind, how]));
const NOTICE = `The fee is $1,200.50, due March 3, 2026 or within 30 days.

Each owner shall file a form. The clerk keeps it.

About fifty dollars was paid on May 4.
`;

export const Cases = casesObject({
  // canon:r36beb — "Find in this", and browse
  // canon:4305q6 — "Found by search" is neutral: nothing is recorded until a member records it
  "amounts, dates, periods, requirements and a phrase are found where they stand, and nothing is written": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(NOTICE, { name: "notice.txt" });
    await w.settle();
    const rows = everyRow(w);
    const all = await find(w, [document], ["money", "dates", "requirements", "term"], { term: "the clerk" });
    const by = (kind: string) =>
      all.matches.filter((one) => one.kind === kind).map((one) => [one.words, one.place.ref]);
    assert.deepEqual(
      by("money").map(([words]) => words),
      ["$1,200.50", "About fifty dollars"].map((one) => (one.startsWith("About") ? "About fifty dollars" : one)),
    );
    assert.deepEqual(
      by("dates").map(([words]) => words),
      ["March 3, 2026", "30 days", "May 4"],
    );
    assert.deepEqual(
      by("requirements").map(([words]) => words),
      ["Each owner shall file a form."],
    );
    assert.deepEqual(
      by("term").map(([words]) => words),
      ["The clerk"],
    );
    assert.deepEqual(all.matches.filter(({ kind }) => kind === "dates").map(read), [
      "date 2026-03-03",
      "30 days",
      "date null",
    ]);
    assert.deepEqual(cameOut(all), { money: "found", dates: "found", requirements: "found", term: "found" });
    assert.deepEqual([all.inScope, all.lookedIn, all.next, all.readIn, all.notRead], [1, 1, null, "en", []]);
    assert.deepEqual(
      all.documents.map((one) => one.document),
      [document],
    );
    const again = await find(w, [document], ["money", "dates", "requirements", "term"], { term: "the clerk" });
    assert.deepEqual({ ...again, at: null }, { ...all, at: null }, "the same each time");
    assert.equal(everyRow(w), rows);
    const keys = all.matches.map(({ key }) => key);
    assert.equal(new Set(keys).size, keys.length);
    // A page at a time, the same matches in the same order.
    const paged: string[] = [];
    let after: string | null = null;
    do {
      const page: FoundInThis = await find(w, [document], ["money", "dates", "requirements", "term"], {
        term: "the clerk",
        after,
        limit: 2,
      });
      paged.push(...page.matches.map(({ key }) => key));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(paged, keys);
  },

  // canon:r36beb — "Find in this", and browse
  "two alike in one place have keys of their own": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("It paid $5 and then $5, and $6 more.\n");
    const { matches } = await find(w, [document], ["money"]);
    assert.equal(matches.length, 3);
    assert.equal(new Set(matches.map(({ key }) => key)).size, 3);
  },

  // canon:r36beb — "Find in this", and browse
  "a person or an office is found by a name the registry holds, by a reference or by the words, and nobody else is":
    async (state, env) => {
      const w = await world(state, env);
      const make = async (kind: string, label: string, aliases: readonly string[] = []) =>
        String((await w.done("ann", createEntity, { kind, label, aliases } as never)).entity);
      const pat = await make("person", "Pat Lee", ["Lee, Pat"]);
      const clerk = await make("office", "City Clerk");
      const twin = await make("person", "Pat Lee");
      await make("body", "Pat Lee Fund");
      const document = await w.read("Pat Lee wrote to the City Clerk.\n\nPat left. The city clerk stayed.\n");
      const references = [
        { passage: { document, extent: para(0) }, text: "City Clerk", key: null, name: "City Clerk" },
      ];
      await w.done("ann", resolve, { document, references } as never);
      const found = await find(w, [document], ["people"]);
      const told = found.matches.map((one) => [
        one.read.as === "people" && one.read.entity,
        read(one),
        (one.place as { para?: number }).para,
      ]);
      const refs = [...new Set(told.map(([, , at]) => at))].sort();
      assert.deepEqual(
        told.filter(([, , ref]) => ref === refs[0]).sort(),
        [
          [clerk, "City Clerk by reference", refs[0]],
          [pat, "Pat Lee by words", refs[0]],
          [twin, "Pat Lee by words", refs[0]],
        ].sort(),
      );
      assert.deepEqual(
        told.filter(([, , ref]) => ref === refs[1]).map(([, how]) => how),
        ["City Clerk by words"],
      );
      const other = await w.read("Nobody at all.\n");
      assert.deepEqual(cameOut(await find(w, [other], ["people"])), { people: "nothing" });

      // The same words name every kind of entity to the package that tells what a document bears on, and are read again
      // only once the text or the registry's names changed.
      // canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
      const named = async (was: string | null = null) =>
        subjectsIn(w.finding, await w.as("ann"), [
          { document: document as never, was },
          { document: other as never, was: null },
        ]);
      const [first, none] = await named();
      assert.deepEqual(first?.named?.map(({ entity }) => entity).sort(), [clerk, pat, twin].sort());
      assert.deepEqual(none?.named, []);
      assert.equal((await named(first?.stands))[0]?.named, null);
      const letter = await make("body", "Clerk Stayed");
      assert.ok((await named(first?.stands))[0]?.named?.some(({ entity }) => entity === letter));
    },

  // canon:r36beb — "Find in this", and browse
  // canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
  "a sheet's column of amounts or dates is one match by its header, and its other cells are matched by themselves":
    async (state, env) => {
      const w = await world(state, env);
      const csv = [
        "Vendor,Paid ($),On,Note",
        "Acme,100,2026-01-05,owes $7",
        "Bolt,250.50,2026-02-06,",
        'Crane,"1,000",2026-03-07,call Bolt',
      ].join("\n");
      const document = await w.read(`${csv}\n`, { name: "paid.csv", mediaType: "text/csv" });
      const found = await find(w, [document], ["money", "dates", "term"], { term: "bolt" });
      const told = found.matches.map((one) => [one.kind, read(one), one.words, (one.place as { ref: string }).ref]);
      const sheet = String(told[0]?.[3]).split("!")[0];
      assert.deepEqual(told, [
        ["money", "money column 2 of 3 under Paid ($)", "Paid ($)", `${sheet}!B1:B4`],
        ["dates", "dates column 3 of 3 under On", "On", `${sheet}!C1:C4`],
        ["money", told[2]?.[1], "$7", `${sheet}!D2`],
        ["term", "term", "Bolt", `${sheet}!A3`],
        ["term", "term", "Bolt", `${sheet}!D4`],
      ]);
      assert.equal(found.matches[0]?.row, null);
      // The row of a match, once the part it is in is opened; a formula's kept value is shown with it.
      const book = await w.read(workbook(), { name: "fees.xlsx" });
      const before = await find(w, [book], ["term"], { term: "sign" });
      assert.equal(before.matches[0]?.row, null, "its cells are not read before anybody opened the part");
      const part = { kind: "sheet-range", sheet: "Fees", range: "A1:B2", ref: "Fees!A1:B2" } as JsonValue;
      await w.done("ann", openPart, { document: book, part } as never);
      const after = await find(w, [book], ["term"], { term: "sign" });
      assert.deepEqual(
        after.matches[0]?.row?.map(({ column, text }) => [column, text]),
        [
          [1, "Sign"],
          [2, "40"],
        ],
      );
      // A table of a word-processing document alike, its place the table's.
      const table = await w.read(
        docx(
          ["Fees:"],
          [
            ["Item", "Cost"],
            ["Pier", "$5"],
            ["Quay", "$6"],
          ],
        ),
        { name: "t.docx" },
      );
      const inTable = await find(w, [table], ["money"]);
      assert.deepEqual(
        inTable.matches.map((one) => [read(one), one.place.kind]),
        [["money column 2 of 2 under Cost", "doc-table"]],
      );
    },

  // canon:r36beb — "Find in this", and browse
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  "the items of an agenda are found as its reader read them, and of any other document it is said why not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const agenda = await w.read(pdf([{ text: AGENDA }]), { name: "agenda.pdf" });
    const found = await find(w, [agenda], ["events"]);
    assert.ok(found.matches.length > 0, JSON.stringify(found));
    assert.ok(found.matches.every((one) => one.read.as === "event"));
    assert.deepEqual(cameOut(found), { events: "found" });
    const other = await w.read("A letter about nothing in particular.\n", { name: "letter.txt" });
    const none = await find(w, [other], ["events"]);
    assert.deepEqual([none.matches, cameOut(none)], [[], { events: "none_so_far" }]);
    assert.equal(none.notRead.length, 1);
    assert.ok(["kind_untold", "not_minutes", "no_reader"].includes(none.notRead[0]?.why ?? ""));
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "an item whose name was a telephone number is found at its place, and that one was left out is said and never which":
    async (state, env) => {
      const w = await world(state, env);
      const call = AGENDA.map((line) => line.replace(": The harbour lease", ": 510-555-1234"));
      const agenda = await w.read(pdf([{ text: call }]), { name: "agenda.pdf" });
      const found = await find(w, [agenda], ["events"]);
      const [one] = found.matches;
      if (one?.read.as !== "event") assert.fail("no item");
      const { facts, label, places } = one.read.item;
      assert.deepEqual([one.words, label ?? "", facts.leftOut], ["", "", ["phone"]]);
      assert.deepEqual([found.matches.length, one.place, one.place.kind], [1, places[0], "pdf-page"]);
      assert.doesNotMatch(JSON.stringify(found), /555-1234/);
    },

  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  "of an agenda whose first reading goes on, and of a register's file, it is said that its items aren't known yet":
    async (state, env) => {
      const ocr = fakeOcr();
      const w = await world(state, env, { ocr });
      ocr.state.down = true;
      const agenda = await w.read(pdf([{ text: AGENDA }, SCAN]), { name: "agenda.pdf" });
      value(registerRegisterFiles(w.start.text, (one) => one !== agenda));
      const rows = await w.read("name,sum\nThe harbour lease,5\n", { name: "rows.csv", mediaType: "text/csv" });
      for (const [document, why, terms] of [
        [agenda, "underway", 1],
        [rows, "none", 0],
      ] as const) {
        const found = await find(w, [document], ["events", "term"], { term: "harbour lease" });
        assert.deepEqual(found.notRead, [{ document, kinds: ["events", "term"], why }]);
        assert.deepEqual([found.matches.length, cameOut(found).events], [terms, "none_so_far"]);
      }
    },

  // canon:5bp3ng — Absence at one level is not evidence of absence at the next
  "nothing is said only where every document was read whole, and each that was not is named with why": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const read_ = await w.read("No figure here.\n", { name: "a.txt" });
    assert.deepEqual(cameOut(await find(w, [read_], ["money", "term"], { term: "x" })), {
      money: "nothing",
      term: "nothing",
    });
    const scan = await w.read(pdf([{ text: ["Words."] }, SCAN]), { name: "b.pdf" });
    const waiting = await w.bring("ann", "Not scanned: $5.\n", { name: "c.txt" });
    const secret = await w.bring("cy", "Secret: $9.\n", { name: "d.txt", limitedTo: [DUES] });
    const all = await find(w, [read_, scan, waiting, secret], ["money"], {}, "bo");
    assert.deepEqual([all.inScope, all.matches, cameOut(all)], [3, [], { money: "none_so_far" }]);
    assert.deepEqual(
      all.notRead.map(({ document, why }) => [document, why]).sort(),
      [
        [scan, "part"],
        [waiting, "held"],
      ].sort(),
    );
    await w.settle();
    const later = await find(w, [read_, waiting], ["money"]);
    assert.deepEqual([later.matches.length, cameOut(later)], [1, { money: "found" }]);
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a match says which records already cite it, as far as the caller sees them, and which lanes could not say": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("Paid $5.\n\nPaid $6.\n");
    const at = (n: number) => ({ document: document as never, extent: para(n) as JsonValue });
    w.tolls.records = [
      { record: "TOLL-1", cites: [at(0)] },
      { record: "TOLL-2", cites: [at(0)], seenBy: ["cy"] },
      { record: "TOLL-3", cites: [{ document: document as never, extent: { kind: "document", ref: "whole" } }] },
    ];
    const found = await find(w, [document], ["money"]);
    assert.deepEqual(
      found.matches.map(({ recorded, recordedMore }) => [
        recorded.map(({ record, lane, by }) => [record, lane, by]),
        recordedMore,
      ]),
      [
        [[["TOLL-1", "tolls", "bo"]], false],
        [[], false],
      ],
    );
    assert.ok(found.recordedUntold.some(({ owner }) => owner === "@civicsmith/substrate-silent"));
    assert.deepEqual(found.recordedUnread, []);
    w.tolls.refuses = "closed";
    assert.deepEqual((await find(w, [document], ["money"])).recordedUnread, ["tolls"]);
  },

  "at most fifty documents are looked in at once, the next page going on, and each refusal has its code": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("One $5.\n");
    const many = await w.manyNamed(60, (n) => `Paper ${n}`);
    await w.settle();
    w.slots.focus.set(TIPS, [...many, document]);
    const within = { in: "focus", project: TIPS } as const;
    const seen: string[] = [];
    let page = await find(w, [], ["money"], { within });
    assert.deepEqual([page.lookedIn, page.inScope, page.next === null], [50, 61, false]);
    seen.push(...page.matches.map(({ words }) => words));
    page = await find(w, [], ["money"], { within, after: page.next });
    seen.push(...page.matches.map(({ words }) => words));
    assert.deepEqual([page.lookedIn, page.next, seen], [61, null, ["$5"]]);
    assert.deepEqual(cameOut(page), { money: "found" });

    const refused = (ask: object, after: string | null = null, who: CallerName = "ann") =>
      w.refused(who, findInThis, {
        ask: { within: { in: "documents", documents: [document] }, kinds: ["money"], term: null, ...ask } as FindAsk,
        after,
        limit: 5,
      });
    assert.equal(await refused({ kinds: ["motions"] }), "kind_unknown");
    assert.equal(await refused({ kinds: [] }), "arguments_malformed");
    for (const term of [null, "", "  ", "?!", "x".repeat(201)])
      assert.equal(await refused({ kinds: ["term"], term }), "term_malformed", String(term));
    assert.equal(await refused({ term: "x" }), "term_malformed");
    assert.equal(await refused({}, "nowhere"), "position_malformed");
    assert.equal(await refused({ within: { in: "focus", project: DUES } }, null, "bo"), "project_unknown");
    assert.equal(await refused({ within: { in: "selection", selection: "SEL-1" } }), "selection_unknown");
    w.slots.focus.set(DUES, null);
    assert.equal(await refused({ within: { in: "focus", project: DUES } }), "focus_unreadable");
    assert.equal(
      await w.atDoor("ann", "find_in_this", {
        ask: { within: { in: "whole", from: null }, kinds: ["money"], term: null },
        after: null,
        limit: 5,
      }),
      "arguments_malformed",
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "with no words held of a language, amounts and dates are not said to be absent": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("It paid $5 to the clerk.\n");
    const none = combine([]);
    assert.ok(none.ok);
    Object.assign(w.start, { view: () => none.view });
    const found = await find(w, [document], ["money", "term"], { term: "clerk" });
    assert.deepEqual([found.readIn, cameOut(found)], [null, { money: "none_so_far", term: "found" }]);
    assert.deepEqual(found.notRead, [{ document, kinds: ["money"], why: "language_unheld" }]);
  },
});

const AGENDA = [
  "Order Paper",
  "Harbour Commission",
  "Tuesday, October 6, 2026",
  "Attendance Check",
  "Matter: The harbour lease",
  "Proposal: Agree the lease",
  "1",
  "M101/26",
];
