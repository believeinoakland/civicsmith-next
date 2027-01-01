// Dated facts: the dates a document states about itself, drawn only for a document a member cites or requests, each
// with its passage, kind, value at its precision and zone, how it was read and its grade on the capture scale.

import type { DateTime } from "@civicsmith/found-civil-time";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { heldAndVisible, readBundle } from "@civicsmith/kernel-record";
import { type Actor, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { CitationRefused, CitedPassage, DocumentId, UncheckedBound } from "@civicsmith/substrate-entities";
import type { DatedFact, DatedFactId, DatedFactKind, DocumentDated, DrawnFor } from "../contract.ts";
import { mayCite } from "./citing.ts";
import { dayNamed, orderOfMany, plain, readDate } from "./dates.ts";
import {
  DATED_FACT_KINDS,
  parseAskForDate,
  parseDatesRemoved,
  parseDocumentArgs,
  parseMarkStale,
  parseRecordDatedFacts,
} from "./declare.ts";
import { inTransaction } from "./event-acts.ts";
import { isMember } from "./events.ts";
import { accept, must, refuse } from "./outcome.ts";
import { datesRemoved as datesRemovedOf } from "./removed.ts";
import {
  boundedList,
  gradeRead,
  heldBound,
  idText,
  inTextOf,
  isObject,
  json,
  keysAre,
  memberText,
  NAME_MAX,
  passage,
  staleOf,
  text,
  uncheckedOf,
} from "./shapes.ts";
import { rowsIn, runIn, seesProject, type TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT, DRAWN_FOR, EARNED, IN_TEXT, PROPOSAL, STALE } from "./tables.ts";

export type Given = {
  readonly passage: CitedPassage;
  readonly kind: DatedFactKind;
  readonly value: DateTime;
  readonly method: string;
  readonly grade: Grade;
  readonly unchecked: UncheckedBound | null;
  readonly inText: boolean | null;
};
/** One as it is given, before its passage is asked for. */
export type AsGiven = Omit<Given, "unchecked" | "inText">;

/** One fact from outside: the passage in the document that states the date, the kind, the value (read in the
 *  jurisdiction's zone where it states none), how it was read, and, only where `graded` says it may state one, the
 *  capture grade the reading earns (`A`, `B` or `C`, or `null` for undetermined). */
export function givenFact(
  state: TimeState,
  ctx: CallContext,
  document: string,
  value: unknown,
  graded: boolean,
): AsGiven | "arguments_malformed" | "passage_unknown" | "date_malformed" {
  if (!isObject(value) || !keysAre(value, ["passage", "kind", "value", "method"], graded ? ["grade"] : []))
    return "arguments_malformed";
  const at = passage(value.passage);
  if (at === null) return "arguments_malformed";
  if (at.document !== document) return state.sees(ctx, at.document) ? "arguments_malformed" : "passage_unknown";
  if (typeof value.kind !== "string" || !(DATED_FACT_KINDS as readonly string[]).includes(value.kind))
    return "arguments_malformed";
  const method = memberText(value.method, NAME_MAX);
  const letter = value.grade ?? null;
  if (method === null || (letter !== null && letter !== "A" && letter !== "B" && letter !== "C"))
    return "arguments_malformed";
  const date = readDate(value.value, state.zone());
  if (date === null) return "date_malformed";
  return {
    passage: at,
    kind: value.kind as DatedFactKind,
    value: date,
    method,
    grade: { scale: "capture", letter },
  };
}

/** Whether the passage of each date gives its day; `null` for one that is refused, and where that can't be told. An act
 *  asks it before its transaction, and begins again where a file gave way meanwhile. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
// canon:8ghvb1 — Undetermined is a first-class answer
export const daysInText = (
  state: TimeState,
  ctx: CallContext,
  dates: readonly (Pick<Given, "passage" | "value"> | string)[],
): Promise<readonly (boolean | null)[]> =>
  Promise.all(
    dates.map(async (one) =>
      typeof one === "string" || state.slots.days === null ? null : state.slots.days(ctx, one.passage, one.value),
    ),
  );

/** A dated fact's row as the contract's `DatedFact`, with what it was drawn for as the call may see it. */
const factOf = (row: Row, drawings: readonly Drawing[]): DatedFact => ({
  id: text(row.id) as DatedFactId,
  passage: json<CitedPassage>(row.passage),
  kind: text(row.kind) as DatedFactKind,
  value: { value: text(row.value), precision: text(row.precision) as DateTime["precision"], zone: text(row.zone) },
  method: text(row.earned_method ?? row.method),
  grade: gradeRead(row.earned ?? row.grade, { ...row, fact_author: row.author, fact_method: row.method }),
  inText: inTextOf(row),
  drawnFor: drawings.map((one) => one.for),
  ...uncheckedOf(row),
  ...staleOf(row),
});

/** One drawing of a dated fact: what it was drawn for, who drew it and when. */
export type Drawing = { readonly for: DrawnFor; readonly by: string; readonly at: string };

/** Each drawing of the dated facts of a document that the call may see, in the order drawn: one for a finding or a
 *  request it sees; one for a proposal taken up where that answers no request, or one the call sees, or the caller is
 *  who took it up, to whom the request was told with it; and one for a member who only asked, to that member alone. Who
 *  drew a date and when are part of what it was drawn for: they tell that somebody was looking. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function drawingsSeen(
  state: TimeState,
  ctx: CallContext,
  document: string,
  tx: Transaction | null = null,
): (fact: string) => readonly Drawing[] {
  const seen = new Map<string, Drawing[]>();
  const known = new Map<string, boolean>();
  const sees = (id: string): boolean => {
    const held = known.get(id) ?? state.sees(ctx, id);
    known.set(id, held);
    return held;
  };
  for (const row of rowsIn(
    state,
    tx,
    sql`SELECT d.fact, d.asked_by, d.proposal, d.member, d.author, d.made_at, p.id AS proposed, p.request, p.project FROM ${DRAWN_FOR} d LEFT JOIN ${PROPOSAL} p ON d.proposal = 1 AND p.id = d.asked_by WHERE d.document = ${document} ORDER BY d.write_order`,
  )) {
    const [asked, by] = [text(row.asked_by), text(row.author)];
    const proposal = Number(row.proposal) === 1;
    const member = Number(row.member) === 1;
    const told = proposal
      ? by === ctx.caller ||
        (row.proposed !== null &&
          (row.request === null || sees(text(row.request))) &&
          (row.project === null || seesProject(ctx, text(row.project))))
      : member
        ? by === ctx.caller
        : sees(asked);
    if (!told) continue;
    const drawnFor = proposal
      ? { proposal: asked as WorkProposalId }
      : member
        ? { member: asked as Actor }
        : { asked: asked as Id<string> };
    const fact = text(row.fact);
    seen.set(fact, [...(seen.get(fact) ?? []), { for: drawnFor, by, at: text(row.made_at) }]);
  }
  return (fact) => seen.get(fact) ?? [];
}

/** Whether something the call may see asked for the document: a bundle other than it whose standing edges include one
 *  to it, as a finding citing it holds; or a row, as a member's request to interpret a part of it is, which the record
 *  answers only as held and seen, so that it is of this document is the word of the package that draws the dates. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
function requests(state: TimeState, ctx: CallContext, request: string, document: string): boolean {
  if (request === document) return false;
  const held = heldAndVisible(state.record, ctx, request as Id<string>);
  if (held.ok && held.value.held === "row") return true;
  const read = readBundle(state.record, ctx, request as Id<string>);
  return read.ok && read.value.edges.some((edge) => edge.target === document && edge.status !== "severed");
}

/** Holds the dates the slice that reads documents drew from a document, for the member's request or finding it answers.
 *  A fact already held is answered, not held twice, and keeps this among what it was drawn for; it is no longer stale,
 *  and takes the letter given where it had none. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export async function recordDatedFactsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    readonly DatedFact[],
    "arguments_malformed" | "passage_unknown" | "date_malformed" | "document_not_requested" | CitationRefused,
    OffendingItems
  >
> {
  const args = parseRecordDatedFacts(given);
  if (!args.ok) return args;
  const document = idText(args.value.document);
  const request = idText(args.value.requestedBy);
  const list = boundedList(args.value.facts);
  if (document === null || request === null || list === null) return refuse("arguments_malformed");
  const unasked = () => {
    if (!state.captured(ctx, document)) return refuse("passage_unknown");
    return requests(state, ctx, request, document) ? null : refuse("document_not_requested");
  };
  const refused = unasked();
  if (refused !== null) return refused;
  const facts: AsGiven[] = [];
  for (const value of list) {
    const fact = givenFact(state, ctx, document, value, true);
    if (typeof fact === "string") return refuse(fact);
    facts.push(fact);
  }
  const judged = await mayCite(
    state,
    ctx,
    facts.map((fact) => fact.passage),
  );
  if (!judged.ok) return judged;
  const inText = await daysInText(state, ctx, facts);
  if (!judged.value.isOfNow()) return recordDatedFactsRun(state, ctx, given);
  // The document or the request may have gone while its passages were read.
  const gone = unasked();
  if (gone !== null) return gone;
  const held = facts.map((fact, i) => ({
    ...fact,
    unchecked: judged.value.bounds[i] ?? null,
    inText: inText[i] ?? null,
  }));
  return inTransaction(state, ctx, (tx) => {
    const ids = holdFacts(state, tx, ctx, document, { as: "asked", id: request }, held);
    for (const [i, fact] of held.entries()) readAgain(state, tx, ctx, ids[i] ?? "", fact);
    return accept(factsHeld(state, tx, ctx, document, ids));
  });
}

/** Holds a date as a member reads it in a document, drawn for the member who asks, with no letter (`gradeRead`). */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export async function askForDateRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    DatedFact,
    "arguments_malformed" | "not_a_member" | "passage_unknown" | "date_malformed" | CitationRefused,
    OffendingItems
  >
> {
  const args = parseAskForDate(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const at = passage(args.value.passage);
  if (at === null) return refuse("arguments_malformed");
  const { document } = at;
  if (!state.captured(ctx, document)) return refuse("passage_unknown");
  const judged = await mayCite(state, ctx, [at]);
  if (!judged.ok) return judged;
  const [inText = null] = await daysInText(state, ctx, [givenFact(state, ctx, document, args.value, false)]);
  if (!judged.value.isOfNow()) return askForDateRun(state, ctx, given);
  // The document may have gone while its passage was read.
  if (!state.captured(ctx, document)) return refuse("passage_unknown");
  const read = givenFact(state, ctx, document, args.value, false);
  if (typeof read === "string") return refuse(read);
  return inTransaction(state, ctx, (tx) => {
    const fact = { ...read, unchecked: judged.value.bounds[0] ?? null, inText };
    const ids = holdFacts(state, tx, ctx, document, { as: "member", id: ctx.caller }, [fact]);
    const [held] = factsHeld(state, tx, ctx, document, ids);
    if (held === undefined) throw new TypeError("time: a dated fact just held is not read back");
    return accept(held);
  });
}

/** Holds, in the transaction, the facts drawn from a document for what asked, each once; returns their ids in the order
 *  given. One held already stays as it is, its mark as stale too, since only a reading of its document gives it
 *  again; but whether its passage gives the day is as it was told last. The same date at the same place of a copy, once the file it was read in gave way, is another fact, so its id
 *  takes in from when that copy stands: a hold may keep the old one for years. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export function holdFacts(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  asked: AskedBy,
  facts: readonly Given[],
): readonly string[] {
  const since = state.fileSince(document);
  return facts.map((fact) => {
    const id = sha256(
      canonicalJson([
        document,
        fact.passage as unknown as JsonValue,
        fact.kind,
        plain(fact.value) as unknown as JsonValue,
        ...(since === null ? [] : [since]),
      ]),
    ).slice(0, 32);
    keepDrawnFor(state, tx, ctx, { id, document }, asked);
    // A text read anew since may tell what the one before didn't.
    if (fact.inText !== null)
      runIn(
        tx,
        sql`INSERT INTO ${IN_TEXT} (fact, document, in_text) VALUES (${id}, ${document}, ${Number(fact.inText)}) ON CONFLICT (fact) DO UPDATE SET in_text = excluded.in_text`,
      );
    if (runIn(tx, sql`SELECT 1 AS held FROM ${DATED_FACT} WHERE id = ${id}`).length > 0) return id;
    must(
      append(tx, DATED_FACT, {
        id,
        document,
        passage: canonicalJson(fact.passage as unknown as JsonValue),
        kind: fact.kind,
        value: fact.value.value,
        precision: fact.value.precision,
        zone: fact.value.zone,
        method: fact.method,
        grade: canonicalJson(fact.grade as unknown as JsonValue),
        unchecked: heldBound(fact.unchecked),
        author: ctx.caller,
        made_at: state.readAt(document),
      }),
      "a dated fact",
    );
    return id;
  });
}

/** Takes a held fact as a reading of its document gives it again: it is no longer stale, and where it was given
 *  no letter yet it takes the one given, with how it was read, as does every attestation resting on it. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
function readAgain(state: TimeState, tx: Transaction, ctx: CallContext, id: string, fact: Given): void {
  runIn(tx, sql`DELETE FROM ${STALE} WHERE fact = ${id}`);
  if (fact.grade.letter === null) return;
  const [held] = runIn(
    tx,
    sql`SELECT f.document, coalesce(g.grade, f.grade) AS grade FROM ${DATED_FACT} f LEFT JOIN ${EARNED} g ON g.fact = f.id WHERE f.id = ${id}`,
  );
  if (held === undefined || json<Grade>(held.grade).letter !== null) return;
  const grade = canonicalJson(fact.grade as unknown as JsonValue);
  must(
    append(tx, EARNED, {
      fact: id,
      document: text(held.document),
      grade,
      method: fact.method,
      author: ctx.caller,
      made_at: state.now(),
    }),
    "a dated fact's grade",
  );
  runIn(tx, sql`UPDATE ${ATTESTATION} SET grade = ${grade} WHERE dated_fact = ${id}`);
}

/** The document's dated facts of the ids given, each once in that order, as the transaction leaves them. */
function factsHeld(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  ids: readonly string[],
): readonly DatedFact[] {
  const held = runIn(
    tx,
    sql`SELECT f.*, g.grade AS earned, g.method AS earned_method, s.marked_at AS stale, i.in_text FROM ${DATED_FACT} f LEFT JOIN ${EARNED} g ON g.fact = f.id LEFT JOIN ${STALE} s ON s.fact = f.id LEFT JOIN ${IN_TEXT} i ON i.fact = f.id WHERE f.id IN (SELECT value FROM json_each(${canonicalJson(ids)}))`,
  );
  const drawn = drawingsSeen(state, ctx, document, tx);
  const byId = new Map(held.map((row) => [text(row.id), factOf(row, drawn(text(row.id)))]));
  return [...new Set(ids)].flatMap((id) => byId.get(id) ?? []);
}

/** Marks as stale the dated facts named that the document holds and a new reading no longer gives. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export async function markStaleRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<{ readonly document: Id<string>; readonly marked: number }, "arguments_malformed" | "passage_unknown">
> {
  const args = parseMarkStale(given);
  if (!args.ok) return args;
  const document = idText(args.value.document);
  const facts = boundedList(args.value.facts);
  if (document === null || facts === null || !facts.every((one) => typeof one === "string"))
    return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("passage_unknown");
  const held = state.standing(
    state.rows(
      sql`SELECT id, document, made_at FROM ${DATED_FACT} WHERE document = ${document} AND id IN (SELECT value FROM json_each(${canonicalJson(facts as readonly string[])}))`,
    ),
  );
  return inTransaction(state, ctx, (tx) => {
    let marked = 0;
    for (const { id } of held)
      marked += runIn(
        tx,
        sql`INSERT INTO ${STALE} (fact, document, marked_at) VALUES (${text(id)}, ${document}, ${state.now()}) ON CONFLICT DO NOTHING RETURNING fact`,
      ).length;
    return accept({ document: document as Id<string>, marked });
  });
}

/** What a dated fact is drawn for: a request, a finding or an event of the record, a proposal taken up, or the member
 *  who only asks, by its id or theirs. */
export type AskedBy = { readonly as: "asked" | "proposal" | "member"; readonly id: string };

/** Keeps what a dated fact was drawn for, once. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export function keepDrawnFor(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  fact: { readonly id: string; readonly document: string },
  asked: AskedBy,
): void {
  const held = sql`SELECT 1 AS held FROM ${DRAWN_FOR} WHERE fact = ${fact.id} AND asked_by = ${asked.id}`;
  if (runIn(tx, held).length > 0) return;
  const row = {
    fact: fact.id,
    document: fact.document,
    asked_by: asked.id,
    proposal: asked.as === "proposal" ? 1 : 0,
    member: asked.as === "member" ? 1 : 0,
    author: ctx.caller,
    made_at: state.now(),
  };
  must(append(tx, DRAWN_FOR, row), "what a dated fact was drawn for");
}

/** A document's dated facts, in the order drawn, where the call may see the document, each with what it was drawn for
 *  that the call may see. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export async function datedFactsForRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<readonly DatedFact[], "arguments_malformed" | "passage_unknown", OffendingItems>> {
  const args = parseDocumentArgs(given);
  if (!args.ok) return args;
  const document = idText(args.value.document);
  if (document === null) return refuse("arguments_malformed");
  if (!state.sees(ctx, document)) return refuse("passage_unknown");
  const drawn = drawingsSeen(state, ctx, document);
  return accept(
    state
      .standing(
        state.rows(
          sql`SELECT f.*, g.grade AS earned, g.method AS earned_method, s.marked_at AS stale, i.in_text FROM ${DATED_FACT} f LEFT JOIN ${EARNED} g ON g.fact = f.id LEFT JOIN ${STALE} s ON s.fact = f.id LEFT JOIN ${IN_TEXT} i ON i.fact = f.id WHERE f.document = ${document} ORDER BY f.write_order`,
        ),
      )
      .map((row) => factOf(row, drawn(text(row.id)))),
  );
}

/** What the call is told went from a document's dates, where it may see the document. */
// canon:tnxf4b — The removal of cited material is never silent
export async function datesRemovedRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<readonly RemovedNote[], "arguments_malformed" | "passage_unknown", OffendingItems>> {
  const args = parseDatesRemoved(given);
  if (!args.ok) return args;
  const document = idText(args.value.document);
  if (document === null) return refuse("arguments_malformed");
  return state.sees(ctx, document) ? accept(datesRemovedOf(state, ctx, document)) : refuse("passage_unknown");
}

/** One dated fact by its id, as the call may see it, or `null`. */
export function datedFactOfRun(state: TimeState, ctx: CallContext, id: DatedFactId): DatedFact | null {
  const [row] = state.rows(
    sql`SELECT f.*, g.grade AS earned, g.method AS earned_method, s.marked_at AS stale, i.in_text FROM ${DATED_FACT} f LEFT JOIN ${EARNED} g ON g.fact = f.id LEFT JOIN ${STALE} s ON s.fact = f.id LEFT JOIN ${IN_TEXT} i ON i.fact = f.id WHERE f.id = ${id}`,
  );
  if (row === undefined || !state.sees(ctx, text(row.document))) return null;
  if (state.wentBefore(text(row.document), row.made_at)) return null;
  return factOf(row, drawingsSeen(state, ctx, text(row.document))(text(row.id)));
}

/** The kinds of date that say when a document was made or given out. The others say what it is about, when it takes
 *  effect, when somebody got it or when it was filed: a paper may be filed long after it was made. */
// canon:gfac3f — A dated fact is one of a closed list of kinds
const MADE: readonly DatedFactKind[] = ["adopted", "signed", "entered", "issued", "published", "edited"];

/** Those of them that a day may be told by as the document's own, and not as one on which it was changed; of several that
 *  give one day the first is named. */
const OWN: readonly DatedFactKind[] = MADE.filter((kind) => kind !== "edited");

type DateMade = { readonly kind: DatedFactKind; readonly value: DateTime };

/** The dates of their making that the documents given state, by the document, but those marked stale and those that
 *  their passage was found not to give: none for one
 *  that states none or that the call may not see. They are read once, in one statement. Or the dates of other `kinds`;
 *  with `isInText` those alone that their passage was found to give. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function datesMade(
  state: TimeState,
  ctx: CallContext,
  documents: readonly DocumentId[],
  { kinds, isInText }: { readonly kinds: readonly DatedFactKind[]; readonly isInText: boolean } = {
    kinds: MADE,
    isInText: false,
  },
): ReadonlyMap<string, readonly DateMade[]> {
  const seen = [...new Set(documents)].filter((document) => state.sees(ctx, document));
  const madeOn = new Map<string, readonly DateMade[]>();
  const stated = state.rows(
    sql`SELECT f.document, f.made_at, f.kind, f.value, f.precision, f.zone FROM ${DATED_FACT} f WHERE f.document IN (SELECT value FROM json_each(${canonicalJson(seen)})) AND f.kind IN (SELECT value FROM json_each(${canonicalJson(kinds)})) AND NOT EXISTS (SELECT 1 FROM ${STALE} s WHERE s.fact = f.id) AND NOT EXISTS (SELECT 1 FROM ${IN_TEXT} i WHERE i.fact = f.id AND i.in_text = 0) AND (${Number(isInText)} = 0 OR EXISTS (SELECT 1 FROM ${IN_TEXT} i WHERE i.fact = f.id AND i.in_text = 1))`,
  );
  for (const row of state.standing(stated)) {
    const value = {
      value: text(row.value),
      precision: text(row.precision) as DateTime["precision"],
      zone: text(row.zone),
    };
    const dates = madeOn.get(text(row.document)) ?? [];
    madeOn.set(text(row.document), [...dates, { kind: text(row.kind) as DatedFactKind, value }]);
  }
  return madeOn;
}

/** The one day on which each document given was made or given out, by those dates. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export function ownDaysRun(
  state: TimeState,
  ctx: CallContext,
  documents: readonly DocumentId[],
): readonly (string | null)[] {
  const madeOn = datesMade(state, ctx, documents);
  return documents.map((document) => {
    const [day, ...others] = new Set((madeOn.get(document) ?? []).map(({ value }) => dayNamed(value)));
    return day === undefined || others.length > 0 ? null : day;
  });
}

/** The one day that each document given may be told by, with the kind of date that gives it. A meeting's is none of the
 *  document's own, so that it counts only where the document states no such date, and by its kind. A day that a reader
 *  `found` in a document counts as one more date that its text gives. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
// canon:8ghvb1 — Undetermined is a first-class answer
export function daysStatedRun(
  state: TimeState,
  ctx: CallContext,
  documents: readonly DocumentId[],
  found: readonly ({ readonly kind: DatedFactKind; readonly day: string } | null)[] = [],
): readonly ({ readonly kind: DatedFactKind; readonly day: string } | null)[] {
  const kinds: readonly DatedFactKind[] = [...OWN, "meeting"];
  const stated = datesMade(state, ctx, documents, { kinds, isInText: true });
  return documents.map((document, n) => {
    const held = (stated.get(document) ?? []).map(({ kind, value }) => ({ kind, day: dayNamed(value) }));
    const one = found[n] ?? null;
    const all = one !== null && kinds.includes(one.kind) && state.sees(ctx, document) ? [...held, one] : held;
    const own = all.filter(({ kind }) => kind !== "meeting");
    const dates = own.length === 0 ? all : own;
    const kind = kinds.find((given) => dates.some((date) => date.kind === given));
    const [day = null, ...others] = new Set(dates.map((date) => date.day));
    return kind === undefined || day === null || others.length > 0 ? null : { kind, day };
  });
}

/** How any two of the documents given stand in order by the dates both state of their making, kind by kind, a member's
 *  date standing in, of no kind, for one that states none. Their dates are read once, however many pairs are then asked
 *  about. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function statedOrderRun(
  state: TimeState,
  ctx: CallContext,
  documents: readonly DocumentId[],
): (first: DocumentId | DocumentDated, second: DocumentId | DocumentDated) => "earlier" | "later" | "undetermined" {
  const madeOn = datesMade(state, ctx, documents);
  const asked = new Set<string>(documents);
  const datesOf = (
    side: DocumentId | DocumentDated,
  ): readonly { readonly kind: string | null; readonly value: DateTime }[] => {
    const { document, byMember } = typeof side === "string" ? { document: side, byMember: null } : side;
    const stated = madeOn.get(document);
    if (stated !== undefined) return stated;
    // Of a document that wasn't asked about, it isn't known whether it states a date.
    return byMember === null || !asked.has(document) ? [] : [{ kind: null, value: byMember }];
  };
  const order = orderOfMany();
  return (first, second) => {
    const others = datesOf(second);
    const orders = new Set(
      datesOf(first).flatMap(({ kind, value }) =>
        others
          .filter((other) => kind === null || other.kind === null || other.kind === kind)
          .map((other) => order(value, other.value)),
      ),
    );
    const [one] = orders;
    if (orders.size !== 1 || one === undefined || one === "undetermined") return "undetermined";
    return one === "before" ? "earlier" : "later";
  };
}
