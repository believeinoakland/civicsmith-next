// Interpreting a part of a document: what a member's opening, citation or request has kept, how each kind stands, and
// the work itself, done in a consumer's call and never in a member's.
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import { derivationCap } from "@civicsmith/found-text-chain";
import type { DocumentUnknown, Purpose } from "@civicsmith/intake-capture";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { markReferencesStale, type Reference, resolve } from "@civicsmith/substrate-entities";
import { markFileMembershipsStale, recordFileMemberships } from "@civicsmith/substrate-ties";
import { markDatedFactsStale, recordDatedFacts } from "@civicsmith/substrate-time";
import type {
  Acquiring,
  AcquisitionPage,
  InterpretedFor,
  InterpretedPart,
  InterpretKind,
  InterpretStands,
  PlaceFinding,
  PlaceOutside,
  ReadingUptake,
} from "../contract.ts";
import { filesOf } from "./agenda.ts";
import { cellsOf, holdsCells } from "./cells.ts";
import { datesOf } from "./dates.ts";
import { PART_ASK_ID } from "./declare.ts";
import { lookAtName, referenceOf } from "./log.ts";
import { accept, must, refuse } from "./outcome.ts";
import { keyOf, WHOLE, within } from "./places.ts";
import { currentReading, type DocumentRow, documentRow, type ReadingRow, workRow } from "./rows.ts";
import { inUse, sees, seesFinding, seesPurpose } from "./sight.ts";
import { AcquisitionState, runIn, USES, yearOf } from "./state.ts";
import { BESIDE, DOCUMENT, NAMED, PART, REASON } from "./tables.ts";
import {
  CLAIM_MS,
  foreign,
  json,
  pageOf,
  plain,
  position,
  readPosition,
  roomFor,
  STEP_TRIES,
  textOrNull,
  written,
} from "./values.ts";
import { inOrder } from "./work.ts";

type Kinds = readonly { readonly kind: InterpretKind; readonly state: InterpretStands }[];
const WAITING: InterpretStands = { stands: "waiting" };

/** What was given of a part to the packages that hold it, as they were given it. */
interface Drawn {
  readonly references?: readonly Reference[];
  readonly dates?: readonly string[];
  readonly files?: readonly unknown[];
}

// ---- which kinds a part can have ----

const AGENDA = "meeting_agenda";

/** The kinds of interpretation a place can have in a document. Dates are among them only once it is cited or asked
 *  for. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
function kindsFor(reading: ReadingRow | null, place: Extent, dates: boolean): readonly InterpretKind[] {
  const isBook =
    reading?.profile?.format.format !== undefined &&
    ["delimited", "xlsx", "ods", "xls"].includes(String(reading.profile.format.format));
  return [
    ...(holdsCells(place) || (place.kind === "document" && isBook) ? (["cells"] as const) : []),
    "names",
    ...(dates ? (["dates"] as const) : []),
    ...(reading?.content?.type === AGENDA ? (["agenda_files"] as const) : []),
  ];
}

// ---- asking for a part ----

/** Has a part interpreted, where it is not yet, with its dates where it is cited or asked for; `isNew` says that the
 *  reason was not there before. What is not done is
 *  tried again. Nothing says which act it was. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
export function askPart(
  state: AcquisitionState,
  tx: Transaction,
  document: Id<string>,
  place: Extent,
  dates: boolean,
  isNew: boolean,
): void {
  const key = keyOf(place);
  const reading = currentReading(state, document);
  const [held] = runIn(tx, sql`SELECT * FROM ${PART} WHERE document = ${document} AND part = ${key}`);
  const now = state.now();
  if (held === undefined) {
    const kinds: Kinds = kindsFor(reading, place, dates).map((kind) => ({ kind, state: WAITING }));
    runIn(
      tx,
      sql`INSERT INTO ${PART} (document, part, place, ord, kinds, dates, since, due) VALUES (${document}, ${key}, ${written(place)}, ${orderOf(place)}, ${written(kinds)}, ${dates ? 1 : 0}, ${now}, ${now})`,
    );
    return;
  }
  const kinds = json<Kinds>(held.kinds);
  const both = dates || Number(held.dates) === 1;
  const wanted = kindsFor(reading, place, both);
  const next: Kinds = wanted.map((kind) => {
    const known = kinds.find((one) => one.kind === kind)?.state ?? WAITING;
    return { kind, state: known.stands === "not_done" ? WAITING : known };
  });
  // A new reason to draw its dates is told to whoever holds them, so they are given once more.
  const again = dates && isNew ? next.map((one) => (one.kind === "dates" ? { ...one, state: WAITING } : one)) : next;
  const waits = again.some((one) => one.state.stands === "waiting");
  runIn(
    tx,
    sql`UPDATE ${PART} SET kinds = ${written(again)}, dates = ${both ? 1 : 0}, due = CASE WHEN ${waits ? 1 : 0} = 1 AND claim IS NULL THEN ${now} ELSE due END WHERE part_no = ${held.part_no ?? null}`,
  );
}

/** Where a place stands in the document's order, as far as its own figures tell. */
function orderOf(place: Extent): number {
  switch (place.kind) {
    case "pdf-page":
      return place.page + 1;
    case "doc-para":
      return place.para + 1;
    case "slide-shape":
      return place.slide;
    case "doc-table":
      return place.table + 1;
    case "image":
      return "page" in place && place.page !== undefined ? place.page + 1 : 2 ** 31;
    case "document":
      return 0;
    default:
      return 2 ** 31;
  }
}

/** Keeps a member's request to interpret a part, and answers its id. */
export function keepAsk(
  state: AcquisitionState,
  tx: Transaction,
  member: Actor,
  document: Id<string>,
  place: Extent,
  purpose: Purpose,
  from: { readonly proposal: WorkProposalId; readonly uptake: ReadingUptake } | null,
): Id<"PART"> {
  const ask = must(allocateId(tx, PART_ASK_ID, yearOf(state), null), "a request's id");
  runIn(
    tx,
    sql`INSERT INTO ${REASON} (reason, document, part, how, member, at, question, project, proposal, uptake) VALUES (${ask}, ${document}, ${keyOf(place)}, 'asked', ${member}, ${state.instant()}, ${purpose.question}, ${purpose.project}, ${from?.proposal ?? null}, ${from?.uptake ?? null})`,
  );
  askPart(state, tx, document, place, true, true);
  return ask;
}

/** Whether a row of a request to interpret is held and may be seen: the document, and all it was for. */
export const resolvesAsk = (state: AcquisitionState, id: Id<string>, ctx: CallContext): boolean => {
  const row = state.row(sql`SELECT * FROM ${REASON} WHERE reason = ${id} AND how = 'asked'`);
  return row !== null && sees(state, ctx, String(row.document)) && seesPurpose(state, ctx, purposeIn(row));
};

const purposeIn = (row: Row): Purpose => ({
  question: textOrNull<Id<string>>(row.question),
  project: textOrNull<Id<string>>(row.project),
});

export async function interpretCited(
  acquiring: Acquiring,
  ctx: CallContext,
  { document, part, finding }: { readonly document: Id<string>; readonly part: Extent; readonly finding: Id<string> },
): Promise<Outcome<true, DocumentUnknown | PlaceOutside, Partial<PlaceFinding>>> {
  if (ctx.away) throw new TypeError("acquisition: a call made for a member who is away cites nothing");
  const state = AcquisitionState.of(acquiring);
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  const facts = currentReading(state, document)?.facts ?? null;
  if (facts !== null) {
    const held = within(part, facts);
    if (!held.ok) return held;
  }
  state.write(null, (tx) => {
    const added = runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${REASON} (reason, document, part, how) VALUES (${finding}, ${document}, ${keyOf(part)}, 'cited') RETURNING reason_no`,
    );
    askPart(state, tx, document, part, true, added.length > 0);
  });
  await state.arm();
  return accept(true);
}

// ---- how a part stands ----

/** The reasons a part is interpreted that the call may see, each whole or not at all. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function reasonsFor(state: AcquisitionState, ctx: CallContext, row: Row): readonly InterpretedFor[] {
  return state
    .rows(
      sql`SELECT * FROM ${REASON} WHERE document = ${row.document ?? null} AND part = ${row.part ?? null} ORDER BY reason_no`,
    )
    .flatMap((reason): readonly InterpretedFor[] => {
      if (reason.how === "cited") {
        const finding = String(reason.reason) as Id<string>;
        return seesFinding(state, ctx, finding) ? [{ how: "cited", finding }] : [];
      }
      const purpose = purposeIn(reason);
      if (!seesPurpose(state, ctx, purpose)) return [];
      const proposal = textOrNull<WorkProposalId>(reason.proposal);
      return [
        {
          how: "asked",
          ask: String(reason.reason) as Id<"PART">,
          by: String(reason.member) as Actor,
          at: String(reason.at) as Extract<InterpretedFor, { how: "asked" }>["at"],
          for: purpose,
          from: proposal === null ? null : { proposal, uptake: String(reason.uptake) as ReadingUptake },
        },
      ];
    });
}

const shown = (state: AcquisitionState, ctx: CallContext, row: Row): InterpretedPart => ({
  part: json(row.place),
  kinds: json<Kinds>(row.kinds),
  for: reasonsFor(state, ctx, row),
});

export function partShown(state: AcquisitionState, ctx: CallContext, document: string, place: Extent): InterpretedPart {
  const row = state.row(sql`SELECT * FROM ${PART} WHERE document = ${document} AND part = ${keyOf(place)}`);
  if (row === null) throw new Error("a part just asked for has no row");
  return shown(state, ctx, row);
}

export function partsShown(
  state: AcquisitionState,
  ctx: CallContext,
  document: string,
  after: string | null,
  limit: number,
): Outcome<AcquisitionPage<InterpretedPart>, "position_malformed"> {
  const from = after === null ? [-1, 0] : readPosition(after, "part", 2);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${PART} WHERE document = ${document} AND (ord, part_no) > (${from[0] ?? 0}, ${from[1] ?? 0}) ORDER BY ord, part_no`,
  );
  return accept(
    plain(
      pageOf(
        rows,
        roomFor(ctx, limit),
        (row) => shown(state, ctx, row),
        (row) => position("part", Number(row.ord), Number(row.part_no)),
      ),
    ),
  );
}

/** Whether a place lies in a part whose cells are interpreted. */
export const cellsInterpreted = (state: AcquisitionState, document: string, place: Extent): boolean =>
  state
    .rows(sql`SELECT place, kinds FROM ${PART} WHERE document = ${document}`)
    .some(
      (row) =>
        json<Kinds>(row.kinds).some(({ kind }) => kind === "cells") && extentCovers(json<Extent>(row.place), place),
    );

/** Has every part of a document interpreted once more, from the reading that has just become its own. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export function againInterpret(state: AcquisitionState, tx: Transaction, document: Id<string>): void {
  const reading = currentReading(state, document);
  for (const row of runIn(tx, sql`SELECT * FROM ${PART} WHERE document = ${document}`)) {
    const kinds = kindsFor(reading, json<Extent>(row.place), Number(row.dates) === 1);
    const waiting: Kinds = kinds.map((kind) => ({ kind, state: WAITING }));
    runIn(
      tx,
      sql`UPDATE ${PART} SET kinds = ${written(waiting)}, due = ${state.now()}, claim = NULL, tries = 0 WHERE part_no = ${row.part_no ?? null}`,
    );
  }
}

// ---- the work ----

/** Interprets the next part that is due, and says whether there was one. */
export async function interpretNext(state: AcquisitionState, ctx: CallContext): Promise<boolean> {
  const now = state.now();
  const due = state
    .rows(sql`SELECT * FROM ${PART} WHERE due <= ${now} ORDER BY since LIMIT 200`)
    .map((row) => ({ document: String(row.document) as Id<string>, since: Number(row.since), row }));
  const next = inOrder(state, due)[0];
  if (next === undefined) return false;
  const { row, document } = next;
  const mark = state.drawn("claim");
  // A claim found standing past its end was held by a run that ended the program, or could not write what it made.
  const tries = Number(row.tries) + (row.claim === null ? 0 : 1);
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${PART} SET due = ${now + CLAIM_MS}, claim = ${mark}, tries = ${tries} WHERE part_no = ${row.part_no ?? null}`,
    ),
  );
  const held = documentRow(state, document);
  const reading = currentReading(state, document);
  if (held === null || reading === null || !inUse(state, ctx, document))
    return letPartGo(state, row, mark, () => false);
  // Names, dates and files are each tied to a passage, and none can be cited before the first reading has ended.
  const ended = reading.state === "held" && workRow(state, document, "first") === null;
  const canBegin = (kind: InterpretKind): boolean => ended || kind === "cells" || reading.state === "refused";
  const place = json<Extent>(row.place);
  let drawn = json<Drawn>(row.drawn);
  let isGivenUp = tries >= STEP_TRIES;
  for (const { kind, state: stands } of json<Kinds>(row.kinds)) {
    if (stands.stands !== "waiting" || !canBegin(kind)) continue;
    const asked = askedSoFar(state, row, kind);
    // Each is written as it is done, so the one that ended the program is the first that waits.
    const done = isGivenUp
      ? notDone("reader-ended")
      : await interpret(state, ctx, held, reading, place, kind, row, drawn);
    isGivenUp = false;
    drawn = { ...drawn, ...done.drawn };
    if (!keepDone(state, row, mark, { kind, state: done.stands }, drawn, asked)) return true;
  }
  return letPartGo(state, row, mark, canBegin);
}

/** How far what has a kind done anew had come: the reasons a part's dates are drawn for, and the documents that came
 *  into use, any of which may be an agenda's file. */
const askedSoFar = (state: AcquisitionState, { document, part }: Row, kind: InterpretKind): number => {
  if (kind === "agenda_files") return state.mark(USES) ?? 0;
  if (kind !== "dates") return 0;
  const last = state.row(
    sql`SELECT MAX(reason_no) AS last FROM ${REASON} WHERE document = ${document ?? null} AND part = ${part ?? null}`,
  );
  return Number(last?.last ?? 0);
};

/** Writes how one kind stands, unless it was asked for anew while it was done, when it waits still; and says whether the
 *  part is still this run's. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
function keepDone(
  state: AcquisitionState,
  row: Row,
  mark: string,
  done: Kinds[number],
  drawn: Drawn,
  asked: number,
): boolean {
  return state.write(null, (tx) => {
    const [held] = runIn(tx, sql`SELECT kinds FROM ${PART} WHERE part_no = ${row.part_no ?? null} AND claim = ${mark}`);
    // The document was read again meanwhile, or it is gone: what was made of the reading before is not written.
    if (held === undefined) return false;
    const stands = askedSoFar(state, row, done.kind) === asked ? done.state : WAITING;
    const kinds = json<Kinds>(held.kinds).map((one) => (one.kind === done.kind ? { ...one, state: stands } : one));
    runIn(
      tx,
      sql`UPDATE ${PART} SET kinds = ${written(kinds)}, drawn = ${written(drawn)}, tries = 0 WHERE part_no = ${row.part_no ?? null}`,
    );
    return true;
  });
}

/** Lets a part go: due again at once where a kind that can begin still waits, asked for while the others were done; else
 *  it waits for the reading's end, or for its document's release, which both make it due again. */
function letPartGo(
  state: AcquisitionState,
  row: Row,
  mark: string,
  canBegin: (kind: InterpretKind) => boolean,
): boolean {
  state.write(null, (tx) => {
    const [held] = runIn(tx, sql`SELECT kinds FROM ${PART} WHERE part_no = ${row.part_no ?? null} AND claim = ${mark}`);
    if (held === undefined) return;
    const waits = json<Kinds>(held.kinds).some((one) => one.state.stands === "waiting" && canBegin(one.kind));
    runIn(
      tx,
      sql`UPDATE ${PART} SET claim = NULL, tries = 0, due = ${waits ? state.now() : null} WHERE part_no = ${row.part_no ?? null}`,
    );
  });
  return true;
}

/** Has the files of agendas placed once more where one of their links is to an address a document was captured at that
 *  has come into use, for the parts that somebody had interpreted. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function againFiles(state: AcquisitionState, tx: Transaction, addresses: readonly string[]): void {
  if (addresses.length === 0) return;
  // As a link is kept, up to where its address ends, so that one that names a place on the page counts too.
  const links = written(addresses.map((address) => `"target":${written(address).slice(0, -1)}`));
  for (const row of runIn(
    tx,
    sql`SELECT p.part_no, p.kinds FROM ${PART} p JOIN ${DOCUMENT} d ON d.document = p.document WHERE p.kinds LIKE '%"agenda_files"%' AND EXISTS (SELECT 1 FROM ${BESIDE} b JOIN json_each(${links}) l WHERE b.reading = d.current AND b.what = 'link' AND instr(b.items, l.value) > 0)`,
  )) {
    const kinds = json<Kinds>(row.kinds).map((one) => (one.kind === "agenda_files" ? { ...one, state: WAITING } : one));
    runIn(
      tx,
      sql`UPDATE ${PART} SET kinds = ${written(kinds)}, due = CASE WHEN claim IS NULL THEN ${state.now()} ELSE due END WHERE part_no = ${row.part_no ?? null}`,
    );
  }
}

interface Done {
  readonly stands: InterpretStands;
  readonly drawn: Drawn;
}

const notDone = (why: string, drawn: Drawn = {}): Done => ({
  stands: { stands: "not_done", why: foreign(why) },
  drawn,
});
const isDone = (found: number, resolved: number | null, drawn: Drawn = {}): Done => ({
  stands: { stands: "done", found, resolved },
  drawn,
});

async function interpret(
  state: AcquisitionState,
  ctx: CallContext,
  document: DocumentRow,
  reading: ReadingRow,
  place: Extent,
  kind: InterpretKind,
  row: Row,
  before: Drawn,
): Promise<Done> {
  if (reading.state === "refused") return notDone("no_text");
  if (reading.facts !== null && !within(place, reading.facts).ok) return notDone("place_gone");
  switch (kind) {
    case "cells": {
      if (place.kind === "document") return isDone(0, null);
      const read = await cellsOf(state, ctx, document, reading, place);
      return read.ok ? isDone(read.value.length, null) : notDone(read.why ?? read.code);
    }
    case "names":
      return resolveNames(state, ctx, document.document, reading, place, before);
    case "dates":
      return drawDates(state, ctx, document.document, reading, place, row, before);
    case "agenda_files":
      return drawFiles(state, ctx, document.document, reading, place, before);
  }
}

/** The most references or dates one call to another package takes. */
const GIVEN_MOST = 500;
/** The most characters of what one part gave another package that its row keeps. */
const GIVEN_CHARS = 1_000_000;
const batches = <T>(list: readonly T[]): readonly (readonly T[])[] =>
  Array.from({ length: Math.ceil(list.length / GIVEN_MOST) }, (_, n) =>
    list.slice(n * GIVEN_MOST, (n + 1) * GIVEN_MOST),
  );

/** The rows of the names a reading gives in a place: those read there, and with the whole document those the file ties
 *  to no place. */
const namedIn = (state: AcquisitionState, source: string, place: Extent): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${NAMED} WHERE source = ${source} ORDER BY n`).filter((row) => {
    const places = json<readonly Extent[]>(row.places);
    return place.kind === "document" || places.some((one) => extentCovers(place, one) || extentCovers(one, place));
  });

export const referenceAt = (document: Id<string>, row: Row): Reference | null => {
  const text = referenceOf(row.label ?? row.key);
  const [first] = json<readonly Extent[]>(row.places);
  return text === null
    ? null
    : {
        passage: {
          document: document as Reference["passage"]["document"],
          extent: (first ?? WHOLE) as Reference["passage"]["extent"],
        },
        text,
        key: textOrNull(row.key),
        name: textOrNull(row.label),
      };
};

/** Resolves names with the registry of entities, and says of each to the log that it was looked up. */
// canon:9h9mg8 — From readings to entities
export async function resolveRows(
  state: AcquisitionState,
  ctx: CallContext,
  document: Id<string>,
  rows: readonly Row[],
): Promise<Outcome<{ readonly references: readonly Reference[]; readonly resolved: number }, string>> {
  const given = rows.flatMap((row) => {
    const reference = referenceAt(document, row);
    return reference === null ? [] : [{ row, reference }];
  });
  let resolved = 0;
  for (const batch of batches(given)) {
    const answer = await call(state.given.ops, ctx, resolve, {
      document,
      references: batch.map(({ reference }) => reference),
    });
    if (!answer.ok) return refuse(answer.code as string);
    const entityOf = new Map<string, Id<string>>();
    for (const one of answer.value.written)
      if ("entity" in one) entityOf.set(referenceKey(one.reference as unknown as Reference), one.entity as Id<string>);
    state.write(null, (tx) => {
      for (const { row, reference } of batch) {
        const entity = entityOf.get(referenceKey(reference)) ?? null;
        if (entity !== null) {
          resolved++;
          runIn(tx, sql`UPDATE ${NAMED} SET resolved = 1 WHERE named_no = ${row.named_no ?? null}`);
        }
        const passage = { document, extent: reference.passage.extent };
        lookAtName(state, tx, ctx, document, reference.text, entity === null ? null : { kind: "passage", passage });
      }
    });
  }
  return accept({ references: given.map(({ reference }) => reference), resolved });
}

const referenceKey = ({ passage, text, key }: Reference): string =>
  JSON.stringify([keyOf(passage.extent as unknown as Extent), text, key]);

async function resolveNames(
  state: AcquisitionState,
  ctx: CallContext,
  document: Id<string>,
  reading: ReadingRow,
  place: Extent,
  before: Drawn,
): Promise<Done> {
  const rows = namedIn(state, reading.reading, place);
  const given = rows.flatMap((row) => referenceAt(document, row) ?? []);
  // What was given is kept in one row, which holds only so much: a smaller part of the same document is taken.
  if (written(given).length > GIVEN_CHARS) return notDone("names_over");
  const done = await resolveRows(state, ctx, document, rows);
  if (!done.ok) return notDone(done.code);
  const { references, resolved } = done.value;
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  const now = new Set(references.map(referenceKey));
  const gone = (before.references ?? []).filter((one) => !now.has(referenceKey(one)));
  for (const batch of batches(gone))
    await call(state.given.ops, ctx, markReferencesStale, { document, references: batch });
  return isDone(rows.length, resolved, { references });
}

async function drawDates(
  state: AcquisitionState,
  ctx: CallContext,
  document: Id<string>,
  reading: ReadingRow,
  place: Extent,
  row: Row,
  before: Drawn,
): Promise<Done> {
  const found = datesOf(state, state.given.view(), reading, place);
  const method = `reader:${reading.content?.type ?? "none"}`;
  const facts = found.map((one) => ({
    passage: { document, extent: one.place },
    kind: one.kind,
    value: one.date,
    method,
    grade: reading.chain === null ? null : derivationCap(reading.chain, one.place).letter,
  }));
  const ids = new Set<string>();
  // Each request and each finding it was drawn for is told, since who sees a date is told what it was for by them.
  const reasons = state.rows(
    sql`SELECT reason FROM ${REASON} WHERE document = ${document} AND part = ${row.part ?? null} ORDER BY reason_no`,
  );
  for (const { reason } of facts.length === 0 ? [] : reasons)
    for (const batch of batches(facts)) {
      const answer = await call(state.given.ops, ctx, recordDatedFacts, {
        document,
        requestedBy: String(reason),
        facts: batch,
      });
      if (!answer.ok) return notDone(answer.code, { dates: [...ids] });
      for (const { id } of answer.value.written) ids.add(id);
    }
  const gone = (before.dates ?? []).filter((id) => !ids.has(id));
  for (const batch of batches(gone)) await call(state.given.ops, ctx, markDatedFactsStale, { document, facts: batch });
  return isDone(facts.length, null, { dates: [...ids] });
}

async function drawFiles(
  state: AcquisitionState,
  ctx: CallContext,
  document: Id<string>,
  reading: ReadingRow,
  place: Extent,
  before: Drawn,
): Promise<Done> {
  // A file is tied to its item by where the two links stand on a page, which only a PDF's say.
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (reading.facts?.container !== "pdf") return notDone("no_reader");
  // One of the two held out of use belongs to nothing until it is released, and is asked for again then.
  const memberships = filesOf(state, state.given.view(), reading, place, (one) => inUse(state, ctx, one)).map(
    ({ item, file, place: at }) => ({ item, file, basis: { document, extent: at } }),
  );
  for (const batch of batches(memberships)) {
    const answer = await call(state.given.ops, ctx, recordFileMemberships, { memberships: batch });
    if (!answer.ok) return notDone(answer.code);
  }
  const now = new Set(memberships.map((one) => JSON.stringify(one)));
  const gone = (before.files ?? []).filter((one) => !now.has(JSON.stringify(one)));
  for (const batch of batches(gone)) await call(state.given.ops, ctx, markFileMembershipsStale, { memberships: batch });
  return isDone(memberships.length, null, { files: memberships });
}
