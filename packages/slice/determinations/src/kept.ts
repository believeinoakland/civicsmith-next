// The records as they are kept, and how they are read back. Nothing here is told to anybody: a record reaches a call
// only through `eyes.ts`, and how it stands is worked out elsewhere (`forms.ts`).
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { EFFECTS } from "./effects.ts";
import type { FindingNamed } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { ACT, CONSEQUENCE, CURE, DETERMINATION, HARMED, JUDGED, RESTS, STATEMENT, STOOD } from "./tables.ts";
import { orNullText, readAs } from "./values.ts";
import { type ActKept, actsOn } from "./words.ts";

type Portion = C.NormShown["portion"];

// ---- a determination ----

export type RowKept = {
  readonly requires: PieceNamed;
  readonly did: { readonly piece: PieceNamed } | { readonly calculation: CalculationId } | null;
  readonly reading: C.RowAsked["reading"];
  /** Whether a note was written on it, under `noteSlot` of its act. */
  readonly noted: boolean;
};
/** One norm as the member found it. `place` is its place in what the determination names. */
export type NormKept = {
  readonly place: number;
  readonly norm: NormId;
  readonly portion: Portion;
  readonly outcome: C.NormOutcome;
  readonly rows: readonly RowKept[];
  readonly questions: readonly QuestionId[];
};
/** What a determination states, as it is kept. */
export type DeterminationStated = {
  readonly project: Id<string>;
  readonly event: EventId;
  readonly office: EntityId;
  readonly shownBy: readonly PieceNamed[];
  readonly norms: readonly NormKept[];
  readonly causeShownBy: readonly C.Evidence[] | null;
  readonly comparison: WorkProposalId | null;
};
export type DeterminationKept = DeterminationStated & {
  readonly n: number;
  readonly determination: C.DeterminationId;
  /** The first of the line it is in. */
  readonly line: C.DeterminationId;
  readonly supersedes: C.DeterminationId | null;
  /** The act that made it. */
  readonly act: C.DeterminationActId;
};

const normIn = (row: Row): NormKept => ({
  place: Number(row.place),
  norm: String(row.norm) as NormId,
  portion: orNullText<string>(row.portion) as Portion,
  outcome: String(row.outcome) as C.NormOutcome,
  rows: readAs(row.rows),
  questions: readAs(row.questions),
});
function determinationIn(state: State, row: Row): DeterminationKept {
  const determination = String(row.determination) as C.DeterminationId;
  return {
    n: Number(row.n),
    determination,
    line: String(row.line) as C.DeterminationId,
    supersedes: orNullText(row.supersedes),
    project: idOf(row.project),
    event: String(row.event) as EventId,
    office: String(row.office) as EntityId,
    shownBy: readAs(row.shown_by),
    norms: state.rows(sql`SELECT * FROM ${JUDGED} WHERE determination = ${determination} ORDER BY place`).map(normIn),
    causeShownBy: row.cause_shown_by === null ? null : readAs(row.cause_shown_by),
    comparison: orNullText(row.comparison),
    act: String(row.act) as C.DeterminationActId,
  };
}
export function determinationKept(state: State, determination: string): DeterminationKept | null {
  const row = state.row(sql`SELECT * FROM ${DETERMINATION} WHERE determination = ${determination}`);
  return row === null ? null : determinationIn(state, row);
}
/** The line a determination is in, from the first to the newest. */
export const lineOf = (state: State, line: string): readonly DeterminationKept[] =>
  state
    .rows(sql`SELECT * FROM ${DETERMINATION} WHERE line = ${line} ORDER BY n`)
    .map((row) => determinationIn(state, row));
/** Which one took a determination's place, or `null`: the one place that says it was superseded. */
export function supersededBy(state: State, determination: string): C.DeterminationId | null {
  const row = state.row(sql`SELECT determination FROM ${DETERMINATION} WHERE supersedes = ${determination}`);
  return row === null ? null : (String(row.determination) as C.DeterminationId);
}
/** The looks at a determination, its making the first, the latest the last: always one at least. */
export function looksAt(state: State, determination: string): readonly [ActKept, ...ActKept[]] {
  const [first, ...more] = actsOn(state, determination).filter((act) => EFFECTS[act.did].look);
  if (first === undefined) throw new TypeError("determinations: a determination no act made");
  return [first, ...more];
}
export const latestLook = (state: State, determination: string): ActKept => {
  const looks = looksAt(state, determination);
  return looks.at(-1) ?? looks[0];
};

// ---- what stood at a look ----

export type RestsKept = FindingNamed & { readonly place: number; readonly pin: C.FindingPin };
/** The findings pinned at a look, in the order they are named. */
export const restsAt = (state: State, look: string): readonly RestsKept[] =>
  state.rows(sql`SELECT * FROM ${RESTS} WHERE act = ${look} ORDER BY place`).map((row) => ({
    arm: String(row.arm) as FindingNamed["arm"],
    work: String(row.work),
    finding: String(row.finding),
    place: Number(row.place),
    pin: String(row.pin) as C.FindingPin,
  }));
/** What else is pinned: a norm's force and binding, by `normKey`; a figure, by the calculation or the fact it is from; a
 *  question, by its id; a piece, by its document and address (`pieceKey`), the copies of that document known by then. And, by its name: what the member who looked could not be told was changed of
 *  a norm (`left`, `changed.ts`), with that by which it bears on the norm; what their look settled of a flag that stands
 *  on (`settled`, `flags.ts`); and what stood unsettled under the flag of the determination that this one took the place
 *  of (`flagged`). */
export type StoodWhat = "norm" | "figure" | "question" | "piece" | "left" | "settled" | "flagged";
export type Pinned = { readonly what: StoodWhat; readonly name: string; readonly pin: string };
/** What stood, at the latest look that pinned anything of it, of what a determination or a part of its harm names, but
 *  for its pieces, each of which is pinned by itself (`copiesKnown`). */
export function stoodOf(
  state: State,
  about: string,
): { readonly act: string; readonly pins: readonly Pinned[] } | null {
  const last = state.row(
    sql`SELECT s.act FROM ${STOOD} s JOIN ${ACT} a ON a.act = s.act WHERE s.about = ${about} AND s.what <> 'piece' ORDER BY a.n DESC LIMIT 1`,
  );
  if (last === null) return null;
  const act = String(last.act);
  const pins = state.rows(
    sql`SELECT what, name, pin FROM ${STOOD} WHERE about = ${about} AND act = ${act} AND what <> 'piece'`,
  );
  return {
    act,
    pins: pins.map((row) => ({ what: String(row.what) as StoodWhat, name: String(row.name), pin: String(row.pin) })),
  };
}

/** The figures that a record names, each with what stood of it at the latest look. */
export const figuresPinned = (
  state: State,
  about: string,
): readonly { readonly name: string; readonly from: C.FigureFrom; readonly pin: C.FigurePin }[] =>
  (stoodOf(state, about)?.pins ?? [])
    .filter(({ what }) => what === "figure")
    .map(({ name, pin }) => ({
      name,
      from: (name.startsWith("CALC-") ? { calculation: name } : { fact: name }) as C.FigureFrom,
      pin: pin as C.FigurePin,
    }));

/** Of the copies of a piece's document those by which nothing is told of it any more: `known`, which were there as it was
 *  first named, whatever stands in them; and `gone`, which were found to hold it no longer, as a member was told who then
 *  looked. */
export type CopiesPin = { readonly known: readonly string[]; readonly gone: readonly string[] };
/** The copies settled when a piece was last pinned for what names it, or `null` where it never was. */
export function copiesKnown(state: State, about: string, piece: string): CopiesPin | null {
  const row = state.row(
    sql`SELECT s.pin FROM ${STOOD} s JOIN ${ACT} a ON a.act = s.act WHERE s.about = ${about} AND s.what = 'piece' AND s.name = ${piece} ORDER BY a.n DESC LIMIT 1`,
  );
  return row === null ? null : readAs<CopiesPin>(row.pin);
}

/** Pins at a look what a determination rests on, or what one part of its harm names. A pin is worked out before the
 *  transaction, where it had to be waited for, and is judged again inside it. */
export function keepRests(
  tx: Transaction,
  look: C.DeterminationActId,
  determination: string,
  rests: readonly (FindingNamed & { readonly pin: C.FindingPin })[],
): void {
  for (const [place, { arm, work, finding, pin }] of rests.entries())
    runIn(
      tx,
      sql`INSERT INTO ${RESTS} (act, place, determination, arm, work, finding, pin) VALUES (${look}, ${place}, ${determination}, ${arm}, ${work}, ${finding}, ${pin})`,
    );
}
export function keepStood(tx: Transaction, look: C.DeterminationActId, about: string, pins: readonly Pinned[]): void {
  for (const { what, name, pin } of pins)
    runIn(
      tx,
      sql`INSERT INTO ${STOOD} (act, about, what, name, pin) VALUES (${look}, ${about}, ${what}, ${name}, ${pin}) ON CONFLICT DO NOTHING`,
    );
}

// ---- a part of a harm ----

/** Whom a part reached, short of its words (`affected` of its act). A person is gone once they were expunged. */
export type AffectedKept =
  | { readonly is: "class" | "fund" | "program" | "service"; readonly entity: EntityId | null }
  | { readonly is: "body"; readonly entity: EntityId }
  | { readonly is: "person"; readonly named: { readonly entity: EntityId; readonly in: PieceNamed } | null };
/** What it is measured in, short of the words of `each`. */
export type MeasureKept =
  Exclude<C.MeasureAsked, { readonly each: C.Wording }> | { readonly in: "benefits" | "services" | "count" };
/** How much, short of the words of `how` and `undetermined`. */
export type ExtentKept =
  | { readonly state: "computed"; readonly from: C.FigureFrom }
  | {
      readonly state: "assessed";
      readonly least: string;
      readonly most: string;
      readonly restsOn: readonly C.Evidence[];
    }
  | { readonly state: "undetermined" };
export type ConsequenceStated = {
  readonly norm: NormId;
  readonly portion: Portion;
  readonly affected: AffectedKept;
  readonly measure: MeasureKept;
  readonly extent: ExtentKept;
  readonly period: { readonly from: string | null; readonly to: string | null };
  /** The question by which the harm came of the act, and which answer of it the member read. */
  readonly followsBy: { readonly question: QuestionId; readonly answer: string | null } | null;
};
export type ConsequenceKept = ConsequenceStated & {
  readonly n: number;
  readonly consequence: C.ConsequenceId;
  /** The determination it was recorded under. Which one it is read under now is worked out from the line. */
  readonly determination: C.DeterminationId;
  readonly replaces: C.ConsequenceId | null;
  readonly act: C.DeterminationActId;
};

function affectedIn(state: State, row: Row): AffectedKept {
  const is = String(row.affected) as AffectedKept["is"];
  if (is === "body") return { is, entity: String(row.entity) as EntityId };
  if (is !== "person") return { is, entity: orNullText(row.entity) };
  const harmed = state.row(sql`SELECT * FROM ${HARMED} WHERE consequence = ${String(row.consequence)}`);
  const named = harmed === null ? null : { entity: String(harmed.entity) as EntityId, in: pieceIn(harmed) };
  return { is, named };
}
const pieceIn = (row: Row): PieceNamed =>
  ({ document: String(row.document), address: String(row.address) }) as unknown as PieceNamed;
function consequenceIn(state: State, row: Row): ConsequenceKept {
  const question = orNullText<QuestionId>(row.question);
  return {
    n: Number(row.n),
    consequence: String(row.consequence) as C.ConsequenceId,
    determination: String(row.determination) as C.DeterminationId,
    norm: String(row.norm) as NormId,
    portion: orNullText<string>(row.portion) as Portion,
    affected: affectedIn(state, row),
    measure: readAs(row.measure),
    extent: readAs(row.extent),
    period: { from: orNullText(row.period_from), to: orNullText(row.period_to) },
    followsBy: question === null ? null : { question, answer: orNullText(row.answer) },
    replaces: orNullText(row.replaces),
    act: String(row.act) as C.DeterminationActId,
  };
}
export function consequenceKept(state: State, consequence: string): ConsequenceKept | null {
  const row = state.row(sql`SELECT * FROM ${CONSEQUENCE} WHERE consequence = ${consequence}`);
  return row === null ? null : consequenceIn(state, row);
}
/** Every part ever recorded on a determination itself, the replaced ones with it, the oldest first. */
export const partsRecordedOn = (state: State, determination: string): readonly ConsequenceKept[] =>
  state
    .rows(sql`SELECT * FROM ${CONSEQUENCE} WHERE determination = ${determination} ORDER BY n`)
    .map((row) => consequenceIn(state, row));
/** Which part took a part's place, or `null`: the one place that says it was replaced. */
export function replacedBy(state: State, consequence: string): C.ConsequenceId | null {
  const row = state.row(sql`SELECT consequence FROM ${CONSEQUENCE} WHERE replaces = ${consequence}`);
  return row === null ? null : (String(row.consequence) as C.ConsequenceId);
}

export type StatementKept = {
  readonly act: C.DeterminationActId;
  readonly addressed: boolean;
  readonly how: C.PutRight | null;
  readonly shownBy: readonly C.Evidence[];
};
/** What was said of whether a part was put right, the latest first. */
export function statementsOn(state: State, consequence: string): readonly StatementKept[] {
  const kept = new Map(
    state.rows(sql`SELECT * FROM ${STATEMENT} WHERE consequence = ${consequence}`).map((row) => [String(row.act), row]),
  );
  return actsOn(state, consequence)
    .flatMap(({ act }) => {
      const row = kept.get(act);
      if (row === undefined) return [];
      return [
        {
          act,
          addressed: row.addressed === 1,
          how: orNullText<C.PutRight>(row.how),
          shownBy: readAs<readonly C.Evidence[]>(row.shown_by),
        },
      ];
    })
    .reverse();
}

// ---- a cure ----

export type CureKept = {
  /** The act that linked it, which names it. */
  readonly cure: C.DeterminationActId;
  readonly breach: C.DeterminationId;
  readonly norm: NormId;
  readonly portion: Portion;
  readonly by: C.DeterminationId;
  /** The act that ended it, or `null`. */
  readonly ended: C.DeterminationActId | null;
};
const cureIn = (row: Row): CureKept => ({
  cure: String(row.cure) as C.DeterminationActId,
  breach: String(row.breach) as C.DeterminationId,
  norm: String(row.norm) as NormId,
  portion: orNullText<string>(row.portion) as Portion,
  by: String(row.cured_by) as C.DeterminationId,
  ended: orNullText(row.ended),
});
export function cureKept(state: State, cure: string): CureKept | null {
  const row = state.row(sql`SELECT * FROM ${CURE} WHERE cure = ${cure}`);
  return row === null ? null : cureIn(row);
}
/** The cures linked to a determination itself: as the breach they cure, or as what cured one. */
export const curesLinkedTo = (state: State, breach: string): readonly CureKept[] =>
  state
    .rows(sql`SELECT c.* FROM ${CURE} c JOIN ${ACT} a ON a.act = c.cure WHERE c.breach = ${breach} ORDER BY a.n`)
    .map(cureIn);
export const curesLinkedBy = (state: State, by: string): readonly CureKept[] =>
  state
    .rows(sql`SELECT c.* FROM ${CURE} c JOIN ${ACT} a ON a.act = c.cure WHERE c.cured_by = ${by} ORDER BY a.n`)
    .map(cureIn);
