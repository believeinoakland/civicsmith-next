// One kind of one part, or one other thing owed, as a turn does it: what it reads from, how it lands, and how a step that
// fails ends.
import type { Extent } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { mayLand, standDown } from "../landing.ts";
import { type ContentRow, contentRow } from "../names.ts";
import { unitsAt } from "../places.ts";
import { beginTry, failTry, goOn, type Held, passTry, takeBackTry } from "../queue.ts";
import { type HeldText, textHeld } from "../standing.ts";
import type { State } from "../state.ts";
import type { UnitRow } from "../units.ts";
import { accept } from "../values.ts";
import { type GivenKind, givenBy, givenRow, type Thing } from "./given.ts";
import { compareOrders, datesOwed, kindsHeld, type PartRow, setDated, setKind } from "./held.ts";

/** What a turn holds: the row it has claimed, the text as it stood when it began, and when it is to stop. */
export type Turn = {
  readonly state: State;
  readonly ctx: CallContext;
  readonly held: Held;
  readonly until: number;
  readonly text: HeldText;
};
export type Job = Turn & { readonly part: PartRow };
/** Whether the turn goes on; at `stop` its row has been moved. */
export type Went = "on" | "stop";
/** Why a kind could not be done, as the contract names it: a code of this package's or of another's. */
export type Why = Extract<C.InterpretStands, { readonly stands: "not_done" }>["why"];

/** Lands something, where it still may: the document is in use, the claim is the turn's own, and its text is of the
 *  reading the turn began with. Where another reading took its place, the row is due at once and nothing is written. */
export function land(turn: Turn, step: string | null, write: (tx: Transaction) => void): Went {
  const { state, ctx, held, text } = turn;
  const landed = state.transact(null, (tx) => {
    const may = mayLand(state, ctx, held);
    if (!may.may) {
      standDown(state, tx, held, may.why, step);
      return accept<Went>("stop");
    }
    const now = textHeld(state, held.document);
    if (!now.ok || now.value.reading !== text.reading) {
      if (step !== null) takeBackTry(tx, held, step);
      goOn(state, tx, held);
      return accept<Went>("stop");
    }
    write(tx);
    return accept<Went>("on");
  });
  return landed.value;
}
/** The time of the turn is over, and there is more. */
export const leave = (turn: Turn): "stop" => {
  land(turn, null, (tx) => goOn(turn.state, tx, turn.held));
  return "stop";
};

/** Begins a step's try, and says by what code it is spent, where it is. */
export function tryStep(turn: Pick<Turn, "state" | "held">, step: string): "go" | "stop" | { readonly spent: string } {
  const go = beginTry(turn.state, turn.held, step);
  if (go.go) return "go";
  return go.why === "lost" ? "stop" : { spent: go.code };
}
/** A step failed that may pass: it is tried again later, or, at its last try, `end` states its end. */
export function failed(turn: Turn, step: string, code: string, end: (tx: Transaction) => void): Went {
  let went: Went = "stop";
  const landed = land(turn, step, (tx) => {
    if (failTry(turn.state, tx, turn.held, step, code) === "again") return;
    passTry(tx, turn.held, step);
    end(tx);
    went = "on";
  });
  return landed === "stop" ? "stop" : went;
}

/** Writes how a kind of a part came out. Dates that were done and are owed for one reason more stay done: the reason is
 *  settled by itself, and nothing shows that there was one. */
export function settle(job: Job, tx: Transaction, kind: C.InterpretKind, to: C.InterpretStands): void {
  const { state, part, text } = job;
  if (kind === "dates") for (const reason of datesOwed(state, part)) setDated(tx, reason, "refused");
  const now = kindsHeld(state, part).find((one) => one.kind === kind)?.state.stands;
  if (now === "waiting") setKind(tx, part, kind, to, text.reading);
}
export const notDone = (why: string): C.InterpretStands => ({ stands: "not_done", why: why as Why });
type Through = NonNullable<NonNullable<ContentRow["content"]>["through"]>;
/** How far the reader of the document's kind was given its text, `null` where it was given all. */
export const throughOf = ({ state, text }: Pick<Turn, "state" | "text">): Through | null =>
  contentRow(state, text)?.content?.through ?? null;
/** Whether a unit stands past there, or, where nothing tells how far that is, may. */
const mayBePast = (through: Through, { order }: Pick<UnitRow, "order">): boolean =>
  through === "unknown" || compareOrders(order, through) > 0;
/** Whether the reader of the document's kind was given all the text at a place. */
export function isGivenWhole(turn: Turn, place: Extent): boolean {
  const through = throughOf(turn);
  if (through === null) return true;
  for (const unit of unitsAt(turn.state, turn.text, place)) if (mayBePast(through, unit)) return false;
  return true;
}
/** What a part gave from an earlier reading, at places that the reader of its kind was not given this time or may not have
 *  been: that says nothing of whether the document still has it there. */
export function givenPast(job: Job, kind: GivenKind, giver: string): readonly Thing[] {
  const { state, text } = job;
  const through = throughOf(job);
  if (through === null) return [];
  return givenBy(state, text.document, kind, giver).flatMap((digest) => {
    const row = givenRow(state, text.document, kind, digest);
    if (row === null) return [];
    const { passage, basis } = row.value as { readonly [of in "passage" | "basis"]?: { readonly extent: unknown } };
    const [unit] = unitsAt(state, text, (passage ?? basis)?.extent as Extent);
    return unit === undefined || !mayBePast(through, unit) ? [] : [row];
  });
}
/** Why a kind is not done of a part that its document's reader was given in part, or not at all, whatever was found of it:
 *  the bound of that reader's look. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const GIVEN_IN_PART: C.TextLookBound = "text_given_in_part";
/** Whether any text was read at a place. */
export const isReadAt = (turn: Turn, place: Extent): boolean =>
  unitsAt(turn.state, turn.text, place).next().done !== true;
