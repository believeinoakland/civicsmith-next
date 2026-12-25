// The record's flag on a question: what stands under it, what of a published edition's move the record can't say, and its
// clearing.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CascadeEvent, cascade, flagOn, recordReevaluation } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { INQUIRY_ID } from "./declare.ts";
import { runIn, State, viewOf } from "./state.ts";
import { EDITION_MOVED } from "./tables.ts";
import { must } from "./values.ts";

type Event = Pick<C.HeldFlagEvent, "cause" | "source" | "at">;
type Became = NonNullable<C.HeldFlagEvent["edition"]>["became"];

/** Every event under the flag on a bundle, oldest first. */
export function eventsOn(state: State, ctx: CallContext, bundle: Id<string>): readonly Event[] {
  const flag = must(flagOn(state.given.record, ctx, bundle), "a flag");
  if (flag === null) return [];
  return [{ ...flag.event, at: flag.setAt }, ...flag.later.map(({ event, at }) => ({ ...event, at }))];
}

/** What a move of an edition is to what rests on its case. An order says something of the edition, which stands. */
const CAUSE: Readonly<Record<Became, CascadeEvent["cause"]>> = {
  superseded: "upstream_retraction",
  withdrawn: "upstream_retraction",
  deleted: "upstream_retraction",
  withheld: "source_status",
};
/** Flags all that rests on an edition's case, and keeps which edition moved and how, since the event names the case
 *  alone; or does nothing for a move that was set off before, which a copy put back reads again from the first. It
 *  answers what was flagged. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export function setOffMove(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { at, became, moved }: { readonly at: EditionRef; readonly became: Became; readonly moved: string },
): readonly Id<string>[] {
  const [done] = state.rows(
    sql`SELECT 1 FROM ${EDITION_MOVED} WHERE published_case = ${at.case} AND edition = ${at.edition} AND became = ${became} AND moved = ${moved}`,
  );
  if (done !== undefined) return [];
  const event: CascadeEvent = { cause: CAUSE[became], source: at.case };
  const { flagged } = must(cascade(state.given.record, tx, ctx, event), "a cascade of an edition");
  // The record gives an event its instant, which is read from what it flagged; nobody asks after one that flagged none.
  const [first] = flagged;
  const setOff = first === undefined ? null : (eventsOn(state, ctx, first).at(-1)?.at ?? null);
  runIn(
    tx,
    sql`INSERT INTO ${EDITION_MOVED} (published_case, edition, became, moved, at) VALUES (${at.case}, ${at.edition}, ${became}, ${moved}, ${setOff})`,
  );
  return flagged;
}

// canon:cqpe2q — A cascade flags every direct dependent
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export const heldFlag: typeof C.heldFlag = (held, question) => {
  const state = State.of(held);
  const alike = (a: Event, b: Event) => a.source === b.source && a.at === b.at;
  const all = eventsOn(state, state.given.whole(), question);
  // One retirement can set off two, the record's own and this package's (`flagOthers`), in one act and at one instant.
  const events = all.filter(
    (event, place) =>
      !parseId(INQUIRY_ID, event.source).ok ||
      !all.slice(0, place).some((one) => one.cause === event.cause && alike(one, event)),
  );
  return events.map((event, place) => {
    const moves = state.rows(
      sql`SELECT edition, became FROM ${EDITION_MOVED} WHERE published_case = ${event.source} AND at = ${event.at} ORDER BY n`,
    );
    // Moves of one case set off at one instant are told apart by their order. A flag settled between two has the later.
    const after = events.slice(place + 1).filter((one) => alike(one, event)).length;
    const move = moves[moves.length - 1 - after];
    const edition =
      move === undefined
        ? null
        : {
            at: { case: event.source as Id<"CASE">, edition: Number(move.edition) },
            became: String(move.became) as Became,
          };
    return { ...event, edition };
  });
};

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const settleHeldFlag: typeof C.settleHeldFlag = (held, tx, ctx, question, reevaluation) => {
  const state = State.of(held);
  const view = viewOf(state, ctx, question);
  if (view === null) throw new Error("question-keeping: the flag of a question not held is settled");
  must(recordReevaluation(state.given.record, tx, ctx, view.id, view.version, reevaluation), "a re-evaluation");
};
