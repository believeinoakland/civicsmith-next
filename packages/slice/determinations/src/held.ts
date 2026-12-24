// What the rows of each record hold as JSON, in the terms of the contract but for a member's words, each of which is
// named by its place (`Slot`) and stands apart.
import type { PortionPath } from "@civicsmith/found-passages";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DraftMark, WorkProposalId } from "@civicsmith/kernel-work";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { ImportedFindingRef } from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-publication";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { DeterminationsState } from "./state.ts";
import { CONSEQUENCE, CURE, DETERMINATION, SUCCESS } from "./tables.ts";
import { bit, idOf, json, textOrNull } from "./values.ts";

/** Where a text a member wrote stands: the act, its place in what that act states, and the mark of its draft. */
export type Slot = { readonly act: C.DeterminationActId; readonly place: string; readonly drafted: DraftMark | null };

export type HeldRow = {
  readonly requires: PieceNamed;
  readonly did: { readonly piece: PieceNamed } | { readonly calculation: CalculationId } | null;
  readonly reading: C.RowAsked["reading"];
  readonly note: Slot | null;
};
export type HeldNorm = {
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly outcome: C.NormOutcome;
  readonly rows: readonly HeldRow[];
  readonly questions: readonly QuestionId[];
};
/** A finding as the act that named it found it. */
export type HeldRest =
  | { readonly from: "published"; readonly at: EditionRef; readonly finding: QuestionId }
  | ({ readonly from: "held" } & C.HeldFinding)
  | { readonly from: "accepted"; readonly finding: ImportedFindingRef };
export type HeldClaim = { readonly says: Slot; readonly shownBy: readonly C.Evidence[] };

export type SaysDetermination = {
  readonly shownBy: readonly PieceNamed[];
  readonly rests: readonly HeldRest[];
  readonly norms: readonly HeldNorm[];
  readonly cause: HeldClaim | null;
  readonly comparison: { readonly proposal: WorkProposalId; readonly machine: boolean } | null;
  /** Why it took another's place. */
  readonly why: Slot | null;
};
export type Determination = {
  readonly n: number;
  readonly id: C.DeterminationId;
  readonly project: string;
  readonly event: EventId;
  readonly office: EntityId;
  readonly by: string;
  readonly at: Instant;
  readonly act: C.DeterminationActId;
  readonly says: SaysDetermination;
  readonly supersedes: C.DeterminationId | null;
  readonly supersededBy: C.DeterminationId | null;
  readonly lookedBy: string;
  readonly lookedAt: Instant;
  readonly stood: Stood;
  readonly unsettledAt: Instant | null;
  readonly unsettled: number;
  /** Whether the check behind a finding was noted as one that couldn't be read. */
  readonly isUnread: boolean;
};
/** How what a record names stood when somebody last looked, as the whole record read it then: how far the feed of
 *  imported cases had come; the pieces and figures that had moved already; when each question's answers were made; what
 *  each norm answered; and what the event said. */
export type Stood = {
  readonly imports: number;
  readonly moved: readonly string[];
  readonly questions: Readonly<Record<string, string | null>>;
  readonly norms: Readonly<Record<string, string>>;
  readonly event: string | null;
};

export type SaysConsequence = {
  readonly affected:
    | {
        readonly is: "class" | "fund" | "program" | "service";
        readonly says: Slot;
        readonly entity: EntityId | null;
      }
    | { readonly is: "body"; readonly entity: EntityId }
    | { readonly is: "person"; readonly entity: EntityId; readonly namedIn: PieceNamed };
  readonly measure:
    | Exclude<C.MeasureAsked, { readonly each: C.Wording }>
    | { readonly in: "benefits" | "services" | "count"; readonly each: Slot };
  readonly extent:
    | { readonly state: "computed"; readonly from: C.FigureRead["from"] }
    | {
        readonly state: "assessed";
        readonly least: string;
        readonly most: string;
        readonly how: Slot;
        readonly restsOn: readonly C.Evidence[];
      }
    | { readonly state: "undetermined"; readonly why: Slot };
  readonly period: C.ConsequenceShown["period"];
  readonly followsBy: QuestionId | null;
  /** Why it took another's place. */
  readonly why: Slot | null;
};
export type Consequence = {
  readonly n: number;
  readonly id: C.ConsequenceId;
  readonly project: string;
  readonly determination: C.DeterminationId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly by: string;
  readonly at: Instant;
  readonly act: C.DeterminationActId;
  readonly says: SaysConsequence;
  readonly stood: Stood;
  readonly replaces: C.ConsequenceId | null;
  readonly replacedBy: C.ConsequenceId | null;
};
export type SaysAddressed = {
  readonly how: C.PutRight | null;
  readonly why: Slot;
  readonly shownBy: readonly C.Evidence[];
};

export type SaysSuccess = {
  readonly matter: NonNullable<C.SuccessShown["matter"]>;
  readonly says: Slot;
  readonly on: string;
  readonly shownBy: readonly C.Evidence[];
  readonly figures: readonly { readonly label: Slot; readonly from: C.FigureRead["from"] }[];
  readonly sequence: Slot | null;
  readonly cause: HeldClaim | null;
  readonly why: Slot | null;
};
export type Success = {
  readonly n: number;
  readonly id: C.SuccessId;
  readonly project: string;
  readonly by: string;
  readonly at: Instant;
  readonly act: C.DeterminationActId;
  readonly says: SaysSuccess;
  readonly replaces: C.SuccessId | null;
  readonly replacedBy: C.SuccessId | null;
};

export type Cure = {
  readonly n: number;
  readonly id: C.DeterminationActId;
  readonly breach: C.DeterminationId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly curedBy: C.DeterminationId;
  readonly by: string;
  readonly at: Instant;
  readonly why: Slot | null;
  readonly ended: { readonly by: string; readonly at: Instant; readonly why: Slot } | null;
};

// ---- the rows read ----

export const determinationRead = (row: Row): Determination => ({
  n: Number(row.n),
  id: String(row.determination) as C.DeterminationId,
  project: String(row.project),
  event: idOf(row.event) as EventId,
  office: idOf(row.office) as EntityId,
  by: String(row.by_actor),
  at: String(row.at) as Instant,
  act: String(row.act) as C.DeterminationActId,
  says: json(row.says),
  supersedes: textOrNull(row.supersedes),
  supersededBy: textOrNull(row.superseded_by),
  lookedBy: String(row.looked_by),
  lookedAt: String(row.looked_at) as Instant,
  stood: json(row.stood),
  unsettledAt: textOrNull(row.unsettled_at),
  unsettled: Number(row.unsettled),
  isUnread: bit(row.unread),
});
export const consequenceRead = (row: Row): Consequence => ({
  n: Number(row.n),
  id: String(row.consequence) as C.ConsequenceId,
  project: String(row.project),
  determination: String(row.determination) as C.DeterminationId,
  norm: String(row.norm) as NormId,
  portion: textOrNull(row.portion),
  by: String(row.by_actor),
  at: String(row.at) as Instant,
  act: String(row.act) as C.DeterminationActId,
  says: json(row.says),
  stood: json(row.stood),
  replaces: textOrNull(row.replaces),
  replacedBy: textOrNull(row.replaced_by),
});
export const successRead = (row: Row): Success => ({
  n: Number(row.n),
  id: String(row.success) as C.SuccessId,
  project: String(row.project),
  by: String(row.by_actor),
  at: String(row.at) as Instant,
  act: String(row.act) as C.DeterminationActId,
  says: json(row.says),
  replaces: textOrNull(row.replaces),
  replacedBy: textOrNull(row.replaced_by),
});
export const cureRead = (row: Row): Cure => ({
  n: Number(row.n),
  id: String(row.cure) as C.DeterminationActId,
  breach: String(row.breach) as C.DeterminationId,
  norm: String(row.norm) as NormId,
  portion: textOrNull(row.portion),
  curedBy: String(row.cured_by) as C.DeterminationId,
  by: String(row.by_actor),
  at: String(row.at) as Instant,
  why: json(row.says),
  ended:
    row.ended_by === null || row.ended_by === undefined
      ? null
      : { by: String(row.ended_by), at: String(row.ended_at) as Instant, why: json(row.ended_says) },
});

const one = <T>(row: Row | null, made: (row: Row) => T): T | null => (row === null ? null : made(row));
export const determinationHeld = (state: DeterminationsState, id: string): Determination | null =>
  one(state.row(sql`SELECT * FROM ${DETERMINATION} WHERE determination = ${id}`), determinationRead);
export const consequenceHeld = (state: DeterminationsState, id: string): Consequence | null =>
  one(state.row(sql`SELECT * FROM ${CONSEQUENCE} WHERE consequence = ${id}`), consequenceRead);
export const successHeld = (state: DeterminationsState, id: string): Success | null =>
  one(state.row(sql`SELECT * FROM ${SUCCESS} WHERE success = ${id}`), successRead);
export const cureHeld = (state: DeterminationsState, id: string): Cure | null =>
  one(state.row(sql`SELECT * FROM ${CURE} WHERE cure = ${id}`), cureRead);
/** The parts of a determination's consequences, in the order they were recorded, the replaced ones among them. */
export const partsOf = (state: DeterminationsState, determination: string): readonly Consequence[] =>
  state.rows(sql`SELECT * FROM ${CONSEQUENCE} WHERE determination = ${determination} ORDER BY n`).map(consequenceRead);
export const curesWhere = (state: DeterminationsState, which: { breach: string } | { by: string }): readonly Cure[] =>
  state
    .rows(
      "breach" in which
        ? sql`SELECT * FROM ${CURE} WHERE breach = ${which.breach} ORDER BY n`
        : sql`SELECT * FROM ${CURE} WHERE cured_by = ${which.by} ORDER BY n`,
    )
    .map(cureRead);

/** A norm with a portion of it, as one key. */
export const normKey = (norm: string, portion: string | null): string => JSON.stringify([norm, portion]);
export const pieceKey = ({ document, address }: { readonly document: string; readonly address: string }): string =>
  `${document} ${address}`;
