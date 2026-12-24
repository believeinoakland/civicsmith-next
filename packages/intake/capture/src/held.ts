// Every read of what the record holds of a document, for a call and, with no sight, for the packages that index them.
import { compareInstants, type Instant, parseInstant, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { readBundle } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { asideOf, weighingOf } from "./acts.ts";
import { normOf } from "./address.ts";
import { entriesHolding, filesCut, filesLeft } from "./archives.ts";
import { repeatedOf, repeatedWhole, repeating } from "./derive.ts";
import { gradeNote } from "./grade.ts";
import { arrivalId } from "./ids.ts";
import { ITSELF } from "./names.ts";
import { completeness, isLack, outstanding } from "./parts.ts";
import { rowOf, sqlOf } from "./rows.ts";
import {
  arrivalRows,
  docRow,
  documentAddress,
  documentStanding,
  inUse,
  limitsOf,
  purposeRows,
  purposeTold,
  seenDoc,
  seesProject,
  seesQuestion,
  servingsOf,
} from "./sight.ts";
import { contestedOf } from "./slots.ts";
import { inBatches, latestAct, page, type Run, type Standing, State } from "./state.ts";
import {
  ACT,
  ARRIVAL,
  ARRIVAL_GONE,
  type ArrivalRow,
  CHANGED,
  COPY_TOLD,
  DOCUMENT,
  type DocRow,
  PART,
  PURPOSE,
  REDACTION,
} from "./tables.ts";
import { accept, limitOf, must, refuse, SET_MAX } from "./values.ts";

// ---- one document ----

export const heldDocumentStanding: Standing<typeof C.heldDocument> = (state, ctx, target) =>
  seenDoc(state, ctx, target) === null ? [{ code: "document_unknown" }] : [];
export const heldDocumentRun: Run<typeof C.heldDocument> = async (state, ctx, { document }) => {
  const row = seenDoc(state, ctx, document);
  return row === null ? refuse("document_unknown") : accept(heldFrom(state, ctx, row));
};
export const heldDocuments: typeof C.heldDocuments = (capturing, ctx, documents) => {
  const state = State.of(capturing);
  return bounded(documents).map((document) => {
    const row = seenDoc(state, ctx, document);
    return row === null ? null : heldFrom(state, ctx, row);
  });
};
function bounded<T>(documents: readonly T[]): readonly T[] {
  if (documents.length > SET_MAX) throw new RangeError("capture: more documents were asked about than one read takes");
  return documents;
}

/** A document the call sees, as `heldDocument` answers it, from its row. */
export function heldFrom(state: State, ctx: CallContext, row: DocRow): C.HeldDocument {
  const { document } = row;
  const view = must(readBundle(state.given.record, ctx, document), "a document the call sees");
  const arrivals = arrivalRows(state, document);
  const named = documentAddress(arrivals);
  // A document may have been cut from several archives, or made from several originals: the first the call may see.
  const from = (came: ArrivalRow["came"]) => {
    for (const one of arrivals) {
      if (one.came !== came || one.from_document === null || one.from_document === document) continue;
      const source = seenDoc(state, ctx, one.from_document);
      if (source !== null) return source.document;
    }
    return null;
  };
  return {
    document,
    capture: row.capture,
    bytes: row.bytes,
    uncaptured: row.uncaptured,
    name: nameOf(row),
    mediaType: row.media_type,
    note: row.note,
    address: named?.address ?? null,
    addressCut: named?.cut ?? false,
    entered: row.entered,
    state: view.state as string as C.InformationState,
    setAside: asideOf(state, document),
    weighing: weighingOf(state, document),
    grade: gradeNote(state, ctx, document),
    page: completeness(state, document),
    source:
      row.source_status === null || row.source_at === null ? null : { status: row.source_status, at: row.source_at },
    heldFrom: inUse(state, ctx, document),
    limitedTo: view.restrictedTo,
    cutFrom: from("unpacked"),
    servedWith: from("with_page"),
    redactedFrom: from("redacted"),
    redacted: redactedAs(state, document),
    repeats: repeatedOf(state, ctx, document),
    repeatedBy: repeating(state, ctx, document).length,
  };
}
/** A source cited by words alone goes by them. */
const nameOf = (row: DocRow): string | null => row.name ?? row.cited_words;
function redactedAs(state: State, document: C.InformationId): C.HeldDocument["redacted"] {
  const [row] = state.rows(sql`SELECT * FROM ${COPY_TOLD} WHERE document = ${document}`);
  if (row === undefined) return null;
  const { withheld, made, left_out } = rowOf(COPY_TOLD, row);
  return { withheld: withheld.map((one) => ({ class: one.class, reason: one.reason })), made, leftOut: left_out };
}
/** Whether only part of a page is held: some of it is still to come, or it lacks a part that was the document's own. It
 *  is the one judgment of it, for a release and for what a member is told alike. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export const isPartial = (whole: C.Completeness): boolean =>
  whole.outstanding > 0 || whole.partsNotHeld.some(({ why, count }) => count > 0 && isLack(why));

/** How much is still to come of a document: parts of a page, and files of an archive. */
export const leftOf = (state: State, document: C.InformationId): number =>
  outstanding(state, document) + filesLeft(state, document);

/** The state of a held document, with no sight applied; `null` for one that is not held. The record answers a state only
 *  under a call's sight, so it is read here from the acts that changed it, each written with the change. */
// canon:d44hbf — An information item's states
export function stateOf(state: State, document: C.InformationId): C.InformationState | null {
  if (docRow(state, document) === null) return null;
  const last = latestAct(state, document, "released", "retired");
  return last === null ? "collected" : last.act === "released" ? "verified" : "retired";
}

// ---- its observations and fetches ----

export const observationsOfStanding: Standing<typeof C.observationsOf> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "sight") as readonly { readonly code: "document_unknown" }[];
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
export const observationsOfRun: Run<typeof C.observationsOf> = async (state, ctx, { document, after, limit }) => {
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  const read = (from: number | null, most: number) =>
    state
      .rows(
        sql`SELECT * FROM ${ARRIVAL} WHERE document = ${row.document} AND first = 0
            AND (${from} IS NULL OR n < ${from}) ORDER BY n DESC LIMIT ${most}`,
      )
      .map((one) => rowOf(ARRIVAL, one));
  const see = ({ at, route, note, confirmed }: ArrivalRow): C.ObservationNoted | null =>
    route === null || confirmed === null ? null : { at, route, note, confirmed };
  return page(state, `observations ${row.document}`, after, limit, read, see, (one) => one.n);
};

// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
export const transportOf: typeof C.transportOf = (capturing, ctx, document) => {
  const state = State.of(capturing);
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  return accept(
    arrivalRows(state, row.document).flatMap((one) => (one.receipt_at !== null ? (one.transport ?? []) : [])),
  );
};

// canon:d5fzkw — Source and disclosure
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const arrivalsOf: typeof C.arrivalsOf = (capturing, document) =>
  arrivalRows(State.of(capturing), document).map(arrivedAs);
const arrivedAs = (one: ArrivalRow): C.Arrived => ({
  arrival: one.arrival,
  at: one.at,
  by: one.by_actor,
  came: one.came,
  from: one.from_document,
  signedIn: one.signed_in,
});
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:dcw5xt — An id carries no count and is never issued again
// canon:d5fzkw — Source and disclosure
export const arrivalNamed: typeof C.arrivalNamed = (capturing, asked) => {
  const state = State.of(capturing);
  const id = arrivalId(asked);
  if (id === null) return null;
  const [row] = state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE arrival = ${id}`);
  if (row !== undefined) {
    const held = rowOf(ARRIVAL, row);
    return { document: held.document, arrived: arrivedAs(held) };
  }
  const [gone] = state.rows(sql`SELECT * FROM ${ARRIVAL_GONE} WHERE arrival = ${id}`);
  return gone === undefined ? null : { document: rowOf(ARRIVAL_GONE, gone).document, arrived: null };
};

// ---- what is told with no sight ----

export const documentFacts: typeof C.documentFacts = (capturing, documents) => {
  const state = State.of(capturing);
  return bounded(documents).map((asked): C.DocumentFacts | null => {
    const row = docRow(state, asked);
    if (row === null) return null;
    const { document, entered } = row;
    const named = documentAddress(arrivalRows(state, document));
    return {
      document,
      name: nameOf(row),
      address: named?.address ?? null,
      addressCut: named?.cut ?? false,
      state: stateOf(state, document) ?? "collected",
      setAside: asideOf(state, document) !== null,
      entered,
      // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
      limitedTo: limitsOf(state, document),
    };
  });
};

// canon:g38qjw — The change feed is emitted from the first version
export const factsChanged: typeof C.factsChanged = (capturing, after, limit) => {
  const changed = State.of(capturing)
    .rows(sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit)}`)
    .map((row) => rowOf(CHANGED, row))
    .map(({ position, document }) => ({ position, document }));
  return { changed, next: changed.at(-1)?.position ?? after };
};

// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
export const stillWaiting: typeof C.stillWaiting = (capturing, documents) => {
  const state = State.of(capturing);
  const asked = [...new Set(bounded(documents))].flatMap((one) => docRow(state, one)?.document ?? []);
  try {
    return asked.filter(
      (one) =>
        stateOf(state, one) === "collected" && asideOf(state, one) === null && repeatedWhole(state, one) === null,
    ).length;
  } catch {
    return null;
  }
};

export const broughtByMember: typeof C.broughtByMember = (capturing, address, since) => {
  const state = State.of(capturing);
  const from = must(parseInstant(since), "an instant");
  const norm = normOf(address);
  if (norm === null) return false;
  return arrivalsAt(state, norm).some((one) => one.own_act && compareInstants(one.asked ?? one.at, from) >= 0);
};
/** The arrivals that give an address as it stands, by what addresses are compared by. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const arrivalsAt = (state: State, norm: string): readonly ArrivalRow[] =>
  state
    .rows(sql`SELECT * FROM ${ARRIVAL} WHERE address_norm = ${norm} AND cut = 0 ORDER BY n`)
    .map((row) => rowOf(ARRIVAL, row));

/** Every document that holds these bytes, and as what: its own capture, a file inside it, a part of its page, or a
 *  redacted copy of it that waits for approval. No sight is applied. */
export const holdersOfBytes = (
  state: State,
  digest: Sha256Hex,
): readonly { readonly document: C.InformationId; readonly as: "capture" | "entry" | "part" | "waiting_copy" }[] => {
  const named = (rows: readonly Row[]) => rows.map((row) => String(row.document) as C.InformationId);
  const held = named(state.rows(sql`SELECT document FROM ${DOCUMENT} WHERE capture = ${digest} ORDER BY n`));
  const pages = named(state.rows(sql`SELECT DISTINCT document FROM ${PART} WHERE capture = ${digest}`));
  const copies = named(state.rows(sql`SELECT DISTINCT document FROM ${REDACTION} WHERE copy = ${digest}`));
  return [
    ...held.map((document) => ({ document, as: "capture" as const })),
    ...entriesHolding(state, digest).map((document) => ({ document, as: "entry" as const })),
    ...pages.map((document) => ({ document, as: "part" as const })),
    ...copies.map((document) => ({ document, as: "waiting_copy" as const })),
  ];
};

// ---- the versions of an address ----

/** A document as a version: what `AddressVersion` says of it but the repeat, which is asked under a call. */
type Version = Pick<C.AddressVersion, "at" | "last" | "by" | "cut"> & { readonly row: DocRow };
const moment = (a: { readonly last: Instant }, b: { readonly last: Instant }) => compareInstants(a.last, b.last);

/** A document by the arrivals that count, those at one address, or all of them for one found by its bytes. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
function versionOf(row: DocRow, arrivals: readonly ArrivalRow[]): Version {
  const named = arrivals.filter((one) => one.address !== null);
  const whole = named.filter((one) => !one.cut);
  const cut = named.length > 0 && whole.length === 0;
  const counted = cut ? named : whole;
  const served = servingsOf(counted).map(({ at, by }) => ({ last: at, by }));
  const inOrder = [...served].sort(moment);
  const [first] = inOrder;
  const last = inOrder.at(-1);
  // Nobody knows when a publisher served what a member only says was published there.
  if (first === undefined || last === undefined)
    return { row, at: row.entered, last: row.entered, by: named.length > 0 ? "stated" : "no_address", cut };
  const by = served.some((one) => one.by === "publisher") ? "publisher" : "archive";
  return { row, at: first.last, last: last.last, by, cut };
}
/** The documents of an address, the last served first; those with bytes that a cut left at it too, where asked. */
function versionsAt(state: State, norm: string, withCut: boolean): readonly Version[] {
  const byDocument = new Map<string, ArrivalRow[]>();
  for (const row of state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE address_norm = ${norm} ORDER BY n`)) {
    const one = rowOf(ARRIVAL, row);
    if (one.cut && !withCut) continue;
    byDocument.set(one.document, [...(byDocument.get(one.document) ?? []), one]);
  }
  return lastFirst([...byDocument].map(([document, arrivals]) => [docRow(state, document), arrivals] as const));
}
const lastFirst = (found: readonly (readonly [DocRow | null, readonly ArrivalRow[]])[]): readonly Version[] =>
  found
    .flatMap(([row, arrivals]) => (row === null ? [] : [versionOf(row, arrivals)]))
    .sort((a, b) => moment(b, a) || b.row.n - a.row.n);

/** The captured documents that stand at an address, the last served first, with no sight applied: a source that is only
 *  cited there has nothing to be read or compared. */
export const capturedAt = (state: State, norm: string): readonly DocRow[] =>
  versionsAt(state, norm, false)
    .map((one) => one.row)
    .filter((row) => row.capture !== null);
export const documentsAt: typeof C.documentsAt = (capturing, address) => {
  const norm = normOf(address);
  return norm === null ? [] : versionsAt(State.of(capturing), norm, false).map((one) => one.row.document);
};

// canon:02fp31 — See the versions the record holds of one address
// canon:m3nb22 — A count is a disclosure
export const heldAtRun: Run<typeof C.heldAt> = async (state, ctx, { at, after, limit }) => {
  let list: string;
  let all: readonly Version[];
  if ("address" in at) {
    const norm = normOf(at.address);
    if (norm === null) return refuse("arguments_malformed");
    list = `address ${norm}`;
    all = versionsAt(state, norm, true);
  } else {
    const capture = parseSha256(at.capture);
    if (!capture.ok) return refuse("arguments_malformed");
    list = `capture ${capture.value}`;
    const rows = state
      .rows(sql`SELECT * FROM ${DOCUMENT} WHERE capture = ${capture.value}`)
      .map((row) => rowOf(DOCUMENT, row));
    all = lastFirst(rows.map((row) => [row, arrivalRows(state, row.document)] as const));
  }
  // One that has gone since it was answered has no place to read on from, so the list is read from its start.
  const read = (from: number | null, most: number) => {
    const place = from === null ? -1 : all.findIndex((one) => one.row.n === from);
    return all.slice(place + 1, place + 1 + most);
  };
  const see = ({ row, ...said }: Version): C.AddressVersion | null => {
    const { document, capture } = row;
    // A source cited and not captured is no version of what the address serves.
    if (capture === null || seenDoc(state, ctx, document) === null) return null;
    return { document, capture, ...said, repeats: repeatedOf(state, ctx, document) };
  };
  return page(state, list, after, limit, read, see, (one) => one.row.n);
};

// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
export const newerDocuments: typeof C.newerDocuments = (capturing) => (asked) => {
  const state = State.of(capturing);
  const row = docRow(state, asked);
  if (row === null) return null;
  const named = arrivalRows(state, row.document).filter((one) => one.address !== null);
  const norms = new Set(named.flatMap((one) => (one.cut ? [] : (one.address_norm ?? []))));
  // What is left of an address that was cut back no longer says which page it was.
  if (norms.size === 0) return named.length === 0 ? [] : null;
  const newest = new Map<C.InformationId, Instant>();
  for (const norm of norms)
    for (const { document, last } of changesAfter(state, norm, row)) {
      const known = newest.get(document);
      if (known === undefined || compareInstants(last, known) > 0) newest.set(document, last);
    }
  return [...newest]
    .map(([document, last]) => ({ document, last }))
    .sort((a, b) => moment(b, a))
    .map((one) => one.document);
};
/** The documents that changed what an address serves since it last served this one: each that began to be served then,
 *  where what was served just before said something else. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
function changesAfter(
  state: State,
  norm: string,
  own: DocRow,
): readonly { readonly document: C.InformationId; readonly last: Instant }[] {
  const says = new Map<C.InformationId, C.InformationId>();
  /** The earliest document that says the same. */
  const saying = (document: C.InformationId): C.InformationId => {
    const known = says.get(document);
    if (known !== undefined) return known;
    says.set(document, document);
    const earlier = repeatedWhole(state, document);
    const first = earlier === null ? document : saying(earlier);
    says.set(document, first);
    return first;
  };
  const servings = servingsOf(arrivalsAt(state, norm))
    .map(({ n, document, at }) => ({ n, document, last: at }))
    .sort((a, b) => moment(a, b) || a.n - b.n);
  // One that was never seen served stands where it came in.
  const place = servings.findLastIndex((one) => one.document === own.document);
  const later =
    place >= 0 ? servings.slice(place + 1) : servings.filter((one) => compareInstants(one.last, own.entered) > 0);
  let before = saying(own.document);
  const changed = later.filter(({ document }) => {
    const other = saying(document) !== before;
    before = saying(document);
    return other;
  });
  const last = new Map(later.map((one) => [one.document, one.last]));
  return changed.map(({ document, last: at }) => ({ document, last: last.get(document) ?? at }));
}

// ---- captures still held ----

/** Whose captures are listed, each `null` for no matter whose. */
type Whose = {
  readonly member: Actor | null;
  readonly project: string | null;
  readonly question: string | null;
  readonly aside: 0 | 1;
};

/** Why a document may not be released with others. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export function notInABatch(state: State, ctx: CallContext, document: C.InformationId): readonly C.NotInABatch[] {
  const contested = contestedOf(state, ctx, document);
  return [
    ...(weighingOf(state, document).criticality === "crucial" ? (["crucial"] as const) : []),
    ...(contested === true ? (["contested"] as const) : []),
    ...(contested === null ? (["contested_unread"] as const) : []),
  ];
}

// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
// canon:sng8c3 — Held captures
// canon:m3nb22 — A count is a disclosure
export const heldCapturesRun: Run<typeof C.heldCaptures> = async (state, ctx, { of, which, after, limit }) => {
  const whose: Whose = {
    member: of !== null && "member" in of ? of.member : null,
    project: of !== null && "project" in of ? of.project : null,
    question: of !== null && "question" in of ? of.question : null,
    aside: which === "set_aside" ? 1 : 0,
  };
  // canon:ceh9dm — A question the viewer may not see is withheld whole from the list
  if (whose.project !== null && !seesProject(state, ctx, whose.project)) return refuse("purpose_unknown");
  if (whose.question !== null && !seesQuestion(state, ctx, whose.question)) return refuse("purpose_unknown");

  /** Whether one that the rows list is an item for this call: one that it sees, that repeats nothing, and that is the
   *  member's, where one's are asked for, by what this very call is told of whose it is. */
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  const isItem = (row: DocRow): boolean => {
    if (seenDoc(state, ctx, row.document) === null || repeatedOf(state, ctx, row.document) !== null) return false;
    if (whose.member === null) return true;
    const { by, onBehalfOf } = broughtBy(state, ctx, row);
    return by === whose.member || onBehalfOf === whose.member;
  };
  const known = new Map<string, boolean>();
  /** Whether a document lies, at any remove, in an archive that is listed itself. */
  const liesInOne = (document: C.InformationId): boolean =>
    archivesOf(state, document).some((archive) => {
      const said = known.get(archive);
      if (said !== undefined) return said;
      // An archive may hold a file of its own bytes: that one is no other to be listed under.
      known.set(archive, false);
      const listed = stillHeld(state, whose, [archive]).some(isItem) || liesInOne(archive);
      known.set(archive, listed);
      return listed;
    });
  const see = (row: DocRow): C.HeldCapture | null => {
    const { document } = row;
    if (liesInOne(document) || !isItem(row)) return null;
    const { by, onBehalfOf } = broughtBy(state, ctx, row);
    const askedFor = purposeRows(state, document).flatMap((one) => {
      const told = purposeTold(state, ctx, one);
      return told.question === null && told.project === null ? [] : { ...told, asker: one.asker };
    });
    const files = row.packed === null ? [] : filesCut(state, document, true).filter((file) => file !== document);
    return {
      held: heldFrom(state, ctx, row),
      by,
      onBehalfOf,
      askedFor,
      notInABatch: notInABatch(state, ctx, document),
      filesHeld: stillHeld(state, whose, [...new Set(files)]).filter(isItem).length,
    };
  };
  const list = `held ${JSON.stringify([whose.member, whose.project, whose.question, whose.aside])}`;
  const read = (from: number | null, most: number) => stillHeldAfter(state, whose, from, most);
  return page(state, list, after, limit, read, see, (row) => row.n);
};

/** The documents at `collected` that are set aside or not, as asked, the longest held first. No sight is applied: of a
 *  member's these are all that may be, those fetched for them by others too. */
const stillHeldAfter = (
  state: State,
  { member, project, question, aside }: Whose,
  after: number | null,
  most: number,
): readonly DocRow[] =>
  state
    .rows(
      sql`SELECT d.* FROM ${DOCUMENT} AS d WHERE d.n > ${after ?? 0}
          AND NOT EXISTS (SELECT 1 FROM ${ACT} AS r WHERE r.document = d.document AND r.act = 'released')
          AND (COALESCE((SELECT s.act FROM ${ACT} AS s WHERE s.document = d.document
                         AND s.act IN ('set_aside', 'restored') ORDER BY s.n DESC LIMIT 1), '') = 'set_aside') = ${aside}
          AND (${member} IS NULL OR d.received_by = ${member} OR (d.received_by IS NULL AND EXISTS
               (SELECT 1 FROM ${ARRIVAL} AS a WHERE a.document = d.document AND a.by_actor = ${member})))
          AND (${project} IS NULL OR EXISTS
               (SELECT 1 FROM ${PURPOSE} AS p WHERE p.document = d.document AND p.project = ${project}))
          AND (${question} IS NULL OR EXISTS
               (SELECT 1 FROM ${PURPOSE} AS q WHERE q.document = d.document AND q.question = ${question}))
          ORDER BY d.n LIMIT ${most}`,
    )
    .map((row) => rowOf(DOCUMENT, row));
/** Those of some documents that the same would list, whosever they are. */
const stillHeld = (state: State, whose: Whose, documents: readonly C.InformationId[]): readonly DocRow[] =>
  inBatches(documents, (batch) =>
    state.rows(sqlOf`SELECT * FROM ${DOCUMENT} WHERE document IN ${batch}`).map((row) => rowOf(DOCUMENT, row)),
  ).filter(
    ({ document }) =>
      stateOf(state, document) === "collected" &&
      (asideOf(state, document) !== null) === (whose.aside === 1) &&
      ((whose.project === null && whose.question === null) ||
        purposeRows(state, document).some((one) =>
          whose.project === null ? one.question === whose.question : one.project === whose.project,
        )),
  );
/** The archives a document was cut from. No sight is applied. */
const archivesOf = (state: State, document: C.InformationId): readonly C.InformationId[] =>
  state
    .rows(
      sql`SELECT DISTINCT from_document FROM ${ARRIVAL}
          WHERE document = ${document} AND came = 'unpacked' AND from_document IS NOT NULL`,
    )
    .map((row) => String(row.from_document) as C.InformationId);

/** Who made the capture and, where that was another, whom it was made for, by its first receipt that the call sees; that
 *  of a file cut from an archive, or served with a page, has the fetch which that was brought by. */
function broughtBy(state: State, ctx: CallContext, row: DocRow): Pick<C.HeldCapture, "by" | "onBehalfOf"> {
  const receipt =
    row.capture === null
      ? undefined
      : receiptsOf(state.given.provenance, ctx, row.capture).find((one) => one.document === row.document);
  const by = receipt?.by ?? row.received_by ?? ITSELF;
  const member = row.received_by ?? receipt?.fetch?.onBehalfOf ?? null;
  return { by, onBehalfOf: member === by ? null : member };
}
