// Whether its sender withdrew a response (rule of that name in the contract's head), as data once. It is asked of
// `intake/sources` at each reading, by the arrival kept and no other, and never kept here.
import { dayRange } from "@civicsmith/found-civil-time";
import { type Withdrawn, withdrawnOf } from "@civicsmith/intake-sources";
import { type Id, type Instant, instantAt, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntryDay } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { type Came, filingsOn, type Held, standing } from "./held.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

/** What is known: what `intake/sources` answers of the arrival kept; that no person gave it; that by which arrival it
 *  came isn't told; or that it can't be asked. */
export type Known = Withdrawn | "no_one" | "not_told" | "unasked";
/** What follows: what holds the response and its receipt; whether it is said that a withdrawal couldn't be seen; and
 *  which entry the docket owes, for one that it owes. */
export type Follows = {
  readonly bar: Extract<C.PlacingBar, "sender_withdrew" | "source_protected"> | null;
  readonly untold: boolean;
  readonly owes: "response" | "response_withdrawn";
};
const LISTED: Follows = { bar: null, untold: false, owes: "response" };
const HELD: Follows = { bar: "source_protected", untold: false, owes: "response" };
const UNTOLD: Follows = { bar: null, untold: true, owes: "response" };
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
const FOLLOWS: Readonly<Record<Known, Follows>> = {
  stands: { bar: "sender_withdrew", untold: false, owes: "response_withdrawn" },
  waits: HELD,
  ended: LISTED,
  none: LISTED,
  unstated: UNTOLD,
  not_told: UNTOLD,
  no_one: LISTED,
  unasked: HELD,
};

/** The first instant of a local day where the team is. */
function startOf(state: State, day: string): Instant {
  const range = dayRange(day, day, state.zone(), instantAt(state.given.clock.now(), "second"));
  if ("refused" in range) throw new TypeError(`docket: ${day} is no day of the team's (${range.refused})`);
  return must(parseInstant(range.start), "the start of a day");
}

/** How it stands with the withdrawal of a response, by the document it was filed on, the arrival kept and the day it is
 *  said to have come; with the day it was withdrawn, `null` where no withdrawal stands. */
export function withdrawal(
  state: State,
  ctx: CallContext,
  of: { readonly document: string; readonly came: Came; readonly received: string },
): Follows & { readonly known: Known; readonly day: EntryDay | null } {
  const { how, arrival, throughInbox, arrivedOn } = of.came;
  if (how !== "arrival" || arrival === null) {
    const known = how === "no_one" ? "no_one" : "not_told";
    return { ...FOLLOWS[known], known, day: null };
  }
  // What came through the inbox counts from when the item came, whatever is given here; the start of the day counts for
  // it only where that isn't known. What a member brought in on the day the response came counts from that instant.
  const later = throughInbox || (arrivedOn !== null && arrivedOn > of.received);
  const given = later ? startOf(state, of.received) : null;
  const asked = { document: of.document as Id<string>, arrival, given };
  const told = withdrawnOf(state.given.sources, ctx, asked, "public");
  const known = told.ok ? told.value.withdrawn : "unasked";
  return { ...FOLLOWS[known], known, day: told.ok ? (told.value.day as EntryDay | null) : null };
}
/** The same of a filing; `null` for one that is no response. */
export function withdrawalOf(state: State, ctx: CallContext, held: Held): ReturnType<typeof withdrawal> | null {
  const { kind, came, document, stated } = held;
  if (kind !== "response" || came === null || document === null || stated.received === null) return null;
  return withdrawal(state, ctx, { document, came, received: stated.received });
}

/** Whether another response filed on the same case rests on the same document, came by another arrival, and was withdrawn,
 *  as a withdrawal that stands says, or an entry of the docket. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export function withdrawnOnce(state: State, ctx: CallContext, held: Held): boolean {
  if (held.kind !== "response" || held.document === null) return false;
  const own = held.came?.arrival ?? null;
  return filingsOn(state, held.case, held.document).some((one) => {
    if (one.filing === held.filing || one.kind !== "response") return false;
    if (own !== null && one.came?.arrival === own) return false;
    const stands = standing(state, null, one);
    const isListed = stands.is === "withdrawal_listed" && stands.takenBackBy === null;
    return isListed || withdrawalOf(state, ctx, one)?.day != null;
  });
}
