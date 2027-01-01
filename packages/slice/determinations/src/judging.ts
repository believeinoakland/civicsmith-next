// Whether what a determination states may be recorded, judged in the transaction that records it, in the order it is
// stated. Only what has to be waited for is taken before: its pieces and its findings.
import { type Extent, type Passage, type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import { accusingUnlessGiven } from "@civicsmith/found-rule-questions";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { contentNamed, type PieceAsked, type PieceNamed } from "@civicsmith/slice-content";
import { type NotAnOffice, normNamed, type WordsAccuse } from "@civicsmith/slice-norm-answers";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf, type PortionNotInText, portionOf } from "@civicsmith/substrate-norms";
import { type EventId, eventKnownAs, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type ActOf, isBroken, readFor } from "./answers.ts";
import { drawOn } from "./comparisons.ts";
import { DETERMINATIONS_MAX } from "./declare.ts";
import { allOf, evidenceAt, Pieces, piecesOf } from "./evidence.ts";
import type { Eyes } from "./eyes.ts";
import { calculationRead, isForTeam } from "./figures.ts";
import { findingNow, judgeFinding } from "./findings.ts";
import type { FindingJudged } from "./forms.ts";
import type { DeterminationKept, DeterminationStated, NormKept, RowKept } from "./kept.ts";
import { type FindingNamed, findingKey, normKey } from "./spelling.ts";
import { idOf, type State } from "./state.ts";
import { accept, atField, because, overBound, refuse } from "./values.ts";
import { noteSlot, type Slot, type Text, textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;
const about = (...ids: readonly string[]): OffendingItems => ({ items: ids.map(idOf) });

// ---- its size ----

export type Sized = {
  readonly findings?: readonly unknown[];
  readonly norms: readonly { readonly rows?: readonly unknown[] }[];
  readonly shownBy?: readonly (readonly unknown[])[];
};
/** Why what is stated is too much for one record, asked before anything is looked up. */
export function tooMany({ findings = [], norms, shownBy = [] }: Sized): Judged<true, C.TooMany> {
  const most = DETERMINATIONS_MAX;
  const sizes: readonly (readonly [field: string, size: number, bound: number])[] = [
    ["shownBy", Math.max(0, ...shownBy.map(({ length }) => length)), most.evidence],
    ["findings", findings.length, most.findings],
    ["norms", norms.length, most.norms],
    ["rows", norms.reduce((sum, { rows = [] }) => sum + rows.length, 0), most.rows],
  ];
  const over = sizes.find(([, size, bound]) => size > bound);
  return over === undefined ? accept(true) : refuse("too_many", overBound(...over));
}

// ---- the act ----

export type ActJudged = { readonly event: EventId; readonly office: EntityId };
/** The event by the id that the call knows it by, under which it keeps what it does, so that once two events that were
 *  joined are parted each has its own still (`eventKnownAs`); and the office, which no person and no other body is. */
// canon:ca7gvc — The act a determination judges is an event
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export function judgeAct(
  { state, ctx }: Pick<Eyes, "state" | "ctx">,
  { event, office }: { readonly event: string; readonly office: string },
): Judged<ActJudged, "event_unknown" | "entity_unknown" | NotAnOffice> {
  const read = eventOf(state.given.time, ctx, event);
  if (!read.ok) return refuse("event_unknown", about(event));
  const entity = entityOf(state.given.entities, ctx, office);
  if (!entity.ok) return refuse("entity_unknown", about(office));
  if (entity.value.kind !== "office") return refuse("not_an_office", about(office));
  return accept({ event: eventKnownAs(state.given.time, ctx, event as Id<string>), office: entity.value.id });
}

// ---- its findings ----

/** The findings newly named, each judged as one to rest on, before the transaction. */
export async function judgeFindings(
  state: State,
  ctx: CallContext,
  project: string,
  asked: readonly C.FindingAsked[],
): Promise<readonly Judged<FindingJudged, C.FindingRefused>[]> {
  const judged: Judged<FindingJudged, C.FindingRefused>[] = [];
  for (const one of asked) judged.push(await judgeFinding(state, ctx, project, one));
  return judged;
}
/** Why each cause by which a finding falls refuses one that is to be rested on. */
const REFUSED_FOR = Object.freeze({
  check_void: "not_held",
  check_unread: "held_untold",
  source_moved: "not_accepted",
  acceptance_ended: "not_accepted",
  acceptance_unread: "not_accepted",
  edition_withdrawn: "edition_not_standing",
} as const satisfies Readonly<Record<C.Unsettled, C.FindingRefused>>);
/** Why a pinned finding can't be rested on now, or `null`. */
export function findingFallen(
  state: State,
  pin: C.FindingPin,
): Extract<Judged<never, C.FindingRefused>, { readonly ok: false }> | null {
  const {
    rests,
    because: [cause],
  } = findingNow(state, pin);
  if (cause === undefined) return null;
  if (cause === "edition_withdrawn") return refuse("edition_not_standing", because("withdrawn"));
  // Of an edition nothing can be read, which is not that its check can't be told.
  if (cause === "check_unread" && rests.from === "published") return refuse("edition_unknown");
  return refuse(REFUSED_FOR[cause]);
}
export type Rests = FindingNamed & { readonly pin: C.FindingPin };
/** A finding judged before, by what holds now: whoever moved it meanwhile wins. */
export function restNow(
  state: State,
  judged: Judged<FindingJudged, C.FindingRefused>,
): Judged<Rests, C.FindingRefused> {
  if (!judged.ok) return judged;
  const { named, pin } = judged.value;
  const items = about(named.finding);
  const fallen = findingFallen(state, pin);
  if (fallen !== null) return { ...fallen, ...items };
  if (findingNow(state, pin).newer !== null)
    return refuse("edition_not_standing", { ...because("newer_edition"), ...items });
  return accept({ ...named, pin });
}
/** The same finding named twice is one. */
export const eachOnce = (rests: readonly Rests[]): readonly Rests[] => [
  ...new Map(rests.map((one) => [findingKey(one), one])).values(),
];

// ---- its norms ----

type NormNamed = { readonly norm: NormId; readonly portion: PortionPath | null };
export type NormUnheld = "norm_unknown" | "portion_unknown";
const pathOf = (portion: string | null): PortionPath | null => {
  const path = portion === null ? null : parsePortionPath(portion);
  return path?.ok ? path.path : null;
};
/** A norm that a comparison is of, as it is named; or why it isn't held. */
// canon:rkdgqw — A determination is made only against a norm held in the team's own record
export function judgeNamed(
  { state, ctx }: Pick<Eyes, "state" | "ctx">,
  { norm, portion }: { readonly norm: string; readonly portion: string | null },
): Judged<NormNamed, NormUnheld> {
  const held = normOf(state.given.norms, ctx, norm as NormId);
  if (!held.ok) return refuse(held.code, about(norm));
  const path = pathOf(portion);
  if (portion !== null && (path === null || !portionOf(state.given.norms, ctx, norm as NormId, path).ok))
    return refuse("portion_unknown", about(norm));
  return accept({ norm: norm as NormId, portion: path });
}
/** Whether words of a member's own say that a rule was or wasn't followed, but where they quote what they cite. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export function accuses(state: State, { words }: Text, cited: readonly PieceAsked[]): boolean {
  const { contents, whole, jurisdiction } = state.given;
  const quoted = () =>
    contentNamed(contents, whole(), cited as unknown as readonly PieceNamed[]).flatMap((held) =>
      held === null || held.withdrawn || held.text.words === null ? [] : [held.text.words],
    );
  return (accusingUnlessGiven(words, jurisdiction(), quoted) ?? []).length > 0;
}
/** The first norm named twice, one portion of it and another being two; or `null`. */
export function namedTwice(norms: readonly NormNamed[]): NormNamed | null {
  const keys = norms.map(({ norm, portion }) => normKey(norm, portion));
  return norms.find((_, at) => keys.indexOf(keys[at] ?? "") < at) ?? null;
}
/** The passages of a norm's text that the call may see; or `null` where the team holds it without its text, and what it
 *  requires is cited from where a member read it. It is asked in the caller's own call, since a text kept inside the team
 *  is answered to a member alone, and a passage the caller can't see is refused before it is judged against this. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function normText({ state, ctx }: Pick<Eyes, "state" | "ctx">, norm: string): readonly Passage[] | null {
  const read = normOf(state.given.norms, ctx, norm as NormId);
  if (!read.ok || read.value.held.state !== "text") return null;
  return read.value.held.text.map(({ document, extent }) => ({ document, extent: extent as unknown as Extent }));
}
type RowRefused =
  | C.EvidenceRefused
  | PortionNotInText
  | "calculation_unknown"
  | "calculation_stale"
  | "calculation_for_team"
  | C.DenominatorMissing
  | WordsAccuse
  | C.TextMalformed;
type Refused = C.DeterminationRefused | C.TextMalformed | "arguments_malformed";
/** One row, with its note. `held` is the text of the norm it is of (`normText`). */
// canon:rq3rct — Measuring conduct against a norm
export function judgeRow(
  eyes: Eyes,
  pieces: Pieces,
  held: readonly Passage[] | null,
  { requires, did, note }: C.RowAsked,
): Judged<{ readonly row: RowKept; readonly note: Text | null }, RowRefused | "arguments_malformed"> {
  const asks = pieces.at(eyes, requires);
  if (!asks.ok) return asks;
  if (held !== null && !pieces.isWithin(requires, held))
    return refuse("portion_not_in_text", { ...atField("requires"), ...about(requires.document) });
  const done = did === null ? accept(null) : didJudged(eyes, pieces, did);
  if (!done.ok) return done;
  const text = note === null ? accept(null) : textOf(note, "note", "note");
  if (!text.ok) return text;
  if (text.value !== null && accuses(eyes.state, text.value, piecesInRows([{ requires, did }])))
    return refuse("words_accuse", atField("note"));
  return accept({ row: { requires: asks.value, did: done.value, noted: note !== null }, note: text.value });
}
/** What was done: a piece; or a calculation the call can read, which says what it is out of. */
function didJudged(eyes: Eyes, pieces: Pieces, did: C.DidAsked): Judged<NonNullable<RowKept["did"]>, RowRefused> {
  if ("piece" in did) {
    const piece = pieces.at(eyes, did.piece);
    return piece.ok ? accept({ piece: piece.value }) : piece;
  }
  const read = calculationRead(eyes.state, eyes.ctx, did.calculation);
  if (!read.ok) return refuse(read.code, about(did.calculation));
  if (isForTeam(eyes.state, eyes.ctx, did.calculation)) return refuse("calculation_for_team", about(did.calculation));
  if (read.value.outOf === null) return refuse("denominator_missing", about(did.calculation));
  return accept({ calculation: did.calculation as CalculationId });
}

/** One norm set beside the act, in the order it is stated. One that wasn't in force on the act's day can't be named;
 *  any other is taken, whatever is known of whom it binds, and its outcome says so. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
function judgeNorm(
  eyes: Eyes,
  given: { readonly act: ActJudged; readonly pieces: Pieces; readonly place: number },
  asked: C.NormAsked,
): Judged<{ readonly norm: NormKept; readonly notes: readonly (readonly [Slot, Text])[] }, Refused> {
  const { act, pieces, place } = given;
  const { state, ctx, project } = eyes;
  const named = normNamed(state.given.answers, ctx, { project, ...act, norm: asked.norm, portion: asked.portion });
  if (!named.ok) return { ...refuse(named.code, about(asked.norm)) } as Judged<never, Refused>;
  const portion = pathOf(asked.portion);
  const norm = asked.norm as NormId;
  const held = normText(eyes, norm);
  const rows = allOf(asked.rows, (one) => judgeRow(eyes, pieces, held, one));
  if (!rows.ok) return rows;
  return accept({
    norm: { place, norm, portion, rows: rows.value.map(({ row }) => row) },
    notes: rows.value.flatMap(({ note }, at) => (note === null ? [] : [[noteSlot(place, at), note] as const])),
  });
}

// ---- its cause ----

type CauseRefused =
  C.CauseUnshown | C.CauseOfNoBreach | C.EvidenceRefused | WordsAccuse | C.TextMalformed | "arguments_malformed";
/** Why the act fell short, which can be said only while a norm of it reads that it wasn't followed, to the call too, and
 *  only with what shows it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export function judgeCause(
  eyes: Eyes,
  pieces: Pieces,
  { says, shownBy }: C.CauseAsked,
  act: ActOf,
  norms: readonly Pick<NormKept, "norm" | "portion">[],
): Judged<{ readonly text: Text; readonly shownBy: readonly C.Evidence[] }, CauseRefused> {
  const text = textOf(says, "cause", "statement");
  if (!text.ok) return text;
  if (shownBy.length === 0) return refuse("cause_unshown");
  const shown = allOf(shownBy, (one) => evidenceAt(eyes, pieces, one));
  if (!shown.ok) return shown;
  const cited = piecesOf(shownBy);
  if (accuses(eyes.state, text.value, cited)) return refuse("words_accuse", atField("cause"));
  if (!readFor(eyes.state, eyes.ctx, act, norms).some((read) => isBroken(read?.reads)))
    return refuse("cause_of_no_breach");
  return accept({ text: text.value, shownBy: shown.value });
}

// ---- all of it ----

/** What a determination states, with what had to be waited for of it. */
export type Prepared = {
  readonly pieces: Pieces;
  readonly findings: readonly Judged<FindingJudged, C.FindingRefused>[];
};
export type Asked = Omit<C.DeterminationAsked, "project">;
/** Every piece that rows name. */
export const piecesInRows = (rows: readonly Pick<C.RowAsked, "requires" | "did">[]) =>
  rows.flatMap(({ requires, did }) => [requires, ...(did !== null && "piece" in did ? [did.piece] : [])]);
/** Takes what only waiting answers, unless there is too much of it for one record. */
export async function prepare(
  { state, ctx, project }: Eyes,
  { act, findings, norms, cause }: Asked,
): Promise<Judged<Prepared, C.TooMany>> {
  const sized = tooMany({ findings, norms, shownBy: [act.shownBy, cause?.shownBy ?? []] });
  if (!sized.ok) return sized;
  const pieces = await Pieces.taken(state, ctx, [
    ...act.shownBy,
    ...norms.flatMap(({ rows }) => piecesInRows(rows)),
    ...piecesOf(cause?.shownBy ?? []),
  ]);
  return accept({ pieces, findings: await judgeFindings(state, ctx, project, findings) });
}

export type StatedNow = {
  readonly stated: DeterminationStated;
  readonly rests: readonly Rests[];
  readonly texts: Map<Slot, Text>;
};
/** Judges all that a determination states, in its transaction and by what holds then, and answers it as it is kept, or
 *  the first refusal. `act` is judged before, since an act in another's place asks first whether it is the same. */
export function judgeStated(
  eyes: Eyes,
  tx: Transaction,
  act: ActJudged,
  asked: Asked,
  { pieces, findings }: Prepared,
  inPlaceOf: DeterminationKept | null,
): Judged<StatedNow, Refused> {
  const { state, project } = eyes;
  const shownBy = allOf(asked.act.shownBy, (one) => pieces.at(eyes, one));
  if (!shownBy.ok) return shownBy;
  if (shownBy.value.length === 0) return refuse("act_unshown");

  // canon:zx7qjw — A determination rests on published, held or accepted findings
  if (findings.length === 0) return refuse("findings_missing");
  const rests = allOf(findings, (one) => restNow(state, one));
  if (!rests.ok) return rests;

  if (asked.norms.length === 0) return refuse("norms_malformed");
  const judged = allOf(asked.norms, (one, place) => judgeNorm(eyes, { act, pieces, place }, one));
  if (!judged.ok) return judged;
  const norms = judged.value.map(({ norm }) => norm);
  const twice = namedTwice(norms);
  if (twice !== null) return refuse("norms_malformed", about(twice.norm));

  const cause = asked.cause === null ? accept(null) : judgeCause(eyes, pieces, asked.cause, { project, ...act }, norms);
  if (!cause.ok) return cause;
  const comparison = asked.comparison === null ? accept(null) : drawOn(eyes, tx, asked.comparison, act, inPlaceOf);
  if (!comparison.ok) return comparison;

  const texts = new Map<Slot, Text>(judged.value.flatMap(({ notes }) => notes));
  if (cause.value !== null) texts.set("cause", cause.value.text);
  return accept({
    stated: {
      project,
      ...act,
      shownBy: shownBy.value,
      norms,
      causeShownBy: cause.value?.shownBy ?? null,
      comparison: comparison.value,
    },
    rests: eachOnce(rests.value),
    texts,
  });
}
