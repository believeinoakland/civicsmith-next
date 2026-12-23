// What a document says: what the reader of its kind finds in it, the names a search finds, its cells, and its parts
// interpreted only once a member's act asks for it.
import assert from "node:assert/strict";
import { looksUnder } from "@civicsmith/slice-looks";
import { createEntity, resolutionsFor } from "@civicsmith/substrate-entities";
import { asserted } from "@civicsmith/substrate-ties";
import { datedFactsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  besideText,
  cellsIn,
  contentOf,
  documentsNaming,
  interpretCited,
  interpretedParts,
  interpretPart,
  kindsTold,
  openPart,
  proposedParts,
  readAgain,
  readText,
  registerPurposeWords,
  registerWorkOrder,
  rereadCost,
  WHAT_IS_READ,
} from "../../contract.ts";
import { docx, pdf } from "./made.ts";
import { DUES, everyRow, FOR_TIPS, from, NOTHING, TIPS, value, world } from "./support.ts";

const page = { after: null, limit: 200 };
const DIRECTORY = [
  "City Clerk",
  "Staff Directory",
  ...["Ada Marsh", "Ben Ortiz", "Cora Lindqvist", "Dev Patel", "Eve Romano"].map(
    (name, n) => `${name}, Deputy Clerk, ${name.toLowerCase().replace(" ", ".")}@portellery.example, (555) 010-000${n}`,
  ),
].join("\n\n");
const CSV = "name,amount\nParks,1200\nRoads,3400\n";
const csv = { name: "budget.csv", mediaType: "text/csv" };

export const Cases = casesObject({
  // canon:wwq7da — Reading
  // canon:9h9mg8 — From readings to entities
  "the reader of a document's kind finds what it names, and a search finds the document by all the words of one":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(DIRECTORY);
      const content = await w.done("ann", contentOf, { document, ...page });
      const [kind] = kindsTold(w.acquiring, await w.as("ann"), [document]);
      assert.deepEqual(
        [content.type, content.why, content.ofPart, content.factsMachineRead],
        ["staff_directory", null, false, false],
      );
      assert.deepEqual(kind !== null && typeof kind === "object" && [kind.kind.watching, kind.entries], [
        "membership",
        "read",
      ]);
      const ada = content.items.find(({ label }) => label?.includes("Marsh"));
      assert.deepEqual([ada?.places.length, ada?.machineRead], [1, false]);
      const found = await w.done("ann", documentsNaming, { names: { label: "MARSH" }, ...page });
      assert.deepEqual(
        found.items.map((one) => [one.document, one.named.label, one.complete, one.resolved, one.stated]),
        [[document, ada?.label, "whole", false, null]],
      );
      assert.equal(
        (await w.done("ann", documentsNaming, { names: { key: String(ada?.key) }, ...page })).items.length,
        1,
      );
      // Once somebody opens the part, the name is looked up, and the log says so of it and of nobody.
      await w.done("ann", createEntity, { kind: "person", label: String(ada?.label), aliases: [] });
      await w.done("bo", openPart, { document, part: ada?.places[0] as never });
      await w.settle();
      const [part] = (await w.done("ann", interpretedParts, { document, ...page })).items;
      assert.deepEqual(part?.kinds, [{ kind: "names", state: { stands: "done", found: 1, resolved: 1 } }]);
      const [after] = (await w.done("ann", documentsNaming, { names: { label: "marsh" }, ...page })).items;
      assert.equal(after?.resolved, true);
      const looks = value(
        looksUnder(w.looks, await w.as("ann"), { kind: "derivation", from: [document] }, null, 50),
      ).items;
      const named = looks.filter(({ level }) => level === "meaning");
      assert.deepEqual(
        named.map((one) => [one.state, one.detail?.code, one.subject.kind === "reference" && one.subject.reference]),
        [["present", "name_looked_up", ada?.label]],
      );
      // Read again, the part is interpreted once more, and what the reading still gives is not marked.
      const documents = [{ document, what: { again: "whole" } as const }];
      const { seen } = await w.done("ann", rereadCost, { documents });
      await w.done("ann", readAgain, { documents, seen, reason: "to be sure" });
      await w.settle();
      assert.deepEqual((await w.done("ann", interpretedParts, { document, ...page })).items[0]?.kinds, part?.kinds);
      const held = await w.done("ann", resolutionsFor, { document });
      assert.deepEqual([held.length, held.some((one) => one.stale !== undefined)], [1, false]);
    },

  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  "a document of no kind known says no reader ran, and a list read whole says its entries were": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("Some plain words of no kind.\n");
    const content = await w.done("ann", contentOf, { document, ...page });
    assert.deepEqual([content.type, content.why, content.items], [null, "no_reader", []]);
    const [told] = kindsTold(w.acquiring, await w.as("ann"), [document]);
    assert.deepEqual(told !== null && typeof told === "object" && [told.kind.type, told.kind.watching, told.entries], [
      null,
      "substance",
      null,
    ]);
  },

  // canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
  // canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
  // canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
  "cells are answered for a part once somebody opens it, and nothing says who did": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(CSV, csv);
    assert.deepEqual(WHAT_IS_READ.whenAsked, ["cells", "names", "dates", "agenda_files"]);
    assert.deepEqual((await w.done("ann", interpretedParts, { document, ...page })).items, []);
    const [unit] = (await w.done("ann", readText, { document, from: null, limit: 9 })).items;
    const part = unit?.place as never;
    assert.equal(await w.refused("bo", cellsIn, { document, part, fromRow: null }), "part_not_interpreted");
    const opened = await w.done("bo", openPart, { document, part });
    assert.deepEqual(opened.kinds, [
      { kind: "cells", state: { stands: "waiting" } },
      { kind: "names", state: { stands: "waiting" } },
    ]);
    await w.settle();
    const [shown] = (await w.done("ann", interpretedParts, { document, ...page })).items;
    assert.deepEqual(
      [shown?.kinds, shown?.for],
      [
        [
          { kind: "cells", state: { stands: "done", found: 6, resolved: null } },
          { kind: "names", state: { stands: "done", found: 0, resolved: 0 } },
        ],
        [],
      ],
    );
    assert.ok(!everyRow(w).includes('"bo"'), "who opened it is kept nowhere");
    const cells = await w.done("ann", cellsIn, { document, part, fromRow: null });
    assert.deepEqual(
      cells.cells.map(({ row, column, text }) => [row, column, text]),
      [
        [1, 1, "name"],
        [1, 2, "amount"],
        [2, 1, "Parks"],
        [2, 2, "1200"],
        [3, 1, "Roads"],
        [3, 2, "3400"],
      ],
    );
    assert.deepEqual((await w.done("ann", cellsIn, { document, part, fromRow: 3 })).cells.length, 2);
    assert.equal(
      await w.refused("ann", cellsIn, { document, part: { kind: "document", ref: "it" } as never, fromRow: null }),
      "not_cells",
    );
    assert.equal(
      await w.refused("ann", cellsIn, { document, part: { kind: "nothing" } as never, fromRow: null }),
      "place_malformed",
    );
  },

  // canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
  "a word-processing table's cells are read from its paragraphs": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(
      docx(
        ["A list of fees."],
        [
          ["Permit", "Fee"],
          ["Sign", "40"],
        ],
      ),
    );
    const [table] = (await w.done("ann", besideText, { document, what: "table", ...page })).items;
    const part = (table?.of === "table" ? table.place : null) as never;
    await w.done("ann", interpretPart, { document, part, for: FOR_TIPS });
    await w.settle();
    const { cells } = await w.done("ann", cellsIn, { document, part, fromRow: null });
    assert.deepEqual(
      cells.map(({ row, column, text }) => [row, column, text]),
      [
        [1, 1, "Permit"],
        [1, 2, "Fee"],
        [2, 1, "Sign"],
        [2, 2, "40"],
      ],
    );
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a part asked for is told with its reason only to who sees all it was for": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("First words.\n\nSecond words.\n");
    const part = { kind: "doc-para", ref: "¶2", para: 1 };
    const asked = await w.done("ann", interpretPart, { document, part, for: { question: null, project: DUES } });
    const [reason] = asked.for;
    assert.deepEqual(reason?.how === "asked" && [reason.by, reason.for, reason.from], [
      "ann",
      { question: null, project: DUES },
      null,
    ]);
    await w.settle();
    const [seen] = (await w.done("cy", interpretedParts, { document, ...page })).items;
    const [unseen] = (await w.done("bo", interpretedParts, { document, ...page })).items;
    assert.equal(seen?.for.length, 1);
    assert.deepEqual([unseen?.for, unseen?.kinds], [[], seen?.kinds]);
    assert.equal(
      await w.refused("bo", interpretPart, { document, part, for: { question: null, project: DUES } }),
      "purpose_unknown",
    );
    assert.equal(await w.refused("ann", interpretPart, { document, part, for: NOTHING }), "purpose_unknown");
    assert.equal(
      await w.refused("ann", interpretPart, { document, part: { ...part, para: 9 }, for: FOR_TIPS }),
      "place_outside",
    );
    assert.equal(await w.refused("run", openPart, { document, part }), "assistant_fenced");
  },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  "a part a finding cites is interpreted once it is handed over, its dates among it, and once however often": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("First words.\n");
    const ann = await w.as("ann");
    const part = { kind: "doc-para", ref: "¶1", para: 0 } as const;
    const finding = await w.finding(document);
    const hidden = await w.finding(document, [DUES]);
    for (const one of [finding, finding, hidden])
      value(await interpretCited(w.acquiring, ann, { document, part, finding: one }));
    const [waits] = (await w.done("ann", interpretedParts, { document, ...page })).items;
    assert.ok(waits?.kinds.every(({ state: stands }) => stands.stands === "waiting"));
    await w.settle();
    const [shown] = (await w.done("ann", interpretedParts, { document, ...page })).items;
    assert.deepEqual(
      shown?.kinds.map(({ kind, state: stands }) => [kind, stands.stands]),
      [
        ["names", "done"],
        ["dates", "done"],
      ],
    );
    assert.deepEqual(shown?.for, [
      { how: "cited", finding },
      { how: "cited", finding: hidden },
    ]);
    assert.deepEqual((await w.done("bo", interpretedParts, { document, ...page })).items[0]?.for, [
      { how: "cited", finding },
    ]);
    const away = await w.as("away");
    await assert.rejects(interpretCited(w.acquiring, away, { document, part, finding }));
    const outside = await interpretCited(w.acquiring, ann, { document, part: { ...part, para: 7 }, finding });
    assert.equal(!outside.ok && outside.code, "place_outside");
  },

  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  "an agenda's files are placed under the item printed above them, and its day is drawn once it is asked for": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const at = "https://minutes.port-ellery.example";
    const lease = await w.read("The lease.\n", from(`${at}/entry/12`));
    const paper = await w.read(pdf([{ text: ["The lease as signed"] }]), from(`${at}/papers/lease.pdf`));
    const early = await w.read(pdf([{ text: ["A notice"] }]), from(`${at}/papers/notice.pdf`));
    const document = await w.read(
      pdf([
        {
          text: [
            "Order Paper",
            "Harbour Commission",
            "Tuesday, October 6, 2026",
            "Attendance Check",
            "Matter: The harbour lease",
            "Proposal: Agree the lease",
          ],
          links: [
            { rect: [40, 755, 200, 770], to: `${at}/papers/notice.pdf` },
            { rect: [40, 650, 200, 670], to: `${at}/entry/12` },
            { rect: [40, 600, 200, 620], to: `${at}/papers/lease.pdf` },
          ],
        },
      ]),
    );
    assert.equal((await w.done("ann", contentOf, { document, ...page })).type, "meeting_agenda");
    assert.deepEqual((await w.done("ann", besideText, { document, what: "link", ...page })).items.length, 3);
    const part = { kind: "pdf-page", ref: "page 1", page: 0 };
    await w.done("bo", openPart, { document, part });
    await w.settle();
    assert.deepEqual(await w.done("ann", datedFactsFor, { document }), [], "an opening draws no date");
    await w.done("ann", interpretPart, { document, part, for: { question: null, project: DUES } });
    await w.settle();
    const [shown] = (await w.done("ann", interpretedParts, { document, ...page })).items;
    assert.deepEqual(
      shown?.kinds.map(({ kind, state: stands }) => [kind, stands.stands === "done" && stands.found]),
      [
        ["names", 0],
        ["dates", 1],
        ["agenda_files", 1],
      ],
    );
    const [day] = await w.done("ann", datedFactsFor, { document });
    assert.deepEqual([day?.kind, day?.value.value, day?.drawnFor.length], ["meeting", "2026-10-06", 1]);
    assert.deepEqual((await w.done("bo", datedFactsFor, { document }))[0]?.drawnFor, []);
    const { containment } = await w.done("ann", asserted, { document: paper, limit: 9 });
    assert.equal(containment.length, 1);
    assert.ok(JSON.stringify(containment).includes(lease));
    assert.equal(
      (await w.done("ann", asserted, { document: early, limit: 9 })).containment.length,
      0,
      "it stands above every item",
    );
  },

  // canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
  "parts are proposed by a project's own words, those that hold the most first, and none is kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The harbor lease was signed.\n\nNothing here.\n\nThe lease alone.\n");
    const ask = { document, for: FOR_TIPS, ...page };
    assert.equal(await w.refused("ann", proposedParts, ask), "words_unreadable");
    value(
      registerPurposeWords(w.acquiring, (_ctx, { project }) =>
        project === TIPS ? ["Who holds the harbor lease?"] : null,
      ),
    );
    assert.equal(registerPurposeWords(w.acquiring, () => null).ok, false);
    const { items } = await w.done("ann", proposedParts, ask);
    assert.deepEqual(
      items.map(({ part, words }) => [part.kind === "doc-para" && part.para, words]),
      [
        [0, ["harbor", "lease"]],
        [2, ["lease"]],
      ],
    );
    assert.deepEqual((await w.done("ann", interpretedParts, { document, ...page })).items, []);
    assert.equal(
      await w.refused("bo", proposedParts, { ...ask, for: { question: null, project: DUES } }),
      "purpose_unknown",
    );
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "what serves an open gap is read before an aspiration, and that before what waited longest": async (state, env) => {
    const w = await world(state, env, { unfollowed: true });
    const [a, b, c] = [await w.bring("ann", "one\n"), await w.bring("ann", "two\n"), await w.bring("ann", "three\n")];
    value(
      registerWorkOrder(w.acquiring, (document) =>
        document === c ? "objective_gap" : document === b ? "aspiration" : null,
      ),
    );
    w.follow();
    await w.settle();
    assert.deepEqual(
      w.heard.map(({ document }) => document),
      [c, b, a],
    );
  },

  // canon:m3nb22 — A count is a disclosure
  "a search by name answers no document the caller may not see": async (state, env) => {
    const w = await world(state, env);
    await w.read(DIRECTORY, { limitedTo: [DUES] }, "cy");
    const ask = { names: { label: "marsh ada" }, ...page };
    assert.equal((await w.done("cy", documentsNaming, ask)).items.length, 1);
    assert.deepEqual(await w.done("bo", documentsNaming, ask), { items: [], next: null });
    assert.deepEqual((await w.done("cy", documentsNaming, { ...ask, names: { label: "ada ortiz" } })).items, []);
  },
});
