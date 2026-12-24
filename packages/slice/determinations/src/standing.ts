// How a determination stands, worked out at each read: what leaves it undetermined until a member looks again, and what
// stirred since the last look and changes nothing. What unsettles it is asked of the owners of what it rests on, with
// nobody's sight; what stirred is told only where the call reads for itself what the whole record says.
import { canonicalJson, type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { flagOn } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { PieceNamed } from "@civicsmith/slice-content";
import {
  acceptedFindings,
  type ImportChange,
  type ImportedFindingRef,
  type ImportFeedPosition,
  importChangesAfter,
} from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { type EditionRef, type EditionStanding, findingAt, publishedEdition } from "@civicsmith/slice-publication";
import { gradeFactsOf } from "@civicsmith/substrate-analysis";
import type { AsJson, EntityId } from "@civicsmith/substrate-entities";
import { factOf } from "@civicsmith/substrate-money";
import { type Binding, binds, type InForceAnswer, inForce } from "@civicsmith/substrate-norms";
import { dateGiven, type Event } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { daysOf } from "./days.ts";
import { answersOf } from "./evidence.ts";
import {
  type Consequence,
  type Determination,
  type HeldNorm,
  type HeldRest,
  normKey,
  pieceKey,
  type SaysDetermination,
  type Stood,
} from "./held.ts";
import { FEED_MOST } from "./limits.ts";
import { Eyes, type View } from "./sight.ts";
import type { DeterminationsState } from "./state.ts";
import { IMPORT_MOVED } from "./tables.ts";
import { plain } from "./values.ts";

const digestOf = (value: unknown): string => sha256(canonicalJson(plain<JsonValue>(value)));

// ---- what an accepted finding's team did ----

export type ImportCause = { readonly imported: string; readonly finding: string; readonly cause: C.Unsettled };

/** What a change of another team's work unsettles here, `null` for one that unsettles nothing. A new edition taken back
 *  is told of again: it unsettles nobody anew, and settles nobody either. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export function causeOf(change: ImportChange): C.Unsettled | null {
  switch (change.happened) {
    case "publisher_moved":
      return change.move.happened === "new_edition" && change.move.takenBack !== null ? null : "source_moved";
    case "acceptance_withdrawn":
    case "acceptance_suspended":
    case "expunged":
      return "acceptance_ended";
    default:
      return null;
  }
}
export const HEARD_IMPORTS = "imports";
const heardOf = (state: DeterminationsState): ImportFeedPosition | null => {
  const reached = state.reached(HEARD_IMPORTS);
  return reached === null ? null : (Number(reached) as ImportFeedPosition);
};
export const importsAfterHeard = (state: DeterminationsState, limit: number) =>
  importChangesAfter(state.given.importing, heardOf(state), limit);

/** The changes the consumer has not read yet, oldest first. */
function* unheard(state: DeterminationsState): Generator<ImportChange> {
  for (let after = heardOf(state); ; ) {
    const { items, next } = importChangesAfter(state.given.importing, after, FEED_MOST);
    yield* items;
    if (items.length === 0 || next === null) return;
    after = next;
  }
}

/** How far the feed of imported cases has come. */
function importsNow(state: DeterminationsState): number {
  let last = Number(heardOf(state) ?? 0);
  for (const { position } of unheard(state)) last = Number(position);
  return last;
}

/** What was done to an accepted finding since a look, whether the consumer has heard of it or not. */
function importCauses(state: DeterminationsState, ref: ImportedFindingRef, since: number): readonly C.Unsettled[] {
  const heard = state
    .rows(
      sql`SELECT DISTINCT cause FROM ${IMPORT_MOVED} WHERE imported = ${ref.imported} AND finding IN ('', ${ref.finding}) AND position > ${since}`,
    )
    .map((row) => String(row.cause) as C.Unsettled);
  const later = [...unheard(state)].flatMap((change) => {
    const concerns =
      change.edition === ref.imported &&
      Number(change.position) > since &&
      (change.findings === null || change.findings.includes(ref.finding));
    const cause = concerns ? causeOf(change) : null;
    return cause === null ? [] : [cause];
  });
  return [...heard, ...later];
}
export const isAccepted = (state: DeterminationsState, ref: ImportedFindingRef): boolean =>
  acceptedFindings(state.given.importing)(ref)?.inForce === true;

// ---- a finding as it reads now ----

/** A finding as it is read now, with how the edition it is read at stands: one of a held case at the edition that case
 *  became, once it is published with the finding. */
export type RestNow =
  | {
      readonly from: "published";
      readonly at: EditionRef;
      readonly finding: QuestionId;
      readonly checkedAt: C.HeldFinding["checkedAt"] | null;
      readonly standing: EditionStanding;
    }
  | (Extract<HeldRest, { from: "held" }> & { readonly unsettled: "check_void" | "check_unread" | null })
  | Extract<HeldRest, { from: "accepted" }>;

// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export function restNow(state: DeterminationsState, project: string, rest: HeldRest): RestNow {
  const { publication, held } = state.given;
  if (rest.from === "accepted") return rest;
  const publishedAt = (at: EditionRef, checkedAt: C.HeldFinding["checkedAt"] | null): RestNow | null => {
    const edition = publishedEdition(publication, at);
    if (!edition.ok || !findingAt(publication, at, rest.finding).ok) return null;
    return { from: "published", at, finding: rest.finding, checkedAt, standing: edition.value.standing };
  };
  if (rest.from === "published") {
    const read = publishedAt(rest.at, null);
    if (read === null) throw new TypeError("determinations: an edition named here is published no more");
    return read;
  }
  const stands = held.stands(project as Id<string>, rest.preparation);
  if (stands?.is === "held") return { ...rest, unsettled: null };
  if (stands?.is === "undetermined") return { ...rest, unsettled: "check_unread" };
  const published = stands?.is === "published" ? publishedAt(stands.as, rest.checkedAt) : null;
  return published ?? { ...rest, unsettled: "check_void" };
}

/** What leaves a determination undetermined now, each cause once. A check noted as one that couldn't be read leaves it so
 *  until a member looks, whatever it reads since. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export function unsettledBy(
  state: DeterminationsState,
  { project, says, stood, isUnread }: Pick<Determination, "project" | "says" | "stood" | "isUnread">,
): readonly C.Unsettled[] {
  const causes = says.rests.flatMap((rest): readonly C.Unsettled[] => {
    const now = restNow(state, project, rest);
    if (now.from === "held") return now.unsettled === null ? [] : [now.unsettled];
    if (now.from === "published") {
      const { deletedBy, withdrawn } = now.standing;
      return [
        ...(withdrawn ? (["edition_withdrawn"] as const) : []),
        ...(deletedBy === null ? [] : (["edition_deleted"] as const)),
      ];
    }
    const ended = isAccepted(state, now.finding) ? [] : (["acceptance_ended"] as const);
    return [...importCauses(state, now.finding, stood.imports), ...ended];
  });
  return [...new Set<C.Unsettled>([...causes, ...(isUnread ? (["check_unread"] as const) : [])])].sort();
}

// ---- what a norm and an event answer ----

/** What of an event says when it was. */
export type Placed = Pick<Event, "id" | "putOff" | "status" | "when">;
/** An event a call can't read, which is to it as one with no date. */
export const unplaced = (id: Event["id"]): Placed => ({ id, putOff: false, status: null, when: null });

/** What a norm answers of the office for the days an event may lie on: where both ends of an uncertain date answer
 *  alike in every part, that; otherwise undetermined, since the event's date doesn't decide it. The version and the
 *  reason are held to that too: a version is in force over one stretch of days, so one that covers both ends covers the
 *  days between, and one repealed and enacted anew, or amended, does not. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function normAnswers(
  eyes: Eyes,
  { norm, portion }: Pick<HeldNorm, "norm" | "portion">,
  event: Placed,
  office: EntityId,
): { readonly inForce: AsJson<InForceAnswer>; readonly binds: AsJson<Binding> } | null {
  const { norms } = eyes.state.given;
  const days = daysOf(dateGiven(event));
  const undated = {
    inForce: { answer: "undetermined", reason: { eventUndated: event.id }, version: null },
    binds: { answer: "undetermined", why: "date_undetermined", restsOn: [] },
  } as const;
  if (days === null) return undated;
  const answers = [...new Set([days.from, days.to])].map((date) => ({
    inForce: inForce(norms, eyes.ctx, { norm, path: portion, date }),
    binds: binds(norms, eyes.ctx, { norm, body: office, date }),
  }));
  const [first, last = first] = answers;
  if (first === undefined || last === undefined) return undated;
  if (!first.inForce.ok || !last.inForce.ok || !first.binds.ok || !last.binds.ok) return null;
  const alike = (one: InForceAnswer | Binding, other: InForceAnswer | Binding): boolean =>
    canonicalJson(plain<JsonValue>(one)) === canonicalJson(plain<JsonValue>(other));
  return {
    inForce: (alike(first.inForce.value, last.inForce.value)
      ? first.inForce.value
      : undated.inForce) as AsJson<InForceAnswer>,
    binds: (alike(first.binds.value, last.binds.value) ? first.binds.value : undated.binds) as AsJson<Binding>,
  };
}

const eventSays = (event: Event | null): string | null =>
  event === null
    ? null
    : digestOf({
        when: dateGiven(event),
        participants: event.participants.map(({ entity, role }) => [entity, role]).sort(),
      });
const normSays = (
  eyes: Eyes,
  norm: Pick<HeldNorm, "norm" | "portion">,
  event: Event | null,
  office: string,
): string => {
  const read = event === null ? null : normAnswers(eyes, norm, event, office as EntityId);
  return read === null ? "" : `${read.inForce.answer} ${read.binds.answer}`;
};

// ---- what stirred ----

/** What a record names whose moving is told: the pieces, the questions whose answers it leans on, and its figures. */
type Named = {
  readonly pieces: readonly PieceNamed[];
  readonly questions: readonly string[];
  readonly figures: readonly C.FigureRead["from"][];
};
const pieceMoved = (eyes: Eyes, piece: PieceNamed): boolean => {
  const held = eyes.piece(piece);
  return held !== null && held.stale && !held.current;
};
const figureId = (from: C.FigureRead["from"]): string => ("calculation" in from ? from.calculation : from.fact);
function figureMoved(eyes: Eyes, from: C.FigureRead["from"]): boolean {
  if ("calculation" in from) {
    const read = gradeFactsOf(eyes.state.given.analysis, eyes.ctx, from.calculation);
    return read.ok && read.value.status === "stale";
  }
  const read = factOf(eyes.state.given.money, eyes.ctx, from.fact);
  return read.ok && read.value.withdrawn !== null;
}
/** When the answer that stands on a question was made, `null` where none stands. */
function answeredAt(eyes: Eyes, id: string, project: string): string | null {
  const question = eyes.question(id);
  const answers = question === null ? [] : answersOf(eyes.state, question, project);
  return answers.length === 0 ? null : canonicalJson(answers.map(({ at }) => at).sort());
}

const evidenceNamed = (evidence: readonly C.Evidence[]) => ({
  pieces: evidence.flatMap((one) => ("piece" in one ? [one.piece] : [])),
  questions: evidence.flatMap((one) => ("question" in one ? [one.question] : [])),
});

/** What a determination names, but for the event, the norms and the editions. */
export function namedByDetermination(says: SaysDetermination): Named {
  const cause = evidenceNamed(says.cause?.shownBy ?? []);
  const rows = says.norms.flatMap(({ rows }) => rows);
  return {
    pieces: [
      ...says.shownBy,
      ...rows.flatMap(({ requires, did }) => [requires, ...(did !== null && "piece" in did ? [did.piece] : [])]),
      ...cause.pieces,
    ],
    questions: [...says.rests.flatMap((rest) => (rest.from === "accepted" ? [] : [rest.finding])), ...cause.questions],
    figures: rows.flatMap(({ did }) => (did !== null && "calculation" in did ? [did] : [])),
  };
}
export function namedByConsequence({ affected, extent, followsBy }: Consequence["says"]): Named {
  const shown = evidenceNamed(extent.state === "assessed" ? extent.restsOn : []);
  return {
    pieces: [...shown.pieces, ...(affected.is === "person" ? [affected.namedIn] : [])],
    questions: [...shown.questions, ...(followsBy === null ? [] : [followsBy])],
    figures: extent.state === "computed" ? [extent.from] : [],
  };
}

/** How what a record names stands now, as the whole record reads it. */
export function stoodNow(state: DeterminationsState, project: string, named: Named): Stood {
  const eyes = new Eyes(state, state.given.whole());
  return {
    imports: importsNow(state),
    moved: [
      ...named.pieces.filter((piece) => pieceMoved(eyes, piece)).map(pieceKey),
      ...named.figures.filter((figure) => figureMoved(eyes, figure)).map(figureId),
    ],
    questions: Object.fromEntries(named.questions.map((id) => [id, answeredAt(eyes, id, project)])),
    norms: {},
    event: null,
  };
}
export function determinationStoodNow(
  state: DeterminationsState,
  { project, event, office, says }: Pick<Determination, "project" | "event" | "office" | "says">,
): Stood {
  const eyes = new Eyes(state, state.given.whole());
  const placed = eyes.event(event);
  return {
    ...stoodNow(state, project, namedByDetermination(says)),
    norms: Object.fromEntries(
      says.norms.map((one) => [normKey(one.norm, one.portion), normSays(eyes, one, placed, office)]),
    ),
    event: eventSays(placed),
  };
}

type Moved = "piece_moved" | "figure_moved" | "finding_reopened";
/** What of the things a record names moved since it was last looked at, of those the call may see and is told. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export function movedSince(view: View, project: string, stood: Stood, all: Named): readonly Moved[] {
  const { eyes } = view;
  const named: Named = {
    pieces: all.pieces.filter(({ document }) => !view.covers(document)),
    questions: all.questions.filter((id) => !view.covers(id)),
    figures: all.figures.filter((figure) => !view.covers(figureId(figure))),
  };
  const isNew = (key: string): boolean => !stood.moved.includes(key);
  const stirred: Moved[] = [];
  if (named.questions.some((id) => isReopened(eyes, id, project, stood))) stirred.push("finding_reopened");
  if (named.pieces.some((piece) => isNew(pieceKey(piece)) && pieceMoved(eyes, piece))) stirred.push("piece_moved");
  if (named.figures.some((figure) => isNew(figureId(figure)) && figureMoved(eyes, figure)))
    stirred.push("figure_moved");
  return stirred;
}
/** Whether a question that was answered at the last look has that answer no longer. */
function isReopened(eyes: Eyes, id: string, project: string, { questions }: Stood): boolean {
  const was = questions[id] ?? null;
  return was !== null && eyes.question(id) !== null && answeredAt(eyes, id, project) !== was;
}

/** What stirred under a determination since it was last looked at. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export function stirredUnder(view: View, held: Determination): readonly C.Stirred[] {
  const { eyes } = view;
  const { state } = eyes;
  const { project, event, office, says, stood } = held;
  const { whole } = eyes;
  const [mine, all] = [eyes.event(event), whole.event(event)];
  /** Whether something reads otherwise than at the last look, to the whole record and to this call alike. */
  const isOther = (read: (eyes: Eyes, placed: Event | null) => string | null, was: string | null): boolean => {
    const now = read(whole, all);
    return now !== was && read(eyes, mine) === now;
  };
  const stirred: C.Stirred[] = [...movedSince(view, project, stood, namedByDetermination(says))];
  if (
    says.rests.some((rest) => {
      const now = restNow(state, project, rest);
      return now.from === "published" && now.standing.newest !== null && now.standing.newest > now.at.edition;
    })
  )
    stirred.push("newer_edition");
  if (
    !view.covers(event) &&
    says.norms.some(
      (one) =>
        !view.covers(one.norm) &&
        isOther((by, placed) => normSays(by, one, placed, office), stood.norms[normKey(one.norm, one.portion)] ?? ""),
    )
  )
    stirred.push("norm_reads_otherwise");
  if (!view.covers(event) && isOther((_, placed) => eventSays(placed), stood.event)) stirred.push("event_moved");
  const flag = flagOn(state.given.record, whole.ctx, held.id);
  if (flag.ok && flag.value !== null) {
    const { event: first, later } = flag.value;
    if ([first, ...later.map((one) => one.event)].some(({ source }) => !view.covers(source) && eyes.thing(source)))
      stirred.push("flagged");
  }
  return stirred;
}

// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
// canon:8ghvb1 — Undetermined is a first-class answer
export function standingOf(view: View, held: Determination): C.Standing {
  if (held.supersededBy !== null) return { is: "superseded", by: held.supersededBy };
  const because = unsettledBy(view.eyes.state, held);
  const stirred = stirredUnder(view, held);
  return because.length === 0 ? { is: "live", stirred } : { is: "undetermined", because, stirred };
}
