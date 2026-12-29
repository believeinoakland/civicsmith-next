// What the record holds of a document: what is told of it without a sight and under one, its use, its content's hash,
// how its source stands, and its weighing.
import { whyOutOfUse } from "@civicsmith/intake-captured-files";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { cascade, heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArrivalRow, arrivalRows, notesOf } from "./arrivals.ts";
import { WORDS_MAX } from "./declare.ts";
import { COPY_TYPE, gaveWay } from "./giving-way.ts";
import { arrivalsSeen, noteOf } from "./grade.ts";
import {
  documentRow,
  Hold,
  limitOf,
  nextOf,
  notAway,
  putChanged,
  putDue,
  runIn,
  State,
  seesDocument,
  stateOf,
} from "./state.ts";
import { COURSE, DOCUMENT, SOURCE_TOLD } from "./tables.ts";
import { accept, isWords, refuse, textOrNull } from "./values.ts";
import { saidOf } from "./ways.ts";

const MANY = 200;
const held = (documents: readonly Id<string>[]): readonly Id<string>[] => {
  if (documents.length > MANY) throw new TypeError(`capture: more than ${MANY} documents were asked about at once`);
  return documents;
};

/** What a document is called and where it is from, by its arrivals: the first name it came with, and the first address
 *  that stands whole, or else the first that was cut back, which names no one document. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function calledBy(arrivals: readonly ArrivalRow[]) {
  const addressed = arrivals.filter(({ address }) => address !== null);
  const of = addressed.find(({ cut }) => !cut) ?? addressed[0];
  return {
    name: arrivals.find(({ name }) => name !== null)?.name ?? null,
    address: of?.address ?? null,
    addressCut: of?.cut ?? false,
  };
}
/** When a document came in, which its first arrival says. */
const enteredAt = (arrivals: readonly ArrivalRow[]): Instant => {
  const [first] = arrivals;
  if (first === undefined) throw new TypeError("capture: the document has no arrival");
  return first.at;
};

export const documentFacts: typeof C.documentFacts = (capturing, documents) => {
  const state = State.of(capturing);
  return held(documents).map((asked) => {
    if (documentRow(state, asked) === null) return null;
    const document = asked as C.InformationId;
    const arrivals = arrivalRows(state, document);
    return {
      document,
      ...calledBy(arrivals),
      state: stateOf(state, document),
      entered: enteredAt(arrivals),
      limitedTo: limitOf(state, document),
    };
  });
};

// ---- use ----

/** Why a document the call sees is out of use, `null` where it is in use; `undefined` for one it may not see. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function heldFrom(state: State, ctx: CallContext, document: string): C.HeldFrom | null | undefined {
  if (documentRow(state, document) === null) return undefined;
  const seen = heldAndVisible(state.given.record, ctx, document as Id<string>);
  if (!seen.ok || seen.value.held !== "bundle") return undefined;
  return seen.value.inUse ? null : (seen.value.heldFor ?? "uses_unreadable");
}

// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
export const outOfUseSince: typeof C.outOfUseSince = (capturing, ctx, document) => {
  const state = State.of(capturing);
  const why = heldFrom(state, ctx, document);
  if (why === undefined) return refuse("document_unknown");
  if (why === null || why === "uses_unreadable") return accept(null);
  // One that went out of use a moment ago, and of which that is not told here yet, is out from now.
  return accept((textOrNull(documentRow(state, document)?.out_since) as Instant | null) ?? state.instant());
};

// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const useJudged: typeof C.useJudged = (capturing, documents) => {
  const state = State.of(capturing);
  state.transact(null, (tx) => {
    for (const document of new Set(documents)) {
      const capture = textOrNull(documentRow(state, document)?.capture);
      if (capture === null) continue;
      // The record answers only a call, and there is none here: the files' own reader, which is the same one, is asked.
      const why = whyOutOfUse(state.given.fileHold, document, capture as Sha256Hex);
      if (why === null) runIn(tx, sql`UPDATE ${DOCUMENT} SET out_since = NULL WHERE document = ${document}`);
      else if (why !== "uses_unreadable")
        runIn(
          tx,
          sql`UPDATE ${DOCUMENT} SET out_since = ${state.instant()} WHERE document = ${document} AND out_since IS NULL`,
        );
      putDue(tx, document);
    }
    return accept(true);
  });
};

// ---- what is stated of a document held ----

// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export const stateContentHash: typeof C.stateContentHash = (capturing, open, ctx, document, hash) => {
  const state = State.of(capturing);
  notAway(ctx);
  const why = heldFrom(state, ctx, document);
  if (why === undefined) return refuse("document_unknown");
  if (why !== null) return refuse("document_not_in_use");
  runIn(
    state.join(open),
    sql`UPDATE ${DOCUMENT} SET content_of = ${hash.of}, content_digest = ${hash.digest} WHERE document = ${document}`,
  );
  return accept(true);
};

type SourceFound = Parameters<typeof C.recordSourceStatus>[6];

/** Who told a change or a removal of a document's source, and when the source showed it to each. */
const tellings = (tx: Transaction, document: string, told: string, over: 0 | 1) =>
  runIn(
    tx,
    sql`SELECT teller, found_at FROM ${SOURCE_TOLD} WHERE document = ${document} AND told = ${told} AND is_over <= ${over}`,
  );

/** Whether what a call found is another change or removal than the same one found at an instant. */
const isAnewSince = (found: SourceFound, last: unknown): boolean => found?.isAnew?.(String(last) as Instant) === true;

/** Whether a change or a removal that a call tells of was told already, by another package and not by this one, whose
 *  second is another by its own account; and keeps that it was told. */
function wasTold(
  tx: Transaction,
  document: string,
  { told, isOver, now }: { readonly told: string; readonly isOver: boolean; readonly now: Instant },
  found: SourceFound,
): boolean {
  const over = isOver ? 1 : 0;
  const by = tellings(tx, document, told, over);
  const teller = found?.by ?? "";
  const isKnown =
    teller !== "" && !by.some((one) => one.teller === teller) && by.some((one) => !isAnewSince(found, one.found_at));
  if (!isKnown)
    runIn(tx, sql`DELETE FROM ${SOURCE_TOLD} WHERE document = ${document} AND told = ${told} AND is_over = ${over}`);
  runIn(
    tx,
    sql`INSERT INTO ${SOURCE_TOLD} (document, told, teller, is_over, found_at) VALUES (${document}, ${told}, ${teller}, ${over}, ${found?.at ?? now})`,
  );
  return isKnown;
}

// canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export const recordSourceStatus: typeof C.recordSourceStatus = (
  capturing,
  open,
  ctx,
  document,
  status,
  only,
  found,
) => {
  const state = State.of(capturing);
  notAway(ctx);
  const row = documentRow(state, document);
  if (row === null || !seesDocument(state, ctx, document)) return refuse("document_unknown");
  const tx = state.join(open);
  const now = state.instant();
  const version = status === "modified" && found?.served !== undefined ? sha256(found.served) : null;
  const told = status === "removed" ? status : version;
  // A call that only flags tells of something older than how the source stands, which therefore ends nothing.
  if (only !== "flag") {
    const stood = told === null ? [] : tellings(tx, document, told, 0).map((one) => one.found_at);
    const isSame =
      status === row.source_status &&
      (status !== "modified" || (version !== null && version === row.source_served)) &&
      (stood.length === 0 ? [row.source_at] : stood).some((last) => !isAnewSince(found, last));
    runIn(
      tx,
      sql`UPDATE ${DOCUMENT} SET source_status = ${status}, source_at = ${now}, source_since = ${isSame ? textOrNull(row.source_since) : now}, source_served = ${version} WHERE document = ${document}`,
    );
    // What it is told to do now ends what was told otherwise. A shell shows nothing of either.
    if (status !== "unwatchable")
      runIn(
        tx,
        sql`DELETE FROM ${SOURCE_TOLD} WHERE document = ${document} AND (${status} = 'unchanged' OR (told = 'removed') <> (${status} = 'removed'))`,
      );
    putChanged(tx, document);
  }
  if (only === "status" || (status !== "modified" && status !== "removed")) return accept({ flagged: [] });
  // One that only flags is over by now, but for a version since which the source showed no more than a shell.
  const isOver = only === "flag" && (status === "removed" || row.source_status !== "unwatchable");
  if (told !== null && wasTold(tx, document, { told, isOver, now }, found)) return accept({ flagged: [] });
  const reached = cascade(state.given.record, tx, ctx, { cause: "source_status", source: document });
  if (!reached.ok) throw new TypeError(`capture: a document was no source of an event (${reached.code})`);
  return accept({ flagged: reached.value.flagged });
};

// ---- its weighing ----

/** The weighing a document carries: the last it was given, or a supporting fact by nobody. */
// canon:rwrmga — Every submission carries its classification and its criticality
function weighingOf(state: State, document: string): C.WeighingHeld {
  const [row] = state.rows(
    sql`SELECT classification, criticality, by_actor FROM ${COURSE} WHERE document = ${document} AND classification IS NOT NULL ORDER BY n DESC LIMIT 1`,
  );
  if (row === undefined) return { classification: "fact", criticality: "supporting", by: null };
  return {
    classification: String(row.classification) as C.Classification,
    criticality: String(row.criticality) as C.Criticality,
    by: textOrNull(row.by_actor) as Actor | null,
  };
}
// canon:yyjr09 — Classify material as fact, analysis or judgment
export async function weighRun(
  state: State,
  ctx: CallContext,
  { document, weighing, reason }: { readonly document: string; readonly weighing: C.Weighing; readonly reason: string },
) {
  return state.transact(ctx, (tx) => {
    if (ctx.class !== "interface" || ctx.session === null || ctx.away) return refuse("not_a_session");
    if (!state.given.contribute(ctx)) return refuse("capability_missing");
    if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const isOwn = saidOf(state, ctx, document, reason) !== null;
    if (!isWords(reason, WORDS_MAX) || beginsWithAddress(reason) || isOwn) return refuse("words_malformed");
    runIn(
      tx,
      sql`INSERT INTO ${COURSE} (n, document, did, at, by_actor, reason, classification, criticality) VALUES (${nextOf(tx, COURSE)}, ${document}, 'weighed', ${state.instant()}, ${ctx.caller}, ${reason}, ${weighing.classification}, ${weighing.criticality})`,
    );
    return accept({ document: document as C.InformationId, weighing: weighingOf(state, document) });
  });
}

// ---- all of it, for a call ----

/** The document an arrival by one way came of, the first that the call may see. */
const cameOf = (
  state: State,
  ctx: CallContext,
  arrivals: readonly ArrivalRow[],
  came: ArrivalRow["came"],
): C.InformationId | null =>
  arrivals.find((one) => one.came === came && one.from !== null && seesDocument(state, ctx, one.from))?.from ?? null;

function seenBy(state: State, ctx: CallContext, asked: Id<string>): C.DocumentSeen | null {
  const why = heldFrom(state, ctx, asked);
  const row = documentRow(state, asked);
  if (why === undefined || row === null) return null;
  const document = asked as C.InformationId;
  const arrivals = arrivalsSeen(state, ctx, document);
  const notes = notesOf(state, document);
  const limited = limitOf(state, document);
  const { projects } = ctx.sight;
  const redactedFrom = cameOf(state, ctx, arrivals, "redacted");
  const called = calledBy(arrivals);
  const status = textOrNull(row.source_status) as C.SourceStatus["status"] | null;
  return {
    document,
    capture: textOrNull(row.capture) as Sha256Hex | null,
    bytes: row.bytes === null ? null : Number(row.bytes),
    uncaptured: textOrNull(row.uncaptured),
    ...called,
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
    name: called.name ?? (redactedFrom === null ? null : calledBy(arrivalsSeen(state, ctx, redactedFrom)).name),
    mediaType: gaveWay(state, document)
      ? COPY_TYPE
      : (arrivals.find(({ mediaType }) => mediaType !== null)?.mediaType ?? null),
    note: arrivals.map(({ arrival }) => notes.get(arrival)).find((words) => words !== undefined) ?? null,
    entered: enteredAt(arrivalRows(state, document)),
    state: stateOf(state, document),
    weighing: weighingOf(state, document),
    grade: noteOf(state, ctx, document),
    source:
      status === null
        ? null
        : { status, at: String(row.source_at) as Instant, since: String(row.source_since) as Instant },
    heldFrom: why,
    limitedTo: limited === null || projects === "all" ? limited : limited.filter((one) => projects.includes(one)),
    cutFrom: cameOf(state, ctx, arrivals, "unpacked"),
    servedWith: cameOf(state, ctx, arrivals, "with_page"),
    redactedFrom,
    redacted: arrivals.find(({ copy }) => copy !== null)?.copy ?? null,
  };
}
export const documentsSeen: typeof C.documentsSeen = (hold, ctx, documents) => {
  const state = Hold.of(hold);
  return held(documents).map((document) => seenBy(state, ctx, document));
};
