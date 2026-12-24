import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { writeSpreadsheet } from "@civicsmith/found-formats";
import { checkExtentBounds, type Extent } from "@civicsmith/found-passages";
import { declareIdKind, type Id, type JsonValue, parseObjectTypeName, writeDocument } from "@civicsmith/kernel-grammar";
import { CITES, declareBundleType, promote, registerPassageReader } from "@civicsmith/kernel-record";
import { type PackageDeclaration, sql, transact } from "@civicsmith/kernel-store";
import { type Reference, resolutionsFor } from "@civicsmith/substrate-entities";
import { datedFactsFor } from "@civicsmith/substrate-time";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { MINE, packageName, SCHEDULER, value, type Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  acquisitionRebuild,
  cellsIn,
  documentsNaming,
  interpretCited,
  interpretedParts,
  interpretPart,
  openPart,
  proposedParts,
  readText,
  registerPurposeWords,
  registerRegisterFiles,
  statedReadings,
  stateReading,
} from "../../contract.ts";
import { putUnread } from "../../src/body.ts";
import { landNames, putContent, putFactsFound } from "../../src/names.ts";
import { partsOf } from "../../src/parts/held.ts";
import { isResolved, partsAfterReading } from "../../src/parts/index.ts";
import { factsHeld } from "../../src/places.ts";
import { owe } from "../../src/queue.ts";
import { textHeld } from "../../src/standing.ts";
import { runIn, State } from "../../src/state.ts";
import { GIVEN, GIVEN_BY, PART_KIND, PART_REASON, WORK } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { world as begin, came, landed, type Own, paragraph } from "./world.ts";

/** The world with a judge of passages, which `slice/content` is above this package: a place stands where the text held of
 *  its document has it. The judge throws at a place that is among those `broken`. */
function world(state: DurableObjectState, env: CasesEnv, broken: ReadonlySet<number> = new Set()): Own {
  const w = begin(state, env);
  const reader = ({ document, extent }: { readonly document: string; readonly extent: Extent }) => {
    if (extent.kind === "doc-para" && broken.has(extent.para)) throw new Error("the judge of passages broke");
    const text = textHeld(State.of(w.acquiring), document);
    if (!text.ok) return { citable: false, why: "not_citable_yet" } as const;
    return checkExtentBounds(extent, factsHeld(State.of(w.acquiring), text.value));
  };
  w.holds(FINDINGS).record([FINDING]);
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
    /** The last line the reader was given, where it was not given all of them. */
    readonly through?: number;
    /** A line that nobody read, before the one that has its number. */
    readonly unread?: number;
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
        content: {
          ...{ type, why: null, ofPart: found.through !== undefined || found.unread !== undefined },
          ...{ factsMachineRead: false },
          ...(found.through === undefined ? {} : { through: [found.through, 0, 0] as const }),
        },
        run: 1,
        madeBy: null,
      });
      landNames(state, tx, { ...text, run: 1 }, 0, found.names ?? []);
      putFactsFound(state, tx, text, 1, found.facts ?? {});
      if (found.unread !== undefined) {
        const item = { of: "part", code: "part-unreadable", part: null, at: null, detail: null, count: null } as const;
        putUnread(tx, text, [{ seq: found.unread, item: { ...item, textLost: true }, overLimit: false }]);
      }
      partsAfterReading(state, tx, document, null);
      return accept(true);
    }),
  );
}
/** A finding of a package above this one that cites a document. */
const FINDING_ID = value(declareIdKind("FIND", "opaque", null, false));
const FINDING = value(
  declareBundleType(value(parseObjectTypeName("finding")), FINDING_ID, [
    {
      ...{ version: 1, headings: [] },
      machine: { states: ["open"], legacyStates: [], transitions: [], retired: [], lowest: "open" },
    },
  ]),
);
const FINDINGS: PackageDeclaration<"meaning"> = {
  ...{ name: packageName("test-findings"), scope: "meaning", tables: [], idKinds: [FINDING_ID], dependsOn: [] },
};
async function citing(w: Own, document: string): Promise<Id<string>> {
  const { store, record } = w.holds(FINDINGS);
  const hold = record([FINDING]);
  const ctx = await w.as("ann");
  const now = new Date(w.clock.now()).toISOString();
  const fields = {
    ...{
      id: "",
      object_type: "finding",
      title: "A finding",
      schema: "finding@1",
      current_state: "open",
      prior_state: null,
    },
    ...{ created: now, last_updated: now, produced_by: { component: FINDINGS.name, version: "1" }, group: w.team() },
    references: [{ kind: CITES, target: document, status: "confirmed", note: "It cites this." }],
    ...{ state_history: [], annotations_open: 0, reeval_pending: false, visuals: [] },
  };
  const text = writeDocument(fields as never, "\nThe words of a finding.\n");
  const made = transact(store, { actor: ctx.caller, producedBy: { component: FINDINGS.name, version: "1" } }, (tx) =>
    promote(hold, tx, ctx, {
      ...{ target: { create: FINDING.name, year: 2026, slug: null }, writer: { writer: "authored" }, resolves: [] },
      files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
    }),
  );
  return value(made).bundle;
}
/** Has what was given of a document's parts stand as a run leaves it that was cut off before it was answered. */
function cutOff(w: Own, document: Id<string>): void {
  const state = State.of(w.acquiring);
  state.transact(null, (tx) => {
    runIn(tx, sql`UPDATE ${GIVEN} SET state = 'giving', answered = NULL WHERE document = ${document}`);
    runIn(tx, sql`UPDATE ${PART_KIND} SET stands = 'waiting' WHERE document = ${document}`);
    runIn(tx, sql`UPDATE ${PART_REASON} SET dated = 0 WHERE document = ${document}`);
    for (const { part } of partsOf(state, document)) owe(state, tx, { document, kind: "part", about: part });
    return accept(true);
  });
}
const isStale = (one: object): boolean => (one as { readonly stale?: unknown }).stale !== undefined;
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
type Written =
  string | { readonly text: string; readonly to: string } | { readonly rows: readonly (readonly string[])[] };
/** A document of paragraphs, each a text or a link, and of tables, a cell's paragraphs a line each. */
function docxOf(paragraphs: readonly Written[]): Uint8Array {
  const said = (text: string) => `<w:r><w:t>${text}</w:t></w:r>`;
  const cell = (text: string) =>
    `<w:tc>${text
      .split("\n")
      .map((line) => `<w:p>${said(line)}</w:p>`)
      .join("")}</w:tc>`;
  const body = paragraphs.map((one, i) =>
    typeof one === "string"
      ? `<w:p>${said(one)}</w:p>`
      : "rows" in one
        ? `<w:tbl>${one.rows.map((row) => `<w:tr>${row.map(cell).join("")}</w:tr>`).join("")}</w:tbl>`
        : `<w:p><w:hyperlink r:id="r${i}">${said(one.text)}</w:hyperlink></w:p>`,
  );
  const links = paragraphs.map((one, i) =>
    typeof one === "string" || "rows" in one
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

/** A PDF of one page, a line below another; a line with an address is a link. Its font states its widths and its
 *  characters, without which no reader tells what stands under a link. */
function pdfOf(lines: readonly { readonly text: string; readonly to?: string }[]): Uint8Array {
  const top = (i: number) => 700 - 30 * i;
  const shown = lines.map(({ text }, i) => `BT /F 12 Tf 72 ${top(i)} Td (${text}) Tj ET`).join("\n");
  const links = lines.flatMap(({ to }, i) =>
    to === undefined
      ? []
      : [`<</Type/Annot/Subtype/Link/Rect[70 ${top(i) - 5} 400 ${top(i) + 14}]/A<</S/URI/URI(${to})>>>>`],
  );
  const characters = "1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange";
  const map = `/CIDInit /ProcSet findresource begin begincmap ${characters} endcmap end`;
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F 4 0 R>>>>/Contents 5 0 R/Annots[${links.join("")}]>>`,
    `<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 126/Widths[${Array.from({ length: 95 }, () => 500).join(" ")}]/ToUnicode 6 0 R>>`,
    `<</Length ${shown.length}>>stream\n${shown}\nendstream`,
    `<</Length ${map.length}>>stream\n${map}\nendstream`,
  ];
  let file = "%PDF-1.7\n";
  const offsets = objects.map((object, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj${object}endobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  const listed = `xref\n0 7\n0000000000 65535 f \n${offsets.join("")}trailer<</Size 7/Root 1 0 R>>`;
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

  "a finding that cites a document has its dates drawn, once however often the giving is cut off": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await came(w, "Meeting of December 2, 2025.\n", "text/plain");
    const lines = ["Meeting of December 2, 2025."];
    read(w, document, lines, { facts: { date: "2025-12-02" } });
    const finding = await citing(w, document);
    value(await interpretCited(w.acquiring, await w.as("ann"), { document, part: para(0), finding }));
    await w.settle();
    const [part] = await partsIn(w, document);
    assert.deepEqual(standsOf(part, "dates"), { stands: "done", found: 1, resolved: null });
    assert.deepEqual(part?.for, [{ how: "cited", finding }]);
    const dates = () => w.done("ann", datedFactsFor, { document });
    const [first] = await dates();
    assert.deepEqual([first?.kind, first?.drawnFor], ["meeting", [{ asked: finding }]]);
    cutOff(w, document);
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "dates"), { stands: "done", found: 1, resolved: null });
    assert.deepEqual(await dates(), [first]);
    // Cut off again, and then no longer given: that it was taken is still known.
    cutOff(w, document);
    read(w, document, lines, { facts: {} });
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "dates"), { stands: "done", found: 0, resolved: null });
    assert.deepEqual(
      (await dates()).map((one) => [one.id, isStale(one)]),
      [[first?.id, true]],
    );
  },

  "of a kind of document no reader gives a date or a name of, neither is done, and never none": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, "Report of December 2, 2025.\n", "text/plain");
    read(w, document, ["Report of December 2, 2025."], { type: "staff_report" });
    await w.done("ann", interpretPart, { document, part: WHOLE, for: NOTHING });
    await w.settle();
    const [part] = await partsIn(w, document);
    assert.deepEqual(standsOf(part, "dates"), { stands: "not_done", why: "no_reader" });
    assert.deepEqual(standsOf(part, "names"), { stands: "done", found: 0, resolved: 0 });
    const roster = await came(w, "Name\tTitle\n", "text/plain");
    read(w, roster, ["Name\tTitle"], { type: "roster_table" });
    await w.done("ann", openPart, { document: roster, part: WHOLE });
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, roster))[0], "names"), { stands: "not_done", why: "no_reader" });
  },

  "a kind that breaks at every try is stated as not done, and the part's others are done": async (state, env) => {
    const broken = new Set<number>();
    const w = world(state, env, broken);
    const lines = ["Harbor Trust spoke.", "Meeting of December 2, 2025."];
    const document = await came(w, lines.join("\n\n"), "text/plain");
    read(w, document, lines, { names: [named("body", null, "Harbor Trust", 0)], facts: { date: "2025-12-02" } });
    broken.add(0);
    await w.done("ann", interpretPart, { document, part: WHOLE, for: NOTHING });
    for (let i = 0; i < 3; i += 1) await w.pass(30 * 60_000).catch(() => undefined);
    await w.pass(60 * 60_000);
    const [part] = await partsIn(w, document);
    assert.deepEqual(standsOf(part, "names"), { stands: "not_done", why: "reader-ended" });
    assert.deepEqual(standsOf(part, "dates"), { stands: "done", found: 1, resolved: null });
    broken.clear();
    await w.done("ann", openPart, { document, part: WHOLE });
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "names"), { stands: "done", found: 1, resolved: 0 });
  },

  "names a member stated are resolved, and again in a copy put back": async (state, env) => {
    const w = world(state, env);
    const trust = await entity(w, "body", "Harbor Trust");
    const document = await came(w, "Harbor Trust spoke.\n", "text/plain");
    read(w, document, ["Harbor Trust spoke."]);
    const one = {
      ...{ kind: "body", key: null, label: "Harbor Trust", place: para(0), facts: {} },
      quote: "Harbor Trust spoke",
    };
    await w.done("ann", stateReading, {
      document,
      names: [one],
      justification: "Read.",
    } as never);
    await w.settle();
    // What else the words quoted say, as whose number it is, is not given with the name.
    assert.deepEqual(
      givenOf(w, document, "names").map(({ value: given }) => given.text),
      ["Harbor Trust"],
    );
    const resolved = async () =>
      (await w.done("ann", resolutionsFor, { document })).map((each) => ("entity" in each ? each.entity : null));
    const isKnown = async () =>
      (await w.done("ann", documentsNaming, { names: { label: "Harbor Trust" }, after: null, limit: 10 })).items.map(
        (each) => each.resolved,
      );
    assert.deepEqual([await resolved(), await isKnown()], [[trust], [true]]);
    const own = State.of(w.acquiring);
    own.transact(null, (tx) => {
      for (const table of [GIVEN, GIVEN_BY, WORK]) runIn(tx, sql`DELETE FROM ${table}`);
      return accept(true);
    });
    assert.deepEqual(await isKnown(), [false]);
    const { rebuild } = acquisitionRebuild(w.acquiring);
    for (let after = rebuild(null); after !== null; ) after = rebuild(after);
    await w.settle();
    assert.deepEqual([await resolved(), await isKnown()], [[trust], [true]]);
  },

  "of a document that proves a register's kept file, all its reading gave is marked, and a member's own stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const kept = new Set<string>();
    value(registerRegisterFiles(w.acquiring, (one) => kept.has(one)));
    const lines = ["Harbor Trust met on December 2, 2025.", "Pier Trust spoke."];
    const document = await came(w, lines.join("\n\n"), "text/plain");
    const names = lines.map((line, i) => named("body", null, line.slice(0, line.indexOf(" Trust") + 6), i));
    read(w, document, lines, { names, facts: { date: "2025-12-02" } });
    const one = { kind: "body", key: null, label: "Pier Trust", place: para(1), quote: "Pier Trust", facts: {} };
    await w.done("ann", stateReading, {
      document,
      names: [one],
      justification: "Read.",
    } as never);
    await w.done("ann", interpretPart, { document, part: WHOLE, for: NOTHING });
    await w.settle();
    kept.add(document);
    const own = State.of(w.acquiring);
    own.transact(null, (tx) => accept(owe(own, tx, { document, kind: "leaving" })));
    await w.settle();
    // The second is what a member stated too, in the same words.
    const references = await w.done("ann", resolutionsFor, { document });
    assert.deepEqual(references.map((each) => [each.reference.text, isStale(each)]).sort(), [
      ["Harbor Trust", true],
      ["Pier Trust", false],
    ]);
    assert.deepEqual((await w.done("ann", datedFactsFor, { document })).map(isStale), [true]);
    const [part] = await partsIn(w, document);
    assert.deepEqual([standsOf(part, "names"), part?.for.length], [{ stands: "waiting" }, 1]);
    const { items } = await w.done("bo", statedReadings, { document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ holds }) => holds.of === "names" && holds.names.map(({ label, still }) => [label, still])),
      [[["Pier Trust", null]]],
    );
    const naming = { names: { label: "Pier Trust" }, after: null, limit: 10 };
    assert.equal((await w.done("bo", documentsNaming, naming)).items.length, 1);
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

  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  "text that the reader of its kind never had is told as such, and ties no file to an item and no name to none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const address = (name: string) => `https://port.example/${name}.pdf`;
    const link = (name: string) => ({ text: "View Report", to: address(name) });
    const lines = ["Subject: Lease", "26-0001", link("lease"), link("lost"), "Harbor Trust spoke.", link("past")];
    const agenda = await came(w, docxOf(lines), DOCX);
    const texts = lines.map((line) => (typeof line === "string" ? line : line.text));
    const lease = named("legislation", "26-0001", "Lease", 1, { subject: "Lease" });
    const trust = named("legislation", "26-0002", "Harbor Trust", 4, { subject: "Harbor Trust" });
    for (const name of ["lease", "lost", "past"]) {
      const arrival = { came: "given", from: "a clerk", where: { address: address(name) } } as const;
      await came(w, `The ${name}.\n`, "text/plain", { arrival });
    }
    read(w, agenda, texts, { type: "meeting_agenda", names: [lease, trust] }, "docx");
    await w.done("ann", openPart, { document: agenda, part: para(4) });
    await w.done("ann", openPart, { document: agenda, part: WHOLE });
    await w.settle();
    const tied = () => givenOf(w, agenda, "agenda_files").filter((one) => one.state === "given").length;
    assert.equal(tied(), 3);
    const stale = async () =>
      (await w.done("ann", resolutionsFor, { document: agenda }))
        .map((each) => [each.reference.name, isStale(each)])
        .sort();
    read(w, agenda, texts, { type: "meeting_agenda", names: [lease], through: 3, unread: 3 }, "docx");
    await w.settle();
    // What stands past what the reader had is still given, and a link among words nobody read is not.
    assert.equal(tied(), 2);
    const why = { stands: "not_done", why: "text_given_in_part" };
    for (const part of await partsIn(w, agenda)) assert.deepEqual(standsOf(part, "names"), why);
    assert.deepEqual(await stale(), [
      ["Harbor Trust", false],
      ["Lease", false],
    ]);
    read(w, agenda, texts, { type: "meeting_agenda", names: [lease] }, "docx");
    await w.settle();
    assert.equal(tied(), 3);
    assert.deepEqual(await stale(), [
      ["Harbor Trust", true],
      ["Lease", false],
    ]);

    // Of an agenda read in part, a file that comes later is given too.
    const partly = await came(w, docxOf(["Subject: Lease", "26-0001", link("later"), "Harbor Trust spoke."]), DOCX);
    const had = ["Subject: Lease", "26-0001", "View Report", "Harbor Trust spoke."];
    read(w, partly, had, { type: "meeting_agenda", names: [lease], through: 2 }, "docx");
    await w.done("ann", openPart, { document: partly, part: WHOLE });
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, partly))[0], "agenda_files"), why);
    const arrival = { came: "given", from: "a clerk", where: { address: address("later") } } as const;
    const later = await came(w, "The later.\n", "text/plain", { arrival });
    assert.deepEqual(
      givenOf(w, partly, "agenda_files").map(({ value: one }) => one.file),
      [later],
    );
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
    // Another reader of the page may end a line within the link's words.
    const page_ = lines.map(({ text }) => text.replace("Lease Report", "Lease\nReport")).join("\n");
    read(w, agenda, [page_], { type: "meeting_agenda", names }, "pdf");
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

  "an item whose number stands twice on its page is given no link, nor is one that may be its own given to another":
    async (state, env) => {
      const w = world(state, env);
      const address = (name: string) => `https://port.example/${name}.pdf`;
      const link = (name: string) => ({ text: `The ${name} report`, to: address(name) });
      const lines = [
        ...[link("running"), { text: "Subject: Contract amending file 26-0001" }, { text: "26-0001" }, link("staff")],
        ...[{ text: "Subject: Paving" }, { text: "26-0002" }, link("paving")],
      ];
      const agenda = await came(w, pdfOf(lines), "application/pdf");
      const page = { places: [{ kind: "pdf-page", ref: "p. 1", page: 0 }] };
      const names = ["Contract amending file 26-0001", "Paving"].map(
        (subject, i) => ({ ...named("legislation", `26-000${i + 1}`, subject, 0, { subject }), ...page }) as C.Named,
      );
      const files = new Map<string, string>();
      for (const name of ["running", "staff", "paving"]) {
        const arrival = { came: "given", from: "a clerk", where: { address: address(name) } } as const;
        files.set(await came(w, `The ${name}.\n`, "text/plain", { arrival }), name);
      }
      read(w, agenda, [lines.map(({ text }) => text).join("\n")], { type: "meeting_agenda", names }, "pdf");
      await w.done("ann", openPart, { document: agenda, part: WHOLE });
      await w.settle();
      assert.deepEqual(
        givenOf(w, agenda, "agenda_files").map(({ value: one }) => files.get(one.file)),
        ["paving"],
      );
      // One that is listed twice may have either of the files after its second line, and the item before that none.
      const twice = [
        "Subject: Lease",
        "26-0001",
        link("running"),
        "Subject: Paving",
        "26-0002",
        "26-0001",
        link("staff"),
      ];
      const order = await came(w, docxOf(twice), DOCX);
      const lease = named("legislation", "26-0001", "Lease", 1, { subject: "Lease" });
      const texts = twice.map((line) => (typeof line === "string" ? line : line.text));
      const both = [
        { ...lease, places: [para(1), para(5)] } as C.Named,
        named("legislation", "26-0002", "Paving", 4, { subject: "Paving" }),
      ];
      read(w, order, texts, { type: "meeting_agenda", names: both }, "docx");
      await w.done("ann", openPart, { document: order, part: WHOLE });
      await w.settle();
      assert.deepEqual(
        givenOf(w, order, "agenda_files").map(({ value: one }) => [files.get(one.file), one.basis.extent.para]),
        [["running", 1]],
      );
    },

  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  "a link at a subject that its item's recommendation repeats is given to neither that item nor the one before": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const address = (name: string) => `https://port.example/${name}.pdf`;
    const link = (text: string, name: string) => ({ text, to: address(name) });
    // The second title runs over two paragraphs where it stands first.
    const lines = [
      ...["Subject: Paving", "26-0001", link("View Report", "paving"), link("Subject: Lease of", "lease"), "the Shed"],
      ...["Recommendation: Approve the Lease of the Shed", "26-0002", link("View Report", "shed")],
    ];
    const files = new Map<string, string>();
    for (const name of ["paving", "lease", "shed"]) {
      const arrival = { came: "given", from: "a clerk", where: { address: address(name) } } as const;
      files.set(await came(w, `The ${name}.\n`, "text/plain", { arrival }), name);
    }
    const agenda = await came(w, docxOf(lines), DOCX);
    const names = [
      named("legislation", "26-0001", "Paving", 1, { subject: "Paving" }),
      named("legislation", "26-0002", "Lease of the Shed", 6, { subject: "Lease of the Shed" }),
    ];
    const texts = lines.map((line) => (typeof line === "string" ? line : line.text));
    read(w, agenda, texts, { type: "meeting_agenda", names }, "docx");
    await w.done("ann", openPart, { document: agenda, part: WHOLE });
    await w.settle();
    assert.deepEqual(
      givenOf(w, agenda, "agenda_files")
        .map(({ value: one }) => [files.get(one.file), one.basis.extent.para])
        .sort(),
      [
        ["paving", 1],
        ["shed", 6],
      ],
    );
  },

  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  // canon:07z5wt — Site furniture is a classification on a link, never a deletion
  "a web agenda's files are tied to the items they stand at, and what may be another's or the site's to none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const link = (name: string) => `<a href="/files/${name}">${name} report</a>`;
    const page = (after: string) =>
      [
        `<html><body><nav>${link("menu")}</nav><main><h1>Meeting Agenda</h1><p>Call in by ${link("phone")}</p>`,
        `<p>Subject: Lease</p><p>26-0001</p><p>See the ${link("lease")}</p><p>${link("alone")}</p><p>It is urgent.</p>`,
        `<p>${link("between")}</p><p>Subject: Paving</p><p>26-0002 ${link("paving")}</p>${after}</main></body></html>`,
      ].join("");
    const files = new Map<string, string>();
    const names = ["menu", "phone", "lease", "alone", "between", "paving", "last"];
    const brought = async (name: string) => {
      const arrival = { came: "given", from: "a clerk", where: { address: `https://port.example/files/${name}` } };
      files.set(await came(w, `The ${name}.\n`, "text/plain", { arrival } as never), name);
    };
    for (const name of names.filter((one) => one !== "paving")) await brought(name);
    const lines = [
      ...["Meeting Agenda", "Call in by phone report", "Subject: Lease", "26-0001", "See the lease report"],
      ...["It is urgent.", "Subject: Paving", "26-0002 paving report"],
    ];
    const items = [
      named("legislation", "26-0001", "Lease", 3, { subject: "Lease" }),
      named("legislation", "26-0002", "Paving", 7, { subject: "Paving" }),
    ];
    const agenda = async (at: string, after: string) => {
      const arrival = { came: "given", from: "a clerk", where: { address: `https://port.example/${at}` } };
      const document = await came(w, page(after), "text/html", { arrival } as never);
      const units = (await w.done("ann", readText, { document, from: null, limit: 50 })).items;
      assert.deepEqual(
        units.slice(0, lines.length).map(({ text }) => text),
        lines,
      );
      read(
        w,
        document,
        units.map(({ text }) => text),
        { type: "meeting_agenda", names: items },
        "html",
      );
      await w.done("ann", openPart, { document, part: WHOLE });
      await w.settle();
      return document;
    };
    const tied = (document: string) =>
      givenOf(w, document, "agenda_files")
        .map(({ value: one }) => [files.get(one.file), one.basis.extent.para])
        .sort();
    // The last item has no known end, so what follows its number is said to be unplaced.
    const why = { stands: "not_done", why: "links-unread" };
    const document = await agenda("agenda", `<p>See the ${link("last")}</p>`);
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "agenda_files"), why);
    const placed = [
      ["alone", 3],
      ["lease", 3],
    ];
    assert.deepEqual(tied(document), placed);
    await brought("paving");
    assert.deepEqual(tied(document), [...placed, ["paving", 7]], "one that comes later is tied too");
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

  "a table of a word-processing document is read cell by cell, once it was opened": async (state, env) => {
    const w = world(state, env);
    const rows = [
      ["Item", "Cost"],
      ["Paving\nand curbs", "7"],
      ["", "9"],
    ];
    const document = await came(w, docxOf(["Costs", { rows }, { rows: [["Another"]] }]), DOCX);
    const table = (cell?: string): Extent & JsonValue =>
      ({ kind: "doc-table", ref: "table 1", table: 0, ...(cell === undefined ? {} : { cell }) }) as never;
    assert.equal(await w.refused("bo", cellsIn, { document, part: table(), fromRow: null }), "part_not_interpreted");
    await w.done("ann", openPart, { document, part: table() });
    await w.settle();
    assert.deepEqual(standsOf((await partsIn(w, document))[0], "cells"), { stands: "done", found: 5, resolved: null });
    const read_ = async (part: JsonValue, fromRow: number | null) =>
      (await w.done("bo", cellsIn, { document, part, fromRow })).cells.map(({ row, column, text }) => [
        row,
        column,
        text,
      ]);
    assert.deepEqual(await read_(table(), null), [
      [1, 1, "Item"],
      [1, 2, "Cost"],
      [2, 1, "Paving\nand curbs"],
      [2, 2, "7"],
      [3, 2, "9"],
    ]);
    assert.deepEqual(await read_(table(), 3), [[3, 2, "9"]]);
    assert.deepEqual(await read_(table("A2"), null), [[2, 1, "Paving\nand curbs"]]);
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
