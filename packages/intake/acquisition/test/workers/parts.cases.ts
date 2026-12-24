import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { writeSpreadsheet } from "@civicsmith/found-formats";
import { checkExtentBounds, type Extent } from "@civicsmith/found-passages";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { registerPassageReader } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type Reference, resolutionsFor } from "@civicsmith/substrate-entities";
import { datedFactsFor } from "@civicsmith/substrate-time";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { MINE, SCHEDULER, value, type Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  cellsIn,
  interpretCited,
  interpretedParts,
  interpretPart,
  openPart,
  proposedParts,
  registerPurposeWords,
} from "../../contract.ts";
import { landNames, putContent, putFactsFound } from "../../src/names.ts";
import { isResolved, partsAfterReading } from "../../src/parts/index.ts";
import { factsHeld } from "../../src/places.ts";
import { textHeld } from "../../src/standing.ts";
import { State } from "../../src/state.ts";
import { GIVEN } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { world as begin, came, landed, type Own, paragraph } from "./world.ts";

/** The world with a judge of passages, which `slice/content` is above this package: a place stands where the text held of
 *  its document has it. */
function world(state: DurableObjectState, env: CasesEnv): Own {
  const w = begin(state, env);
  const reader = ({ document, extent }: { readonly document: string; readonly extent: Extent }) => {
    const text = textHeld(State.of(w.acquiring), document);
    if (!text.ok) return { citable: false, why: "not_citable_yet" } as const;
    return checkExtentBounds(extent, factsHeld(State.of(w.acquiring), text.value));
  };
  value(registerPassageReader(w.recordKernel, reader as never));
  return w;
}

const NOTHING = { question: null, project: null } as const;
const WHOLE = { kind: "document", ref: "the document" } as const;
const para = (at: number): Extent & JsonValue => ({ kind: "doc-para", ref: `¶${at + 1}`, para: at });
const named = (kind: string, key: string | null, label: string | null, at: number, facts = {}): C.Named =>
  ({ kind, key, label, facts, places: [para(at)], machineRead: false }) as never;

/** Lands a text by hand with what the reader of its kind would have found in it. */
function read(
  w: Own,
  document: Id<string>,
  lines: readonly string[],
  found: {
    readonly type?: string;
    readonly names?: readonly C.Named[];
    readonly facts?: Record<string, JsonValue>;
  } = {},
  format = "text",
): void {
  const state = State.of(w.acquiring);
  const onPage = (line: string, page: number) =>
    paragraph(page, line, { place: { kind: "pdf-page", ref: `p. ${page + 1}`, page } });
  if (format === "pdf")
    landed(w, document, lines.map(onPage), {
      facts: { container: "pdf", pages: lines.length, paragraphs: null },
    });
  else
    landed(
      w,
      document,
      lines.map((line, i) => paragraph(i, line)),
    );
  const text = value(textHeld(state, document));
  const type = found.type ?? "meeting_minutes";
  value(
    state.transact(null, (tx) => {
      const profile = { format: { format, unread: null }, kind: { type, also: [], watching: "membership", why: null } };
      putContent(tx, text, {
        profile: profile as never,
        content: { type, why: null, ofPart: false, factsMachineRead: false },
        run: 1,
        madeBy: null,
      });
      landNames(state, tx, { ...text, run: 1 }, 0, found.names ?? []);
      putFactsFound(state, tx, text, 1, found.facts ?? {});
      partsAfterReading(state, tx, document, null);
      return accept(true);
    }),
  );
}
const partsIn = async (w: Own, document: string, who: Who = "ann") =>
  (await w.done(who, interpretedParts, { document, after: null, limit: 10 })).items;
const standsOf = (part: C.InterpretedPart | undefined, kind: C.InterpretKind) =>
  part?.kinds.find((one) => one.kind === kind)?.state;
const givenOf = (w: Own, document: string, kind: string) =>
  State.of(w.acquiring)
    .rows(sql`SELECT value, state FROM ${GIVEN} WHERE document = ${document} AND kind = ${kind} ORDER BY digest`)
    .map((row) => ({ value: JSON.parse(String(row.value)), state: String(row.state) }));

// ---- a word-processing document made by hand ----

/** A ZIP of parts that are stored as they are. */
function zipOf(parts: Readonly<Record<string, string>>): Uint8Array {
  const files = Object.entries(parts).map(([name, text]) => ({ name: Buffer.from(name), data: Buffer.from(text) }));
  const local: Buffer[] = [];
  const directory: Buffer[] = [];
  let at = 0;
  for (const { name, data } of files) {
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0);
    head.writeUInt32LE(crc32(data), 10);
    head.writeUInt32LE(data.length, 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt16LE(name.length, 22);
    const before = at;
    local.push(Buffer.from("PK\x03\x04", "latin1"), head, name, data);
    at += 30 + name.length + data.length;
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(before, 10);
    directory.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), head, tail, name);
  }
  const listed = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", "latin1");
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(listed.length, 12);
  end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...local, listed, end]));
}
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
/** A document of paragraphs, each a text or a link. */
function docxOf(paragraphs: readonly (string | { readonly text: string; readonly to: string })[]): Uint8Array {
  const said = (text: string) => `<w:r><w:t>${text}</w:t></w:r>`;
  const body = paragraphs.map((one, i) =>
    typeof one === "string"
      ? `<w:p>${said(one)}</w:p>`
      : `<w:p><w:hyperlink r:id="r${i}">${said(one.text)}</w:hyperlink></w:p>`,
  );
  const links = paragraphs.map((one, i) =>
    typeof one === "string"
      ? ""
      : `<Relationship Id="r${i}" Type="${OFFICE}/hyperlink" Target="${one.to}" TargetMode="External"/>`,
  );
  const relationships = "http://schemas.openxmlformats.org/package/2006/relationships";
  const main = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";
  return zipOf({
    "[Content_Types].xml": `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${main}"/></Types>`,
    "_rels/.rels": `<?xml version="1.0"?><Relationships xmlns="${relationships}"><Relationship Id="r1" Type="${OFFICE}/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": `<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${OFFICE}"><w:body>${body.join("")}</w:body></w:document>`,
    "word/_rels/document.xml.rels": `<?xml version="1.0"?><Relationships xmlns="${relationships}">${links.join("")}</Relationships>`,
  });
}

/** A PDF of one page, a line below another; a line with an address is a link. */
function pdfOf(lines: readonly { readonly text: string; readonly to?: string }[]): Uint8Array {
  const top = (i: number) => 700 - 30 * i;
  const shown = lines.map(({ text }, i) => `BT /F 12 Tf 72 ${top(i)} Td (${text}) Tj ET`).join("\n");
  const links = lines.flatMap(({ to }, i) =>
    to === undefined
      ? []
      : [`<</Type/Annot/Subtype/Link/Rect[70 ${top(i) - 5} 400 ${top(i) + 14}]/A<</S/URI/URI(${to})>>>>`],
  );
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F 4 0 R>>>>/Contents 5 0 R/Annots[${links.join("")}]>>`,
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>",
    `<</Length ${shown.length}>>stream\n${shown}\nendstream`,
  ];
  let file = "%PDF-1.7\n";
  const offsets = objects.map((object, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj${object}endobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  const listed = `xref\n0 6\n0000000000 65535 f \n${offsets.join("")}trailer<</Size 6/Root 1 0 R>>`;
  return new Uint8Array(Buffer.from(`${file}${listed}\nstartxref\n${file.length}\n%%EOF`, "latin1"));
}

export const Cases = casesObject({
  "a part opened has its names resolved, and nothing tells that it was opened or by whom": async (state, env) => {
    const w = world(state, env);
    await entity(w, "body", "Port Commission");
    const document = await came(w, "The Port Commission met.\n\nHarbor Trust spoke.\n", "text/plain");
    const names = [named("body", null, "Port Commission", 0), named("body", null, "Harbor Trust", 1)];
    read(w, document, ["The Port Commission met.", "Harbor Trust spoke."], { names });
    const opened = await w.done("dee", openPart, { document, part: WHOLE });
    assert.deepEqual(opened.kinds, [{ kind: "names", state: { stands: "waiting" } }]);
    await w.settle();
    const [part] = await partsIn(w, document);
    assert.deepEqual(part?.kinds, [{ kind: "names", state: { stands: "done", found: 2, resolved: 1 } }]);
    assert.deepEqual(part?.for, []);
    const resolved = await w.done("ann", resolutionsFor, { document });
    assert.equal(resolved.length, 2);
    assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, "dee"), []);
    const reference = resolved.find((one) => "entity" in one)?.reference as Reference;
    assert.equal(isResolved(State.of(w.acquiring), document, [reference]), true);
  },

  "what a part was asked for is told whole to who sees it, and to nobody else": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "Meeting of December 2, 2025.\n", "text/plain");
    read(w, document, ["Meeting of December 2, 2025."], { facts: { date: "2025-12-02" } });
    const purpose = { question: null, project: MINE };
    assert.equal(await w.refused("bo", interpretPart, { document, part: para(0), for: purpose }), "purpose_unknown");
    await w.done("ann", interpretPart, { document, part: para(0), for: purpose });
    await w.settle();
    const [own] = await partsIn(w, document);
    assert.equal(own?.for.length, 1);
    assert.deepEqual(standsOf(own, "dates"), { stands: "done", found: 1, resolved: null });
    const [other] = await partsIn(w, document, "bo");
    assert.deepEqual(other?.for, []);
    const drawnFor = async (who: Who) => (await w.done(who, datedFactsFor, { document })).map((one) => one.drawnFor);
    assert.equal((await drawnFor("ann"))[0]?.length, 1);
    assert.deepEqual(await drawnFor("bo"), [[]]);
    // One reason more draws the dates for it too, and shows nobody else that it came.
    await w.done("ann", interpretPart, { document, part: para(0), for: { question: null, project: null } });
    assert.deepEqual(standsOf((await partsIn(w, document, "bo"))[0], "dates"), {
      stands: "done",
      found: 1,
      resolved: null,
    });
    await w.settle();
    assert.equal((await drawnFor("ann"))[0]?.length, 2);
  },

  "a document read again has its parts interpreted anew, and what is gone is marked where it is held": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await came(w, "Harbor Trust met on December 2, 2025.\n", "text/plain");
    const first = { names: [named("body", null, "Harbor Trust", 0)], facts: { date: "2025-12-02" } };
    read(w, document, ["Harbor Trust met on December 2, 2025."], first);
    await w.done("ann", interpretPart, { document, part: WHOLE, for: NOTHING });
    await w.settle();
    const second = { names: [named("body", null, "Harbour Trust", 0)], facts: { date: "2025-12-03" } };
    read(w, document, ["Harbour Trust met on December 3, 2025."], second);
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "names"), { stands: "waiting" });
    await w.settle();
    const names = await w.done("ann", resolutionsFor, { document });
    const marks = (all: readonly object[]) => all.map((one) => (one as { stale?: unknown }).stale !== undefined);
    assert.deepEqual(names.map((one, i) => [one.reference.name, marks(names)[i]]).sort(), [
      ["Harbor Trust", true],
      ["Harbour Trust", false],
    ]);
    const dates = await w.done("ann", datedFactsFor, { document });
    assert.deepEqual(dates.map((one, i) => [one.value.value, marks(dates)[i]]).sort(), [
      ["2025-12-02", true],
      ["2025-12-03", false],
    ]);
    // What the first reading gave is given again: its mark goes.
    read(w, document, ["Harbor Trust met on December 2, 2025."], first);
    await w.settle();
    const again = await w.done("ann", resolutionsFor, { document });
    assert.equal(again.filter((one) => (one as { stale?: unknown }).stale !== undefined).length, 1);
  },

  "a part cited waits for its document, and a finding that doesn't cite it draws no date": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "\u0000\u0001", "application/octet-stream");
    const ctx = await w.as(SCHEDULER);
    const finding = MINE as Id<string>;
    const cited = { document, part: para(0), finding };
    await assert.rejects(async () => interpretCited(w.acquiring, await w.as({ away: "ann" }), cited));
    value(await interpretCited(w.acquiring, ctx, cited));
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "names"), { stands: "waiting" });
    read(w, document, ["Meeting of December 2, 2025."], { facts: { date: "2025-12-02" } });
    await w.settle();
    const [part] = await partsIn(w, document);
    assert.deepEqual(standsOf(part, "names"), { stands: "done", found: 0, resolved: 0 });
    assert.deepEqual(standsOf(part, "dates"), { stands: "not_done", why: "document_not_requested" });
    const outside = await interpretCited(w.acquiring, ctx, { ...cited, part: para(9) });
    assert.equal(outside.ok ? null : outside.code, "place_outside");
  },

  "an agenda's files are tied to the items they stand under, one that comes later too": async (state, env) => {
    const w = world(state, env);
    const address = (name: string) => `https://port.example/${name}.pdf`;
    const link = (name: string) => ({ text: "View Report", to: address(name) });
    const lines = [
      ...["Meeting Agenda", "Subject: Lease", "26-0001", link("lease")],
      ...["Subject: Paving", "26-0002", link("paving"), link("never-captured")],
    ];
    const agenda = await came(w, docxOf(lines), DOCX);
    const names = [
      named("legislation", "26-0001", "Lease", 2, { subject: "Lease" }),
      named("legislation", "26-0002", "Paving", 5, { subject: "Paving" }),
    ];
    const texts = lines.map((line) => (typeof line === "string" ? line : line.text));
    read(w, agenda, texts, { type: "meeting_agenda", names }, "docx");
    const from = (name: string) => ({
      arrival: { came: "given" as const, from: "a clerk", where: { address: address(name) } },
    });
    const lease = await came(w, "The lease.\n", "text/plain", from("lease"));
    await w.done("ann", openPart, { document: agenda, part: WHOLE });
    await w.settle();
    const files = { stands: "done", found: 3, resolved: null };
    assert.deepEqual(standsOf((await partsIn(w, agenda, "bo"))[0], "agenda_files"), files);
    const tied = () =>
      givenOf(w, agenda, "agenda_files")
        .map(({ value: one }) => [one.file, one.basis.extent.para])
        .sort();
    assert.deepEqual(tied(), [[lease, 2]]);
    const paving = await came(w, "The paving.\n", "text/plain", from("paving"));
    assert.deepEqual(
      tied(),
      [
        [lease, 2],
        [paving, 5],
      ].sort(),
    );
    // How many are held is told to nobody.
    assert.deepEqual(standsOf((await partsIn(w, agenda, "bo"))[0], "agenda_files"), files);
  },

  "on a page of several items a link is given to the one whose words it stands among, or to none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const address = (name: string) => `https://port.example/${name}.pdf`;
    const lines = [
      ...[{ text: "Subject: Lease" }, { text: "26-0001" }, { text: "Lease Report", to: address("lease") }],
      ...[{ text: "Subject: Paving" }, { text: "26-0002" }, { text: "View Report", to: address("paving") }],
      ...[{ text: "Subject: Dredging" }, { text: "26-0003" }, { text: "View Report", to: address("dredging") }],
    ];
    const agenda = await came(w, pdfOf(lines), "application/pdf");
    const page = { places: [{ kind: "pdf-page", ref: "p. 1", page: 0 }] };
    const names = ["Lease", "Paving", "Dredging"].map(
      (subject, i) => ({ ...named("legislation", `26-000${i + 1}`, subject, 0, { subject }), ...page }) as C.Named,
    );
    const files = new Map<string, string>();
    for (const name of ["lease", "paving", "dredging"]) {
      const arrival = { came: "given", from: "a clerk", where: { address: address(name) } } as const;
      files.set(await came(w, `The ${name}.\n`, "text/plain", { arrival }), name);
    }
    read(w, agenda, [lines.map(({ text }) => text).join("\n")], { type: "meeting_agenda", names }, "pdf");
    await w.done("ann", openPart, { document: agenda, part: WHOLE });
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, agenda))[0], "agenda_files"), {
      stands: "done",
      found: 3,
      resolved: null,
    });
    assert.deepEqual(
      givenOf(w, agenda, "agenda_files").map(({ value: one }) => files.get(one.file)),
      ["lease"],
    );
  },

  "of an agenda that is a web page the files are not done, and never none": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "<html><body><p>Meeting Agenda</p></body></html>", "text/html");
    read(w, document, ["Meeting Agenda"], { type: "meeting_agenda" }, "html");
    await w.done("ann", openPart, { document, part: WHOLE });
    await w.settle();
    const why = { stands: "not_done", why: "links-unread" };
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "agenda_files"), why);
  },

  "a sheet's cells are read from the file, with their formulas, where the part was opened": async (state, env) => {
    const w = world(state, env);
    const rows = [
      [{ text: "Item" }, { text: "Cost" }],
      [{ formula: "1+1", cached: { number: "2" } }, null],
      [null, { number: "7" }],
    ];
    const written = writeSpreadsheet([{ name: "Costs", rows }], null);
    const bytes = written.ok ? written.bytes : assert.fail(written.code);
    const sheets = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const document = await came(w, bytes, sheets);
    const range = (a1: string): Extent & JsonValue => ({ kind: "sheet-range", ref: a1, sheet: "Costs", range: a1 });
    const state_ = State.of(w.acquiring);
    if (!textHeld(state_, document).ok) read(w, document, ["Item\tCost"], {}, "xlsx");
    const asked = { document, part: range("A1:B3"), fromRow: null };
    assert.equal(await w.refused("ann", cellsIn, asked), "part_not_interpreted");
    await w.done("ann", openPart, { document, part: range("A1:B3") });
    const { cells, nextRow } = await w.done("bo", cellsIn, asked);
    assert.deepEqual(
      cells.map(({ row, column, text, formula }) => [row, column, text, formula]),
      [
        [1, 1, "Item", null],
        [1, 2, "Cost", null],
        [2, 1, "2", "1+1"],
        [3, 2, "7", null],
      ],
    );
    assert.equal(nextRow, null);
    const within = await w.done("bo", cellsIn, { document, part: range("B1:B3"), fromRow: 2 });
    assert.deepEqual(
      within.cells.map(({ row, text }) => [row, text]),
      [[3, "7"]],
    );
    assert.equal(await w.refused("ann", cellsIn, { ...asked, part: WHOLE }), "not_cells");
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "cells"), { stands: "done", found: 4, resolved: null });
  },

  "the parts that hold a project's words are proposed, the most first, to who sees the project": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "The lease.\n\nNothing.\n\nThe harbor lease.\n", "text/plain");
    read(w, document, ["The lease.", "Nothing of the kind.", "The harbor lease."]);
    const asked = { document, for: { question: null, project: MINE }, after: null, limit: 10 };
    assert.equal(await w.refused("bo", proposedParts, asked), "purpose_unknown");
    assert.equal(await w.refused("ann", proposedParts, asked), "words_unreadable");
    value(registerPurposeWords(w.acquiring, () => ["The leases, the lease of the Harbor"]));
    const { items } = await w.done("ann", proposedParts, asked);
    assert.deepEqual(
      items.map(({ part, words, interpreted }) => [(part as { para: number }).para, [...words].sort(), interpreted]),
      [
        [2, ["harbor", "lease"], false],
        [0, ["lease"], false],
      ],
    );
  },
});
