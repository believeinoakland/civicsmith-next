// Removing a document for good, and telling of it who must know. What the document was is read before any of it goes;
// everything then goes in one commit, and its files with the next run of `capture-clear`.
import { forgetDocument } from "@civicsmith/intake-fetch";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { removalHolders, expungeDocument as removeProvenance } from "@civicsmith/kernel-provenance";
import { deleteBundle, expungeHistory, readBundle } from "@civicsmith/kernel-record";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { dropRequestsOf } from "./advance.ts";
import { keepEntriesOf, keepWaysFrom } from "./archives.ts";
import { clearDerived } from "./derive.ts";
import { keepGradesFrom } from "./grade.ts";
import { holdersOfBytes } from "./held.ts";
import { filesNamedBy, letGo } from "./keep.ts";
import { holderTold } from "./people.ts";

import { insert, remove, rowOf, runIn, update } from "./rows.ts";
import { arrivalRows, docRow, documentStanding, limitsOf, seenDoc } from "./sight.ts";
import { armAll, nextNumber, type Run, type Standing, State } from "./state.ts";
import {
  ARCHIVE,
  ARRIVAL_GONE,
  ARRIVAL_UNTOLD,
  ARRIVAL_UNTOLD_APART,
  BESIDE,
  ENTRY_GONE,
  ENTRY_GONE_APART,
  FOLDER,
  GONE,
  GONE_APART,
  GONE_PUBLISHED,
  type GoneApartRow,
  type GoneRow,
  type HolderBeside,
  IN_FOLDER,
  OPENING,
  REDACTION,
  REQUEST,
  STILL_HELD,
  STILL_HOLDER,
  TABLES,
  WAITING,
} from "./tables.ts";
import { accept, limitOf, must, refuse, wordsOf } from "./values.ts";

export { registerDocumentForgetter, registerPublishedReader } from "./slots.ts";

// ---- the act ----

export const expungeStanding: Standing<typeof C.expungeDocument> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "contribute");

/** Why a ground can't be acted on: it names no order or demand where it needs one, or a kind no profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: State, ground: ExpungeGround): "ground_incomplete" | C.DemandKindUnlisted | null {
  if (ground.ground === "court_order") return wordsOf(ground.order) === null ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (wordsOf(ground.demandKind) === null || wordsOf(ground.demand) === null) return "ground_incomplete";
  return state.given.demandKnown(ground.demandKind) ? null : "demand_kind_unlisted";
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const expungeRun: Run<typeof C.expungeDocument> = async (state, ctx, args) => {
  const { ground } = args;
  const judged = () => {
    const [refused] = expungeStanding(state, ctx, args.document as Id<string>);
    const row = refused === undefined ? seenDoc(state, ctx, args.document) : null;
    return row === null ? refuse(refused?.code ?? "document_unknown") : accept(row.document);
  };
  const first = judged();
  if (!first.ok) return first;
  const amiss = groundRefused(state, ground);
  if (amiss !== null) return refuse(amiss);
  const reason = wordsOf(args.reason);
  if (reason === null) return refuse("words_malformed");
  mayExpunge(state);
  const done = await askHold(state.given.store, { form: "bundle", bundle: first.value }, (hold) =>
    state.transact(ctx, (tx) => {
      const now = judged();
      return now.ok ? expungeIn(state, tx, ctx, { document: now.value, ground, reason, hold }) : now;
    }),
  );
  if (done.ok) await armAll(state);
  return done;
};

/** Whether a document can be removed at all: throws while any package that must forget it has registered nothing. It is
 *  asked before anything is written. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function mayExpunge(state: State): void {
  const missing = state.given.forgetters.filter((owner) => !state.slots.forgetters.has(owner));
  if (missing.length > 0) throw new TypeError(`capture: nothing forgets a document for ${missing.join(", ")}`);
}

/** Removes a document in the open transaction, for the member whose own call it is, on a ground and by the hold's answer
 *  asked of that document. The caller has judged who may, and the ground; a hold that stands in the way is refused here,
 *  before anything is written. After the commit the caller arms the alarm. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:tnxf4b — The removal of cited material is never silent
export function expungeIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: {
    readonly document: C.InformationId;
    readonly ground: ExpungeGround;
    readonly reason: string;
    readonly hold: HoldAnswer;
  },
): Outcome<C.DocumentExpunged, HoldInPlace | HoldUnknown> {
  const { document, ground, reason, hold } = given;
  const { record, provenance, fetching, forgetters } = state.given;
  if (ground.ground === "confidential" && hold.stands !== false)
    return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
  mayExpunge(state);
  const row = docRow(state, document);
  if (row === null) throw new TypeError("capture: a document that is not held was to be expunged");

  // What is gone afterwards. The digest is given to be looked up and kept by nobody: of a confidence, nobody hears it.
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  const inPublic =
    row.capture === null || ground.ground === "confidential" ? [] : (state.slots.published?.(row.capture) ?? []);
  const { version } = must(readBundle(record, ctx, document), "the bundle of a document being expunged");
  const limitedTo = limitsOf(state, document);
  const beside = row.capture === null ? [] : notHomes(state, row.capture).filter((one) => one.document !== document);
  const files = filesNamedBy(state, document);
  const [folder] = state.rows(sql`SELECT folder FROM ${IN_FOLDER} WHERE document = ${document}`);
  const [archive] = state.rows(sql`SELECT opening FROM ${ARCHIVE} WHERE document = ${document}`);
  // Before any mark, receipt or attestation that the grade rests on goes.
  keepGradesFrom(tx, state, ctx, document);
  keepWaysFrom(tx, state, document);
  keepEntriesOf(tx, state, row, ground.ground === "confidential");
  if (ground.ground === "confidential") keepUntoldApart(tx, state, document);

  for (const owner of forgetters) state.slots.forgetters.get(owner)?.(tx, document, ground, ctx.caller, hold);
  forgetDocument(fetching, tx, document);
  must(deleteBundle(record, tx, ctx, { bundle: document, base: version, reason }), "a document's gated deletion");
  const history = must(
    expungeHistory(record, tx, ctx, { bundle: document, versions: "every", ground, hold }),
    "the expunging of a document's history",
  );
  const from = removeProvenance(provenance, tx, ctx, { document, ground, hold });
  // A source cited and never captured has no home and no receipt.
  if (!from.ok && !(from.code === "document_unheld" && row.capture === null))
    throw new TypeError(`capture: a document's provenance was not expunged (${from.code})`);
  const { bytes, cutFrom, removals } = from.ok ? from.value : { bytes: [], cutFrom: [], removals: [] };

  // Those that kept something of one sending can ask by its name what became of it.
  for (const { arrival } of arrivalRows(state, document)) insert(tx, ARRIVAL_GONE, { arrival, document });
  dropRequestsOf(tx, state, document);
  clearDerived(tx, state, document);
  for (const table of TABLES) {
    // A request leaves its end to whoever waits for that, and nothing of the document's. What said that this one held
    // bytes removed elsewhere, or came of a limited one, goes without a tombstone, which would travel and say it still.
    if (table.bundleColumn !== "document" || table === REQUEST || SILENT.includes(table)) continue;
    const gone = expunge(tx, table, { document }, ground, ctx.caller, hold);
    if (!gone.ok && gone.code !== "nothing_to_expunge") must(gone, `the expunging of a document's ${table.name}`);
  }
  for (const table of SILENT) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
  if (folder !== undefined) dropFolder(tx, state, Number(folder.folder));
  if (archive !== undefined) dropOpening(tx, state, String(archive.opening));
  letGo(tx, state, [...new Set([...files, ...history.largeFiles, ...bytes])]);

  const waits = row.capture !== null && isWaiting(state, row.capture) ? row.capture : null;
  const position = nextNumber<C.CaptureFeedPosition>(tx, "gone");
  insert(tx, GONE, {
    position,
    document,
    ground,
    by_actor: ctx.caller,
    at: state.instant(),
    hold: hold.stands === false ? null : hold.stands === null ? "unknown" : "in_place",
  });
  if (inPublic.length > 0) insert(tx, GONE_PUBLISHED, { gone: position, places: inPublic.map(placeAlone) });
  if (removals.length > 0 || beside.length > 0 || waits !== null) {
    // No copy of the record may tell of a confidential removal, so nothing of one stands in a table that travels.
    // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
    const apart = ground.ground === "confidential";
    insert(tx, GONE_APART, {
      gone: position,
      limited_to: limitedTo,
      waits,
      ...(apart ? { numbers: removals, holders: beside } : {}),
    });
    if (!apart) {
      insert(tx, STILL_HELD, { gone: position, numbers: removals });
      for (const holder of beside) insert(tx, STILL_HOLDER, { gone: position, ...holder });
    }
  }

  const holders = row.capture === null ? [] : holdersOfBytes(state, row.capture).map((one) => one.document);
  return accept({
    expunged: document,
    ground,
    underHold: hold.stands !== false,
    cutFrom: cutFrom as readonly C.InformationId[],
    stillHeld: [...new Set(holders)].flatMap((holder) => seenDoc(state, ctx, holder)?.document ?? []),
  });
}

/** What says that a document held bytes removed elsewhere, or that they came of a limited one as well. */
const SILENT: readonly TableDeclaration[] = [
  STILL_HOLDER,
  ENTRY_GONE,
  ENTRY_GONE_APART,
  ARRIVAL_UNTOLD,
  ARRIVAL_UNTOLD_APART,
];
/** Has no copy tell that an open document's bytes came of this one too, which is removed as confidential. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function keepUntoldApart(tx: Transaction, state: State, from_document: C.InformationId): void {
  const rows = state.rows(sql`SELECT * FROM ${ARRIVAL_UNTOLD} WHERE from_document = ${from_document}`);
  for (const row of rows) insert(tx, ARRIVAL_UNTOLD_APART, rowOf(ARRIVAL_UNTOLD, row));
  remove(tx, ARRIVAL_UNTOLD, { from_document });
}
/** What an archive's index listed beside documents goes with the last document of that folder. */
function dropFolder(tx: Transaction, state: State, folder: number): void {
  if (state.rows(sql`SELECT 1 AS held FROM ${IN_FOLDER} WHERE folder = ${folder} LIMIT 1`).length > 0) return;
  remove(tx, BESIDE, { folder });
  remove(tx, FOLDER, { folder });
}
function dropOpening(tx: Transaction, state: State, opening: string): void {
  if (state.rows(sql`SELECT 1 AS held FROM ${ARCHIVE} WHERE opening = ${opening} LIMIT 1`).length > 0) return;
  remove(tx, OPENING, { opening });
}

// ---- what holds the bytes still ----

const isWaiting = (state: State, digest: Sha256Hex): boolean =>
  state.rows(sql`SELECT 1 AS held FROM ${WAITING} WHERE digest = ${digest}`).length > 0;
/** The documents that hold bytes and are no home of them: an archive by a file of it, at any depth, a page by a part,
 *  and an original by a redacted copy that waits. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
function notHomes(state: State, digest: Sha256Hex): readonly HolderBeside[] {
  const held = holdersOfBytes(state, digest).filter((one) => one.as !== "capture");
  return [...new Set(held.map((one) => one.document))].map((document) => ({
    document,
    stays: held.some((one) => one.document === document && one.as !== "waiting_copy"),
    copies: state
      .rows(sql`SELECT n FROM ${REDACTION} WHERE document = ${document} AND copy = ${digest} ORDER BY n`)
      .map((row) => Number(row.n)),
  }));
}
/** Has what is kept of each removal follow a redacted copy, by its number, that is a document of its own from now on: it
 *  holds the bytes itself, and its original holds them no longer by it. In the transaction that approves it. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function copyIsDocument(tx: Transaction, state: State, copy: number, document: C.InformationId): void {
  const followed = (holders: readonly HolderBeside[]): readonly HolderBeside[] => {
    const left = holders.flatMap((one) => {
      const copies = one.copies.filter((each) => each !== copy);
      return one.stays || copies.length > 0 ? [{ ...one, copies }] : [];
    });
    return left.some((one) => one.document === document) ? left : [...left, { document, stays: true, copies: [] }];
  };
  const isOf = (holders: readonly HolderBeside[]) => holders.some((one) => one.copies.includes(copy));
  for (const gone of keptBeside(state)) {
    const listed = holdersKept(state, gone);
    if (isOf(listed)) {
      remove(tx, STILL_HOLDER, { gone });
      for (const { document, stays, copies } of followed(listed))
        insert(tx, STILL_HOLDER, { gone, document, stays, copies });
    }
    const apart = apartOf(state, gone)?.holders ?? [];
    if (isOf(apart)) update(tx, GONE_APART, { gone }, { holders: followed(apart) });
  }
}

/** What is kept of one removal while something holds the bytes. */
type Remains = {
  /** The projects the removed document was limited to, `null` for one that was open; absent in a copy put back. */
  readonly apart: GoneApartRow | null;
  /** The documents that hold the bytes yet, and whether each is a home of them. */
  readonly holders: readonly { readonly document: C.InformationId; readonly home: boolean }[];
  /** The digest, while a file of it waits. */
  readonly waits: Sha256Hex | null;
};
const apartOf = (state: State, gone: C.CaptureFeedPosition): GoneApartRow | null => {
  const [kept] = state.rows(sql`SELECT * FROM ${GONE_APART} WHERE gone = ${gone}`);
  return kept === undefined ? null : rowOf(GONE_APART, kept);
};
const holdersKept = (state: State, gone: C.CaptureFeedPosition): readonly HolderBeside[] =>
  state.rows(sql`SELECT * FROM ${STILL_HOLDER} WHERE gone = ${gone}`).map((row) => rowOf(STILL_HOLDER, row));
/** What holds the bytes of a removed document now, judged at each reading, with no sight applied. */
export function remainsOf(state: State, gone: C.CaptureFeedPosition): Remains {
  const apart = apartOf(state, gone);
  const [numbered] = state.rows(sql`SELECT * FROM ${STILL_HELD} WHERE gone = ${gone}`);
  const numbers = numbered === undefined ? (apart?.numbers ?? []) : rowOf(STILL_HELD, numbered).numbers;
  const beside = [...holdersKept(state, gone), ...(apart?.holders ?? [])];
  const homes = new Set(numbers.flatMap((number) => removalHolders(state.given.provenance, number)));
  const holders = [
    ...[...homes].map((document) => ({ document: document as C.InformationId, home: true })),
    ...beside.map(({ document }) => ({ document, home: false })),
  ].filter(({ document }) => docRow(state, document) !== null);
  const waits = apart?.waits ?? null;
  return { apart, holders, waits: waits !== null && isWaiting(state, waits) ? waits : null };
}
/** The removals beside which something is kept, the first first. */
export const keptBeside = (state: State): readonly C.CaptureFeedPosition[] =>
  state
    .rows(
      sql`SELECT gone FROM ${GONE_APART} UNION SELECT gone FROM ${STILL_HELD} UNION SELECT gone FROM ${STILL_HOLDER}
          ORDER BY gone`,
    )
    .map((row) => Number(row.gone) as C.CaptureFeedPosition);

/** What is to be cleared beside a removal: all of it, the digest of a file that waits no longer, or nothing. */
function settled(state: State, gone: C.CaptureFeedPosition): "all" | "waits" | null {
  const { apart, holders, waits } = remainsOf(state, gone);
  if (holders.length === 0 && waits === null) return "all";
  return waits === null && apart?.waits ? "waits" : null;
}
/** When it is next to be seen whether anything still holds the bytes of what was removed. */
export const nextGone = (state: State, now: Instant): Instant | null =>
  keptBeside(state).some((gone) => settled(state, gone) !== null) ? now : null;
/** Clears what was kept beside a removal once nothing holds its bytes. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export async function clearGone(state: State, _ctx: CallContext, _until: number): Promise<boolean> {
  const cleared = state.transact(null, (tx) => {
    let any = false;
    for (const gone of keptBeside(state)) {
      const what = settled(state, gone);
      if (what === null) continue;
      any = true;
      if (what === "waits") update(tx, GONE_APART, { gone }, { waits: null });
      else {
        remove(tx, STILL_HELD, { gone });
        remove(tx, STILL_HOLDER, { gone });
        remove(tx, GONE_APART, { gone });
      }
    }
    return accept(any);
  });
  return cleared.ok && cleared.value;
}

// ---- telling the packages above ----

const goneAfter = (state: State, after: C.CaptureFeedPosition | null, limit: number, held: 0 | 1): readonly GoneRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${GONE} WHERE position > ${after ?? 0} AND (${held} = 0 OR hold IS NOT NULL)
          ORDER BY position LIMIT ${limitOf(limit)}`,
    )
    .map((row) => rowOf(GONE, row));

/** A place and nothing more, whatever else its reader answered of it, such as which of an edition's files it was. */
const placeAlone = (one: C.PublishedPlace): C.PublishedPlace =>
  "edition" in one ? { case: one.case, edition: one.edition } : { case: one.case, entry: one.entry };
const placesOf = (state: State, gone: C.CaptureFeedPosition): readonly C.PublishedPlace[] =>
  state
    .rows(sql`SELECT * FROM ${GONE_PUBLISHED} WHERE gone = ${gone}`)
    .flatMap((row) => rowOf(GONE_PUBLISHED, row).places);

// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const documentsGone: typeof C.documentsGone = (capturing, after, limit) => {
  const state = State.of(capturing);
  const gone = goneAfter(state, after, limit, 0).map(({ position, document, ground, by_actor: by, at }) => {
    const { apart, holders, waits } = remainsOf(state, position);
    const stands = apart !== null && (holders.length > 0 || waits !== null);
    const remains = stands ? { limitedTo: apart.limited_to, waits } : null;
    // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
    const confided = ground.ground === "confidential";
    const stillHeld = confided ? null : [...new Set(holders.map((one) => one.document))];
    const publishedIn = confided ? null : placesOf(state, position);
    return { position, document, ground, by, at, remains, stillHeld, publishedIn };
  });
  return { gone, next: gone.at(-1)?.position ?? after };
};
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungedUnderHold: typeof C.expungedUnderHold = (capturing, after, limit) => {
  const expunged = goneAfter(State.of(capturing), after, limit, 1).flatMap((row) => {
    const { position, document, ground, by_actor: by, at, hold } = row;
    return hold === null ? [] : [{ position, document, ground: ground.ground, by, at, hold }];
  });
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const holdersOf: typeof C.holdersOf = (capturing, capture) => {
  const state = State.of(capturing);
  return [...new Set(holdersOfBytes(state, capture).map((one) => one.document))]
    .filter((document) => docRow(state, document) !== null)
    .map((document) => ({ document, tell: holderTold(state, document) }));
};
