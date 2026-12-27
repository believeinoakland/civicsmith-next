// The records as they are kept, and how they are read back. Nothing here is told to anybody: a record reaches a call
// only through `eyes.ts`, and how it stands is worked out elsewhere (`forms.ts`).
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { EFFECTS } from "./effects.ts";
import type { FindingNamed } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { ACT, CAUSE, DETERMINATION, JUDGED, RESTS, STOOD } from "./tables.ts";
import { orNullText, readAs } from "./values.ts";
import { type ActKept, actsOn } from "./words.ts";

type Portion = C.NormShown["portion"];

// ---- a determination ----

export type RowKept = {
  readonly requires: PieceNamed;
  readonly did: { readonly piece: PieceNamed } | { readonly calculation: CalculationId } | null;
  /** Whether a note was written on it, under `noteSlot` of its act. */
  readonly noted: boolean;
};
/** One norm set beside the act. `place` is its place in what the determination names. */
export type NormKept = {
  readonly place: number;
  readonly norm: NormId;
  readonly portion: Portion;
  readonly rows: readonly RowKept[];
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
  /** Which act wrote why the act fell short, as it stands now, and what shows it; `null` for none. */
  readonly cause: { readonly act: C.DeterminationActId; readonly shownBy: readonly C.Evidence[] } | null;
};

const normIn = (row: Row): NormKept => ({
  place: Number(row.place),
  norm: String(row.norm) as NormId,
  portion: orNullText<string>(row.portion) as Portion,
  rows: readAs(row.rows),
});
/** What was last said of the cause: as the determination was made, or since (`CAUSE`). */
function causeIn(state: State, row: Row): DeterminationKept["cause"] {
  const last = state.row(
    sql`SELECT act, shown_by FROM ${CAUSE} WHERE determination = ${String(row.determination)} ORDER BY n DESC LIMIT 1`,
  );
  const [act, shownBy] = last === null ? [row.act, row.cause_shown_by] : [last.act, last.shown_by];
  return shownBy === null || shownBy === undefined
    ? null
    : { act: String(act) as C.DeterminationActId, shownBy: readAs(shownBy) };
}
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
    cause: causeIn(state, row),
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
/** What else is pinned: a norm's force and binding, by `normKey`; by the same name, how many outcomes it had had, by which
 *  version of which list it read and what was unread for it (`answers`, `answers.ts`); a figure, by the calculation or the fact it is from; a
 *  question, by its id; a piece, by its document and address (`pieceKey`), the copies of that document known by then. And, by its name: what the member who looked could not be told was changed of
 *  a norm (`left`, `changed.ts`), with that by which it bears on the norm; what their look settled of a flag that stands
 *  on (`settled`, `flags.ts`); and what stood unsettled under the flag of the determination that this one took the place
 *  of (`flagged`). */
export type StoodWhat = "norm" | "answers" | "figure" | "question" | "piece" | "left" | "settled" | "flagged";
export type Pinned = { readonly what: StoodWhat; readonly name: string; readonly pin: string };
/** What stood, at the latest look that pinned anything of it, of what a determination names, but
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

/** Pins at a look what a determination rests on. A pin is worked out before the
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
