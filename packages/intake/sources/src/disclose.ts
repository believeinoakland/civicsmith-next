// What becomes known of a source: recording it, and the reading of it by those named for it, each written down.
import type { CapturePage, PositionMalformed } from "@civicsmith/intake-capture";
import type { EntryId, SourceId } from "@civicsmith/intake-inbox";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, parseActor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ConsentId,
  ConsentMissing,
  DetailRead,
  DetailWithheld,
  DisclosureMalformed,
  EntryUnknown,
  EvidenceMissing,
  EvidenceRead,
  PublicAt,
  ReadersMissing,
  Revealed,
  Revealing,
  SourceEntry,
  SourceEvidence,
  SourceUnknown,
} from "../contract.ts";
import { evidenceRead, isEvidence, isPublic } from "./evidence.ts";
import { detailRow, History, rungOnAll } from "./history.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { add, runIn, type SourcesState } from "./state.ts";
import { CONSENT, DETAIL, ENTRY, LEARNED_FROM, READER, READING } from "./tables.ts";
import { documentsOf, tell } from "./telling.ts";
import { bit, isPastDay, textOrNull, within, written } from "./values.ts";
import { givenOf, OPENLY, senderHeld, View } from "./view.ts";

/** The longest detail of a source, in characters. */
export const DETAIL_MAX = 400;

type Disclosed = {
  readonly source: string;
  readonly revealed: Revealed;
  readonly revealing: Revealing;
  readonly knownTo: "member" | "team" | "public";
  readonly publicAt: PublicAt | null;
  readonly evidence: SourceEvidence;
  readonly readers: readonly string[];
  readonly supersedes: string | null;
  readonly confirms: string | null;
};

/** Whether what was revealed, and how, is as its type says, as far as it can be told without the source's history. */
function isWellFormed(given: Disclosed, now: number): boolean {
  const { source, revealed, revealing, knownTo, publicAt, supersedes, confirms } = given;
  const isDetail = revealed.kind === "name" || revealed.kind === "attribute";
  if (isDetail && revealed.value !== null && !within(revealed.value, DETAIL_MAX)) return false;
  if (revealed.kind === "link" && revealed.to === source) return false;
  if (revealed.kind === "mistaken" && supersedes === null) return false;
  const isHostile = revealing.how === "hostile";
  if (isHostile && (!within(revealing.claimedBy, DETAIL_MAX) || !isPastDay(revealing.claimedOn, now))) return false;
  if (confirms !== null && isHostile) return false;
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  return publicAt === null || (isDetail && knownTo === "public" && !isHostile && confirms === null);
}

/** Whether an entry says the kind of thing a claim does, an attribute's kind being what it is of. A mistake says nothing
 *  of a source, so it neither confirms nor is confirmed. */
const isOfOneKind = (claim: Row, revealed: Revealed): boolean =>
  revealed.kind !== "mistaken" &&
  claim.kind === revealed.kind &&
  (revealed.kind !== "attribute" || claim.attribute === revealed.attribute);

/** The members named to read an entry, each once and active on the team, or `null`. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
function readersOf(state: SourcesState, names: readonly string[]): readonly Actor[] | null {
  const readers: Actor[] = [];
  for (const name of new Set(names)) {
    const reader = parseActor(name);
    if (!reader.ok || state.given.activeMember(reader.value) !== true) return null;
    readers.push(reader.value);
  }
  return readers.length > 0 ? readers : null;
}

/** Runs what may change how far a source is known, and tells of its documents, flagging what cites them where it did. */
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export function changing<T>(state: SourcesState, tx: Transaction, source: string, work: () => T): T {
  const before = rungOnAll(state, source);
  const done = work();
  tell(tx, documentsOf(state, source), rungOnAll(state, source) !== before);
  return done;
}

// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export function recordDisclosure(
  state: SourcesState,
  ctx: CallContext,
  given: Disclosed,
): Outcome<
  SourceEntry,
  SourceUnknown | DisclosureMalformed | EvidenceMissing | ReadersMissing | EntryUnknown | ConsentMissing
> {
  const { source, revealed, revealing, knownTo, publicAt, evidence, supersedes, confirms } = given;
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  if (!isWellFormed(given, state.now())) return refuse("disclosure_malformed");
  // canon:54kb1a — A claim that two sources are one person does not merge them
  if (revealed.kind === "link" && !view.source(revealed.to)) return refuse("source_unknown");
  const history = new History(view, source);
  for (const named of [supersedes, confirms]) {
    const found = named === null ? null : history.find(named);
    if (named !== null && (found === null || found.supersededBy !== null)) return refuse("entry_unknown");
  }
  // canon:f5684r — A consent covers one entry for one audience
  const hostile = confirms === null ? null : (history.find(confirms)?.row ?? null);
  if (hostile !== null && (hostile.how !== "hostile" || !isOfOneKind(hostile, revealed)))
    return refuse("disclosure_malformed");
  if (!isEvidence(view, ctx, evidence)) return refuse("evidence_missing");
  if (publicAt !== null && !isPublic(state, ctx, publicAt)) return refuse("evidence_missing");
  const readers = readersOf(state, given.readers);
  if (readers === null) return refuse("readers_missing");
  if (confirms !== null && !history.consents.stands({ confirm: confirms as EntryId })) return refuse("consent_missing");

  const entry = state.drawn() as EntryId;
  const isDetail = revealed.kind === "name" || revealed.kind === "attribute";
  const value = isDetail ? (revealed.value?.trim() ?? null) : null;
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  const learnedFrom = new Set(
    givenOf(state, source)
      .filter((one) => view.given(one))
      .map(({ item, document }) => String(item?.item ?? document)),
  );
  if (senderHeld(state, source)?.openly === true) learnedFrom.add(OPENLY);
  state.write(ctx.caller, (tx) =>
    changing(state, tx, source, () => {
      const attribute = revealed.kind === "attribute" ? revealed.attribute : null;
      runIn(
        tx,
        sql`INSERT INTO ${ENTRY} (entry, source, at, by_member, kind, attribute, how, known_to, stored, supersedes, confirms) VALUES (${entry}, ${source}, ${state.instant()}, ${ctx.caller}, ${revealed.kind}, ${attribute}, ${revealing.how}, ${knownTo}, ${bit(value !== null)}, ${supersedes}, ${confirms})`,
      );
      const linkTo = revealed.kind === "link" ? revealed.to : null;
      const claim = revealing.how === "hostile" ? revealing : null;
      const publicDocument = publicAt !== null && "document" in publicAt ? publicAt.document : null;
      runIn(
        tx,
        sql`INSERT INTO ${DETAIL} (entry, value, link_to, evidence, claimed_by, claimed_on, public_at, public_document) VALUES (${entry}, ${value}, ${linkTo}, ${written(evidence)}, ${claim?.claimedBy ?? null}, ${claim?.claimedOn ?? null}, ${publicAt === null ? null : written(publicAt)}, ${publicDocument})`,
      );
      for (const member of readers) add(tx, READER, { entry, member });
      for (const one of learnedFrom) add(tx, LEARNED_FROM, { entry, given: one });
    }),
  );
  return accept(entryTold(state, ctx, source, entry));
}

function entryTold(state: SourcesState, ctx: CallContext, source: string, entry: EntryId): SourceEntry {
  const history = new History(new View(state, ctx), source);
  const found = history.find(entry);
  if (found === null) throw new TypeError("sources: an entry is out of the sight of who recorded it");
  return history.told(found);
}

/** Writes a reading down, in the commit without which nothing is answered. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export function logReading(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  of: { readonly entry: string } | { readonly consent: string },
): void {
  state.write(ctx.caller, (tx) =>
    add(tx, READING, {
      reading: state.drawn(),
      source,
      entry: "entry" in of ? of.entry : null,
      consent: "consent" in of ? of.consent : null,
      by_member: ctx.caller,
      at: state.instant(),
    }),
  );
}

// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:97pwfh — The team may record that a detail is known without storing it
export function readDetail(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  entry: string,
): Outcome<
  {
    readonly entry: EntryId;
    readonly value: string | null;
    readonly link: SourceId | null;
    readonly evidence: EvidenceRead | null;
    readonly claim: { readonly by: string; readonly on: string } | null;
  },
  SourceUnknown | EntryUnknown | DetailWithheld
> {
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  if (new History(view, source).find(entry) === null) return refuse("entry_unknown");
  if (!view.reads(entry)) return refuse("detail_withheld");
  logReading(state, ctx, source, { entry });
  const detail = detailRow(state, entry);
  const by = textOrNull(detail?.claimed_by);
  return accept({
    entry: entry as EntryId,
    value: textOrNull(detail?.value),
    link: textOrNull<SourceId>(detail?.link_to),
    evidence: evidenceRead(state, ctx, detail?.evidence),
    claim: by === null ? null : { by, on: String(detail?.claimed_on) },
  });
}

/** Whether the caller may read the evidence of a consent: whoever may read the entry it is about; and, of one about the
 *  pseudonym or everything, whoever recorded it. */
export const readsConsent = (view: View, row: { readonly [column: string]: unknown }): boolean => {
  const entry = textOrNull(row.entry);
  return entry === null ? row.by_member === view.ctx?.caller : view.reads(entry);
};

// canon:zy2aav — A stored detail names who may read it, and every read is logged
export function detailReads(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  after: string | null,
  limit: number,
): Outcome<CapturePage<DetailRead>, SourceUnknown | PositionMalformed> {
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  const seen = readingsSeen(view, ctx, source).map((row) => ({
    key: String(row.reading),
    item: {
      of: row.entry === null ? { consent: String(row.consent) as ConsentId } : { entry: String(row.entry) as EntryId },
      by: String(row.by_member) as Actor,
      at: String(row.at) as Instant,
    },
  }));
  return pageAfter(seen, after, limit);
}

/** The readings of a source's details that the call is told of, newest first. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export function readingsSeen(view: View, ctx: CallContext, source: string): readonly Row[] {
  const { state } = view;
  const isSeen = (entry: string | null): boolean => entry === null || view.entryOf(entry);
  const consents = new Map(
    state.rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source}`).map((row) => [String(row.consent), row]),
  );
  return state
    .rows(sql`SELECT * FROM ${READING} WHERE source = ${source} ORDER BY at DESC, write_order DESC`)
    .filter((row) => {
      const entry = textOrNull(row.entry);
      if (entry !== null) return isSeen(entry) && (ctx.sight.administers || view.reads(entry));
      const consent = consents.get(String(row.consent));
      if (consent === undefined || !isSeen(textOrNull(consent.entry))) return false;
      return ctx.sight.administers || readsConsent(view, consent);
    });
}
