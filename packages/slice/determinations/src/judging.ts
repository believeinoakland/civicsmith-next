// Whether what a determination states may be recorded, judged in the transaction that records it, in the order it is
// stated. Only what has to be waited for is taken before: its pieces and its findings.
import { type Extent, type Passage, type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { openFor } from "@civicsmith/slice-citing";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf, type PortionNotInText } from "@civicsmith/substrate-norms";
import { type EventId, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { drawOn } from "./comparisons.ts";
import { DETERMINATIONS_MAX } from "./declare.ts";
import { allOf, evidenceAt, Pieces, piecesOf } from "./evidence.ts";
import type { Eyes } from "./eyes.ts";
import { calculationRead } from "./figures.ts";
import { findingNow, judgeFinding } from "./findings.ts";
import type { ActDay, FindingJudged, NormThen } from "./forms.ts";
import type { DeterminationKept, DeterminationStated, NormKept, RowKept } from "./kept.ts";
import { actDay, actDaySeen, normFallsBy, normRefused, normThen } from "./norms.ts";
import { type FindingNamed, findingKey, normKey } from "./spelling.ts";
import { isBreach } from "./standing.ts";
import { idOf, type State } from "./state.ts";
import { accept, atField, because, overBound, refuse } from "./values.ts";
import { noteSlot, type Slot, type Text, textOf } from "./words.ts";

type Judged<T, K extends string> = Outcome<T, K, OffendingItems>;
const about = (...ids: readonly string[]): OffendingItems => ({ items: ids.map(idOf) });

// ---- its size ----

export type Sized = {
  readonly findings?: readonly unknown[];
  readonly norms: readonly { readonly rows?: readonly unknown[]; readonly questions?: readonly unknown[] }[];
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
    ["questions", Math.max(0, ...norms.map(({ questions = [] }) => questions.length)), most.questions],
  ];
  const over = sizes.find(([, size, bound]) => size > bound);
  return over === undefined ? accept(true) : refuse("too_many", overBound(...over));
}

// ---- the act ----

export type ActJudged = { readonly event: EventId; readonly office: EntityId };
/** The event as its owner names it for the call today, and the office, which no person and no other body is. */
// canon:ca7gvc — The act a determination judges is an event
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export function judgeAct(
  { state, ctx }: Pick<Eyes, "state" | "ctx">,
  { event, office }: { readonly event: string; readonly office: string },
): Judged<ActJudged, "event_unknown" | "entity_unknown" | C.NotAnOffice> {
  const read = eventOf(state.given.time, ctx, event);
  if (!read.ok) return refuse("event_unknown", about(event));
  const entity = entityOf(state.given.entities, ctx, office);
  if (!entity.ok) return refuse("entity_unknown", about(office));
  if (entity.value.kind !== "office") return refuse("not_an_office", about(office));
  return accept({ event: read.value.id, office: entity.value.id });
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
} as const satisfies Readonly<Record<Exclude<C.Unsettled, "norm_moved">, C.FindingRefused>>);
/** Why a pinned finding can't be rested on now, or `null`. */
export function findingFallen(
  state: State,
  pin: C.FindingPin,
): Extract<Judged<never, C.FindingRefused>, { readonly ok: false }> | null {
  const {
    rests,
    because: [cause],
  } = findingNow(state, pin);
  if (cause === undefined || cause === "norm_moved") return null;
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
  if (findingNow(state, pin).newerEdition)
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
/** A norm as it is named, with what it said on the day of the act as the call reads that; or why it isn't held. */
// canon:rkdgqw — A determination is made only against a norm held in the team's own record
export function judgeNamed(
  { state, ctx }: Pick<Eyes, "state" | "ctx">,
  act: ActJudged,
  { norm, portion }: { readonly norm: string; readonly portion: string | null },
): Judged<NormNamed & { readonly then: NormThen }, NormUnheld> {
  const path = portion === null ? null : parsePortionPath(portion);
  const named: NormNamed = { norm: norm as NormId, portion: path?.ok ? path.path : null };
  const then = normThen(state, ctx, named, act, actDaySeen(state, ctx, act.event) ?? "undated");
  if (!then.ok) return refuse(then.code, about(norm));
  return path?.ok === false ? refuse("portion_unknown", about(norm)) : accept({ ...named, then: then.value });
}
/** The first norm named twice, one portion of it and another being two; or `null`. */
export function namedTwice(norms: readonly NormNamed[]): NormNamed | null {
  const keys = norms.map(({ norm, portion }) => normKey(norm, portion));
  return norms.find((_, at) => keys.indexOf(keys[at] ?? "") < at) ?? null;
}
/** Refuses a norm with an outcome by what the call reads of it, and by what is so where the call can't read all of it:
 *  one is recorded against no norm that didn't apply, and why is told only as far as the call sees. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
function normApplies(
  state: State,
  act: ActJudged,
  day: ActDay,
  one: NormNamed & { readonly then: NormThen },
  outcome: C.NormOutcome,
): Judged<true, C.NormRefused> {
  const code = normFallsBy(one.norm, one.then, outcome) ?? normRefused(state, act, { ...one, outcome }, day);
  return code === null ? accept(true) : refuse(code, about(one.norm));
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
  | C.DenominatorMissing
  | C.TextMalformed;
/** One row, with its note. `held` is the text of the norm it is of (`normText`). */
// canon:rq3rct — Measuring conduct against a norm
export function judgeRow(
  eyes: Eyes,
  pieces: Pieces,
  held: readonly Passage[] | null,
  { requires, did, reading, note }: C.RowAsked,
): Judged<{ readonly row: RowKept; readonly note: Text | null }, RowRefused | "arguments_malformed"> {
  const asks = pieces.at(eyes, requires);
  if (!asks.ok) return asks;
  if (held !== null && !pieces.isWithin(requires, held))
    return refuse("portion_not_in_text", { ...atField("requires"), ...about(requires.document) });
  const done = did === null ? accept(null) : didJudged(eyes, pieces, did);
  if (!done.ok) return done;
  const text = note === null ? accept(null) : textOf(note, "note", "note");
  if (!text.ok) return text;
  return accept({ row: { requires: asks.value, did: done.value, reading, noted: note !== null }, note: text.value });
}
/** What was done: a piece; or a calculation the call can read, which says what it is out of. */
function didJudged(eyes: Eyes, pieces: Pieces, did: C.DidAsked): Judged<NonNullable<RowKept["did"]>, RowRefused> {
  if ("piece" in did) {
    const piece = pieces.at(eyes, did.piece);
    return piece.ok ? accept({ piece: piece.value }) : piece;
  }
  const read = calculationRead(eyes.state, eyes.ctx, did.calculation);
  if (!read.ok) return refuse(read.code, about(did.calculation));
  if (read.value.outOf === null) return refuse("denominator_missing", about(did.calculation));
  return accept({ calculation: did.calculation as CalculationId });
}

type OpenRefused =
  | C.TextMalformed
  | "arguments_malformed"
  | "question_unknown"
  | C.QuestionNotOpen
  | "person_unacknowledged"
  | "project_absent"
  | "not_a_participant"
  | "not_joined"
  | "not_a_session"
  | "capability_missing";
const OPEN_REFUSED: ReadonlySet<string> = new Set([
  "text_malformed",
  "person_unacknowledged",
  "project_absent",
  "not_a_participant",
  "not_joined",
  "not_a_session",
  "capability_missing",
] satisfies readonly OpenRefused[]);
/** A question an unclear outcome leaves open: one that is open, or one opened now, in the determination's project and
 *  about its office, which goes with the determination where that is refused. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
function judgeOpen(
  { state, ctx, project }: Eyes,
  tx: Transaction,
  { office }: ActJudged,
  asked: C.OpenAsked,
): Judged<QuestionId, OpenRefused> {
  if ("question" in asked) {
    const read = questionOf(state.given.inquiries, ctx, asked.question);
    if (!read.ok) return refuse("question_unknown", about(asked.question));
    return read.value.state === "open" ? accept(read.value.id) : refuse("question_not_open", about(asked.question));
  }
  const text = textOf(asked.ask, "question", "note");
  if (!text.ok) return text;
  const opened = openFor(state.given.opener, tx, ctx, {
    ...text.value,
    project,
    about: [{ entity: office }],
    acknowledged: asked.acknowledged,
    of: `open question ${state.drawn()}`,
    surfaced: null,
    legs: null,
    concludesItself: false,
  });
  if (opened.ok) return accept(opened.value.question);
  if (!OPEN_REFUSED.has(opened.code)) throw new TypeError(`determinations: a question was not opened (${opened.code})`);
  return { ...opened, code: opened.code as OpenRefused };
}

/** One norm with its outcome: in the order it is stated, and with nothing that no case could state. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:nh6ewp — The published form of an obligation-against-act finding
function judgeNorm(
  eyes: Eyes,
  tx: Transaction,
  given: { readonly act: ActJudged; readonly day: ActDay; readonly pieces: Pieces; readonly place: number },
  asked: C.NormAsked,
): Judged<
  { readonly norm: NormKept; readonly notes: readonly (readonly [Slot, Text])[] },
  C.DeterminationRefused | OpenRefused
> {
  const { act, day, pieces, place } = given;
  const { outcome } = asked;
  const named = judgeNamed(eyes, act, asked);
  if (!named.ok) return named;
  const applies = normApplies(eyes.state, act, day, named.value, outcome);
  if (!applies.ok) return applies;
  const { norm, portion } = named.value;
  const held = normText(eyes, norm);
  const rows = allOf(asked.rows, (one) => judgeRow(eyes, pieces, held, one));
  if (!rows.ok) return rows;
  const isShown = outcome === "unclear" || rows.value.some(({ row }) => row.did !== null);
  if (rows.value.length === 0 || !isShown) return refuse("rows_missing", about(norm));
  if (outcome === "unclear" && asked.questions.length === 0) return refuse("questions_missing", about(norm));
  if (outcome !== "unclear" && asked.questions.length > 0) return refuse("arguments_malformed", atField("questions"));
  const questions = allOf(asked.questions, (one) => judgeOpen(eyes, tx, act, one));
  if (!questions.ok) return questions;
  return accept({
    norm: {
      place,
      norm,
      portion,
      outcome,
      rows: rows.value.map(({ row }) => row),
      questions: [...new Set(questions.value)],
    },
    notes: rows.value.flatMap(({ note }, at) => (note === null ? [] : [[noteSlot(place, at), note] as const])),
  });
}

// ---- its cause ----

/** Why the act fell short, which only a breach has, and only with what shows it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
function judgeCause(
  eyes: Eyes,
  pieces: Pieces,
  { says, shownBy }: C.CauseAsked,
  norms: readonly NormKept[],
): Judged<{ readonly text: Text; readonly shownBy: readonly C.Evidence[] }, C.DeterminationRefused | OpenRefused> {
  const text = textOf(says, "cause", "statement");
  if (!text.ok) return text;
  if (shownBy.length === 0) return refuse("cause_unshown");
  const shown = allOf(shownBy, (one) => evidenceAt(eyes, pieces, one));
  if (!shown.ok) return shown;
  if (!norms.some(isBreach)) return refuse("cause_of_no_breach");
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
export const piecesInRows = (rows: readonly C.RowAsked[]) =>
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
): Judged<StatedNow, C.DeterminationRefused | OpenRefused> {
  const { state, project } = eyes;
  const shownBy = allOf(asked.act.shownBy, (one) => pieces.at(eyes, one));
  if (!shownBy.ok) return shownBy;
  if (shownBy.value.length === 0) return refuse("act_unshown");

  // canon:zx7qjw — A determination rests on published, held or accepted findings
  if (findings.length === 0) return refuse("findings_missing");
  const rests = allOf(findings, (one) => restNow(state, one));
  if (!rests.ok) return rests;

  if (asked.norms.length === 0) return refuse("norms_malformed");
  const day = actDay(state, act.event);
  const judged = allOf(asked.norms, (one, place) => judgeNorm(eyes, tx, { act, day, pieces, place }, one));
  if (!judged.ok) return judged;
  const norms = judged.value.map(({ norm }) => norm);
  const twice = namedTwice(norms);
  if (twice !== null) return refuse("norms_malformed", about(twice.norm));

  const cause = asked.cause === null ? accept(null) : judgeCause(eyes, pieces, asked.cause, norms);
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
