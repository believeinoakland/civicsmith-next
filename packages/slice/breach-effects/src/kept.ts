// The records as they are kept, and how they are read back. Nothing here is told to anybody: a record reaches a call only
// through `eyes.ts`.

import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PieceNamed } from "@civicsmith/slice-content";
import type * as D from "@civicsmith/slice-determinations";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { DatedFactId, EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { runIn, type State } from "./state.ts";
import { ACT, CONSEQUENCE, CURE, HARMED, STATEMENT, STOOD } from "./tables.ts";
import { orNullText, readAs } from "./values.ts";
import { actsOn } from "./words.ts";

type Portion = D.NormShown["portion"];

// ---- what stood at a look ----

/** What is pinned of what a part names: a figure, by the calculation or the fact it is from; a piece, by its document and
 *  address (`pieceKey`), the copies of that document known by then. And, by its name, what a look settled of a flag that
 *  stands on (`settled`), and what stood unsettled under the flag of the part this one took the place of (`flagged`). */
export type StoodWhat = "figure" | "piece" | "settled" | "flagged";
export type Pinned = { readonly what: StoodWhat; readonly name: string; readonly pin: string };
/** What stood, at the latest look that pinned anything of it, of what a part names, but
 *  for its pieces, each of which is pinned by itself (`copiesKnown`). */
function stoodOf(state: State, about: string): { readonly act: string; readonly pins: readonly Pinned[] } | null {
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
): readonly { readonly name: string; readonly from: D.FigureFrom; readonly pin: D.FigurePin }[] =>
  (stoodOf(state, about)?.pins ?? [])
    .filter(({ what }) => what === "figure")
    .map(({ name, pin }) => ({
      name,
      from: (name.startsWith("CALC-") ? { calculation: name } : { fact: name }) as D.FigureFrom,
      pin: pin as D.FigurePin,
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

export function keepStood(tx: Transaction, look: D.DeterminationActId, about: string, pins: readonly Pinned[]): void {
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
  Exclude<C.MeasureAsked, { readonly each: D.Wording }> | { readonly in: "benefits" | "services" | "count" };
/** How much, short of the words of `how` and `undetermined`. */
export type ExtentKept =
  | { readonly state: "computed"; readonly from: D.FigureFrom }
  | {
      readonly state: "assessed";
      readonly least: string;
      readonly most: string;
      readonly restsOn: readonly D.Evidence[];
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
  readonly determination: D.DeterminationId;
  readonly replaces: C.ConsequenceId | null;
  readonly act: D.DeterminationActId;
};

function affectedIn(state: State, row: Row): AffectedKept {
  const is = String(row.affected) as AffectedKept["is"];
  if (is === "body") return { is, entity: String(row.entity) as EntityId };
  if (is !== "person") return { is, entity: orNullText(row.entity) };
  const harmed = state.row(sql`SELECT * FROM ${HARMED} WHERE consequence = ${String(row.consequence)}`);
  const named =
    harmed === null
      ? null
      : { entity: String(harmed.entity) as EntityId, in: pieceAt(harmed.document, harmed.address) };
  return { is, named };
}
const pieceAt = (document: unknown, address: unknown): PieceNamed =>
  ({ document: String(document), address: String(address) }) as unknown as PieceNamed;
function consequenceIn(state: State, row: Row): ConsequenceKept {
  const question = orNullText<QuestionId>(row.question);
  return {
    n: Number(row.n),
    consequence: String(row.consequence) as C.ConsequenceId,
    determination: String(row.determination) as D.DeterminationId,
    norm: String(row.norm) as NormId,
    portion: orNullText<string>(row.portion) as Portion,
    affected: affectedIn(state, row),
    measure: readAs(row.measure),
    extent: readAs(row.extent),
    period: { from: orNullText(row.period_from), to: orNullText(row.period_to) },
    followsBy: question === null ? null : { question, answer: orNullText(row.answer) },
    replaces: orNullText(row.replaces),
    act: String(row.act) as D.DeterminationActId,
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
  readonly act: D.DeterminationActId;
  readonly addressed: boolean;
  readonly how: C.PutRight | null;
  readonly shownBy: readonly D.Evidence[];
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
          shownBy: readAs<readonly D.Evidence[]>(row.shown_by),
        },
      ];
    })
    .reverse();
}

// ---- a cure ----

/** The office's own document that shows the act undone: the piece; the dated fact that gave the document's day; and the
 *  event, stated by it, by which the record told that it is the office's. */
export type UndoneKept = {
  readonly undone: PieceNamed;
  readonly dated: DatedFactId;
  readonly shownIn: EventId;
};
export type CureKept = {
  /** The act that linked it, which names it. */
  readonly cure: D.DeterminationActId;
  readonly breach: D.DeterminationId;
  readonly norm: NormId;
  readonly portion: Portion;
  readonly by: { readonly followed: D.DeterminationId } | UndoneKept;
  /** The act that ended it, or `null`. */
  readonly ended: D.DeterminationActId | null;
};
const cureIn = (row: Row): CureKept => ({
  cure: String(row.cure) as D.DeterminationActId,
  breach: String(row.breach) as D.DeterminationId,
  norm: String(row.norm) as NormId,
  portion: orNullText<string>(row.portion) as Portion,
  by:
    row.undone_document === null
      ? { followed: String(row.curing) as D.DeterminationId }
      : {
          undone: pieceAt(row.undone_document, row.undone_address),
          dated: String(row.dated) as DatedFactId,
          shownIn: String(row.shown_in) as EventId,
        },
  ended: orNullText(row.ended),
});
export function cureKept(state: State, cure: string): CureKept | null {
  const row = state.row(sql`SELECT * FROM ${CURE} WHERE cure = ${cure}`);
  return row === null ? null : cureIn(row);
}
/** The cures linked to a determination itself: as the breach they cure, or as that of the later act that cured one. */
export const curesLinkedTo = (state: State, breach: string): readonly CureKept[] =>
  state
    .rows(sql`SELECT c.* FROM ${CURE} c JOIN ${ACT} a ON a.act = c.cure WHERE c.breach = ${breach} ORDER BY a.n`)
    .map(cureIn);
export const curesLinkedBy = (state: State, by: string): readonly CureKept[] =>
  state
    .rows(sql`SELECT c.* FROM ${CURE} c JOIN ${ACT} a ON a.act = c.cure WHERE c.curing = ${by} ORDER BY a.n`)
    .map(cureIn);
