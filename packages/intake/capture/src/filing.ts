// The one place a file becomes a document, or is found to be one already: the bundle, its home in the register, the
// receipt of its arrival, what it is owed, and capture's own rows, in the caller's transaction.

import { oweAttestations } from "@civicsmith/intake-attestations";
import { type ArchiveSaveChoice, type SourcePlace } from "@civicsmith/intake-fetch";
import { keepDocumentPlace } from "@civicsmith/intake-member-sign-ins";
import type { Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type AssistantCapture,
  type CapturerAsSource,
  type EvidenceClass,
  type Observation,
  type ObservationMalformed,
  recordReceipt,
  registerBytes,
} from "@civicsmith/kernel-provenance";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AlreadyHeld,
  Arrived,
  GradeBasis,
  HeldOpenly,
  InformationId,
  LimitRefused,
  PublicNotLimited,
  Purpose,
  ReceivedLetter,
  Transport,
  Weighing,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { createDocument } from "./bundle.ts";
import { fileFor, hold } from "./keep.ts";
import { nextNumber, noteChanged } from "./numbers.ts";
import { must, refuse } from "./outcome.ts";
import { documentRow, limitedTo } from "./sight.ts";
import { add, type CaptureState, idOf, nextTurn, runIn } from "./state.ts";
import { ARCHIVE, ARRIVAL, ARRIVAL_PLACE, ASKED_FOR, DOCUMENT, WEIGHING } from "./tables.ts";
import type { Taken } from "./take.ts";
import { bit, textOrNull, written } from "./values.ts";

/** One arrival of a file, with everything filed of it. */
export type Filing = {
  readonly taken: Taken;
  readonly name: { readonly text: string; readonly fromAddress: boolean } | null;
  readonly mediaType: string | null;
  readonly note: string | null;
  /** The address the document is of, and when and by whom it was served there. */
  readonly address: string | null;
  readonly served: { readonly by: "publisher" | "archive" | "stated" | "no_address"; readonly at: Instant | null };
  readonly observed: (parent: InformationId | null) => Observation;
  /** The route as an observation names it. */
  readonly route: string;
  readonly came: Arrived["came"];
  /** The document this one was made from, how, and the instant of that document's arrival it came with. */
  readonly parent: {
    readonly document: InformationId;
    readonly made: "container" | "page" | "redacted";
    readonly at: Instant | null;
    /** Whether it is limited to every project the document it was made from is. */
    readonly limits: boolean;
  } | null;
  /** The document that is the register's file this is a part of, which stays a document of its own: neither the sight
   *  nor the letter of this one follows it later. */
  readonly keptFrom?: InformationId | null;
  readonly signedIn: boolean | null;
  /** Where the system fetched it signed in, or the page it was served with; `null` for the rest. */
  readonly place: SourcePlace | null;
  /** Whether any of it came to the system over an unprotected connection. */
  readonly unprotected: boolean;
  /** The member who brought it, or whom the fetch presented as. */
  readonly member: Actor;
  readonly evidence: EvidenceClass;
  readonly letter: {
    readonly letter: ReceivedLetter | null;
    readonly by: Actor | null;
    readonly rests: GradeBasis;
  };
  readonly weighing: (Weighing & { readonly by: Actor | null }) | null;
  readonly purpose: Purpose;
  readonly asker: Actor;
  readonly limitedTo: readonly Id<string>[] | null;
  readonly archiveSave: ArchiveSaveChoice;
  readonly fetched: boolean;
  readonly transport: Transport | null;
  readonly validators: { readonly etag: string | null; readonly lastModified: string | null } | null;
  /** How a rendering ended, and what is kept of it, for a page. */
  readonly rendered: JsonValue;
  readonly redacted: JsonValue;
};

export type Filed = {
  readonly document: InformationId;
  readonly held: AlreadyHeld["confirmed"] | null;
  readonly at: Instant;
};

const setOf = (projects: readonly string[] | null): string =>
  projects === null ? "" : [...new Set(projects)].sort().join(" ");

/** The document that holds a file already, for an arrival of the sight given: one open to the team, for an open
 *  arrival; one limited to the same projects and brought in by the same member, for a limited one. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function homeFor(
  state: CaptureState,
  tx: Transaction,
  capture: Sha256Hex,
  limits: readonly string[] | null,
  member: string,
): InformationId | null {
  const rows = runIn(tx, sql`SELECT document, brought_by FROM ${DOCUMENT} WHERE capture = ${capture} ORDER BY seq`);
  for (const row of rows) {
    const document = String(row.document);
    const held = limitedTo(state, document);
    if (limits === null ? held !== null : held === null) continue;
    if (limits !== null && (setOf(held) !== setOf(limits) || row.brought_by !== member)) continue;
    return idOf<"INFO">(document);
  }
  return null;
}

/** The document open to the team that holds a file, or `null`. */
export const openHome = (state: CaptureState, tx: Transaction, capture: Sha256Hex): InformationId | null =>
  homeFor(state, tx, capture, null, "");

type FileCode =
  Exclude<LimitRefused, PublicNotLimited> | HeldOpenly | ObservationMalformed | CapturerAsSource | AssistantCapture;

/** Files one arrival of a file: as a second sighting of the document that holds it where one of its sight does, and as
 *  a document of its own otherwise; or refuses, when the caller's transaction is to be undone. */
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
export function fileArrival(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  filing: Filing,
): Outcome<Filed, FileCode, { readonly items?: readonly Id<string>[] }> {
  const { taken, parent } = filing;
  const { capture, bytes } = taken;
  const inherited = parent?.limits === true ? limitedTo(state, parent.document) : null;
  const limits =
    filing.limitedTo === null && inherited === null
      ? null
      : [...new Set([...(filing.limitedTo ?? []), ...(inherited ?? [])])];
  hold(state, tx, capture, bytes, taken.parts);
  if (limits !== null) {
    const open = openHome(state, tx, capture);
    if (open !== null) return refuse("held_openly", { items: [open] });
  }
  const home = homeFor(state, tx, capture, limits, filing.member);
  if (home !== null) return sighted(state, tx, ctx, home, filing);

  const created = createDocument(state, tx, ctx, {
    capture: { sha256: capture, bytes },
    limitedTo: filing.limitedTo,
    from: parent?.limits === true ? parent.document : null,
  });
  if (!created.ok) return created;
  const document = created.value;
  must(
    registerBytes(state.given.provenance, tx, ctx, capture, document, [], filing.member),
    "a document's home in the register",
  );
  const receipt = recordReceipt(
    state.given.provenance,
    tx,
    ctx,
    capture,
    document,
    filing.evidence,
    filing.observed(parent?.document ?? null),
  );
  if (!receipt.ok) return refusedReceipt(receipt.code);
  const { at } = receipt.value;
  const page = taken.page === null ? null : { shell: taken.page.shell, rendered: filing.rendered };
  runIn(
    tx,
    sql`INSERT INTO ${DOCUMENT} (seq, document, capture, bytes, name, name_from_address, media_type, address, address_key, entered, sized, archive, page, evidence, brought_by, captured_by, parent, made, redacted, limited, held_by, derive_due) VALUES (${nextNumber(tx, DOCUMENT)}, ${document}, ${capture}, ${bytes}, ${filing.name?.text ?? null}, ${bit(filing.name?.fromAddress ?? false)}, ${filing.mediaType}, ${filing.address}, ${filing.address === null ? null : keyOf(filing.address)}, ${at}, ${taken.sized}, ${taken.archive}, ${page === null ? null : written(page)}, ${filing.evidence}, ${filing.member}, ${ctx.caller}, ${parent?.document ?? null}, ${parent?.made ?? null}, ${filing.redacted === null ? null : written(filing.redacted)}, ${bit(limits !== null)}, ${heldAs(state, parent, inherited !== null)}, ${state.now()})`,
  );
  arrive(tx, document, filing, at, "same_bytes", true);
  if (filing.weighing !== null) weigh(tx, document, filing.weighing, at, null);
  askFor(tx, document, filing.purpose, filing.asker, at);
  fileFor(tx, {
    document,
    holds: "document",
    capture,
    bytes,
    name: filing.name?.text ?? null,
    mediaType: filing.mediaType,
    fetched: filing.fetched,
    at,
  });
  if (taken.archive !== null) openLater(state, tx, document, parent, taken.archive, at);
  oweAttestations(state.given.attesting, tx, ctx, capture, document, filing.archiveSave, statedOf(tx, filing));
  keepParents(state, tx, document, filing);
  return { ok: true, value: { document, held: null, at } };
}

/** Has a file cut from what came signed in, or served with it, forget every sign-in that came through. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function keepParents(state: CaptureState, tx: Transaction, document: Id<string>, { parent, signedIn }: Filing): void {
  if (parent !== null && signedIn === true)
    keepDocumentPlace(state.given.signIns, tx, document, { document: parent.document });
}

/** What fetch is told of an arrival that no receipt says. */
const statedOf = (tx: Transaction, { came, parent, keptFrom = null, place }: Filing) => {
  const from = came === "redacted" ? (parent?.document ?? null) : keptFrom;
  return { givenByPerson: from === null ? isByPerson(came) : isGiven(tx, from), place };
};

/** The ways of coming in by which who gave a document is who gave the one it was made from. */
const MADE_FROM: readonly string[] = ["unpacked", "redacted", "register_part"] satisfies readonly Arrived["came"][];

const isByPerson = (came: string): boolean => came === "given" || came === "pulled";

/** Whether a person gave a document, or the archive, the original or the register's file it was made from. Where that is
 *  gone, which can't be told any more, it counts as given. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
function isGiven(tx: Transaction, document: string, seen: ReadonlySet<string> = new Set()): boolean {
  if (seen.has(document)) return false;
  const rows = runIn(tx, sql`SELECT DISTINCT came, from_document FROM ${ARRIVAL} WHERE document = ${document}`);
  const past = new Set([...seen, document]);
  return (
    rows.length === 0 ||
    rows.some(
      ({ came, from_document: from }) =>
        isByPerson(String(came)) ||
        (MADE_FROM.includes(String(came)) && from !== null && isGiven(tx, String(from), past)),
    )
  );
}

/** Whether the place an arrival came through signed in is kept for the document already, so that its removal forgets
 *  that place. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
const isPlaceKept = (tx: Transaction, document: string, { place, member }: Filing): boolean =>
  place === null ||
  runIn(
    tx,
    sql`SELECT turn FROM ${ARRIVAL_PLACE} WHERE document = ${document} AND member = ${member} AND site = ${place.site} AND whose = ${place.whose} LIMIT 1`,
  ).length > 0;

/** Who holds a document made from one that is limited: whoever that one was handed to, if it was; `null` where it is held
 *  by whoever brought it in. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
const heldAs = (state: CaptureState, parent: Filing["parent"], inherits: boolean): string | null =>
  parent === null || !inherits ? null : textOrNull(documentRow(state, parent.document)?.held_by);

/** The refusals of a receipt that what an outsider stated can bring about; any other is a defect. */
function refusedReceipt(code: string) {
  if (code === "observation_malformed" || code === "capturer_as_source" || code === "assistant_capture")
    return refuse(code);
  throw new TypeError(`capture: provenance refused a receipt (${code})`);
}

/** Files an arrival as a second sighting of the document that holds its bytes. The first by a route it had not come by
 *  is a receipt of its own as well, so that the strongest counts. */
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
function sighted(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  document: InformationId,
  filing: Filing,
): Outcome<Filed, FileCode> {
  const { letter, rests } = filing.letter;
  const signed = filing.signedIn === null ? null : bit(filing.signedIn);
  const [known] = runIn(
    tx,
    sql`SELECT turn FROM ${ARRIVAL} WHERE document = ${document} AND receipt = 1 AND rests = ${rests} AND route = ${filing.route} AND letter IS ${letter} AND signed_in IS ${signed} AND unprotected = ${bit(filing.unprotected)} AND by_member IS ${filing.member} AND address_key IS ${filing.address === null ? null : keyOf(filing.address)} LIMIT 1`,
  );
  let at = state.instant();
  const isNew = known === undefined || !isPlaceKept(tx, document, filing);
  if (isNew) {
    const receipt = recordReceipt(
      state.given.provenance,
      tx,
      ctx,
      filing.taken.capture,
      document,
      filing.evidence,
      filing.observed(filing.parent?.document ?? null),
    );
    if (!receipt.ok) return refusedReceipt(receipt.code);
    at = receipt.value.at;
    const { archiveSave } = filing;
    oweAttestations(state.given.attesting, tx, ctx, filing.taken.capture, document, archiveSave, statedOf(tx, filing));
  }
  arrive(tx, document, filing, at, "same_bytes", isNew);
  keepParents(state, tx, document, filing);
  const [weighed] = runIn(
    tx,
    sql`SELECT turn FROM ${WEIGHING} WHERE document = ${document} AND by_member IS NOT NULL LIMIT 1`,
  );
  if (weighed === undefined && filing.weighing !== null && filing.weighing.by !== null)
    weigh(tx, document, filing.weighing, at, null);
  askFor(tx, document, filing.purpose, filing.asker, at);
  noteChanged(tx, document);
  // A second sighting may say which version a link pointed at.
  runIn(tx, sql`UPDATE ${DOCUMENT} SET derive_due = ${state.now()} WHERE document = ${document}`);
  return { ok: true, value: { document, held: "same_bytes", at } };
}

/** Records an arrival. */
// canon:wb1a0r — Observation
export function arrive(
  tx: Transaction,
  document: string,
  filing: Pick<
    Filing,
    | "note"
    | "address"
    | "served"
    | "route"
    | "came"
    | "parent"
    | "keptFrom"
    | "signedIn"
    | "place"
    | "unprotected"
    | "letter"
    | "transport"
    | "validators"
  > & { readonly member: string | null },
  at: Instant,
  confirmed: AlreadyHeld["confirmed"],
  receipt: boolean,
): void {
  const { address, served, parent, keptFrom = null, letter, transport, validators, place } = filing;
  const turn = nextTurn(tx, ARRIVAL, document);
  const signed = filing.signedIn === null ? null : bit(filing.signedIn);
  runIn(
    tx,
    sql`INSERT INTO ${ARRIVAL} (arrival, document, turn, at, by_member, came, note, from_document, from_at, signed_in, route, confirmed, receipt, letter, letter_by, rests, address, address_key, served_by, served_at, transport, etag, last_modified, unprotected) VALUES (${nextNumber(tx, ARRIVAL)}, ${document}, ${turn}, ${at}, ${filing.member}, ${filing.came}, ${filing.note}, ${parent?.document ?? keptFrom}, ${parent?.at ?? null}, ${signed}, ${filing.route}, ${confirmed}, ${bit(receipt)}, ${letter.letter}, ${letter.by}, ${letter.rests}, ${address}, ${address === null ? null : keyOf(address)}, ${served.by}, ${served.at ?? at}, ${transport === null ? null : written(transport)}, ${validators?.etag ?? null}, ${validators?.lastModified ?? null}, ${bit(filing.unprotected)})`,
  );
  if (place !== null)
    runIn(
      tx,
      sql`INSERT INTO ${ARRIVAL_PLACE} (document, turn, member, site, whose) VALUES (${document}, ${turn}, ${filing.member}, ${place.site}, ${place.whose})`,
    );
}

/** Gives a document a weighing, keeping every one before it. */
// canon:rwrmga — Every submission carries its classification and its criticality
export function weigh(
  tx: Transaction,
  document: string,
  { classification, criticality, by }: Weighing & { readonly by: Actor | null },
  at: Instant,
  reason: string | null,
): void {
  const turn = nextTurn(tx, WEIGHING, document);
  add(tx, WEIGHING, { document, turn, classification, criticality, by_member: by, at, reason });
}

/** Keeps what a document was captured for and who asked, apart from the document. */
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export function askFor(tx: Transaction, document: string, purpose: Purpose, asker: Actor, at: Instant): void {
  const { question, project } = purpose;
  if (question === null && project === null) return;
  const [known] = runIn(
    tx,
    sql`SELECT turn FROM ${ASKED_FOR} WHERE document = ${document} AND question IS ${question} AND project IS ${project} AND asker = ${asker}`,
  );
  if (known !== undefined) return;
  runIn(
    tx,
    sql`INSERT INTO ${ASKED_FOR} (document, turn, question, project, asker, at) VALUES (${document}, ${nextTurn(tx, ASKED_FOR, document)}, ${question}, ${project}, ${asker}, ${at})`,
  );
}

/** Has an archive opened when its turn comes, counted with the outermost one it lies in. */
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
function openLater(
  state: CaptureState,
  tx: Transaction,
  document: string,
  parent: Filing["parent"],
  format: string,
  at: Instant,
): void {
  const outer =
    parent?.made === "container"
      ? runIn(tx, sql`SELECT root, depth FROM ${ARCHIVE} WHERE document = ${parent.document}`)[0]
      : undefined;
  runIn(
    tx,
    sql`INSERT INTO ${ARCHIVE} (document, format, depth, root, state, since, due) VALUES (${document}, ${format}, ${Number(outer?.depth ?? 0) + 1}, ${textOrNull(outer?.root) ?? document}, 'waiting', ${at}, ${state.now()})`,
  );
}
