// Why a date is due: the one judge of a basis that comes from outside, and what a basis names.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { ACTION_TEXT_MAX, type EntryId } from "@civicsmith/slice-action";
import { placeBounds } from "@civicsmith/slice-content";
import { type DueAsk, dueDate } from "@civicsmith/substrate-calendar";
import { ENTITY_ID } from "@civicsmith/substrate-entities";
import { eventKnownAs } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { isWhen } from "./days.ts";
import type { Eyes } from "./eyes.ts";
import {
  accept,
  type Check,
  holding,
  inField,
  isObject,
  number,
  oneOf,
  orNull,
  refuse,
  text,
  truth,
} from "./values.ts";

type Judged = Outcome<
  C.ClockBasis,
  Exclude<C.ClockRefused, "law_missing" | "day_not_of_law" | "proposal_unknown">,
  OffendingItems
>;

/** The shapes a basis is of, each with what tells it from the others. */
const isEvent: Check = text;
const passage: Check = (value) =>
  isObject(value) &&
  Object.keys(value).length === 2 &&
  text(value.document) &&
  value.document !== undefined &&
  readExtent(value.extent).ok;
const amount: Check = (value) => number(value) && Number.isSafeInteger(value) && (value as number) >= 0;
const lead: Check = (value) => {
  if (!isObject(value)) return amount(value);
  const fields: Record<string, Check> = {
    ...{ amount, count: oneOf("calendar", "business"), units: text, roll: truth, closures: text },
  };
  return amount(value.amount) && Object.entries(value).every(([key, part]) => fields[key]?.(part) === true);
};
const SHAPES: readonly Check[] = [
  holding({
    ...{ basis: oneOf("rule"), rule: text },
    anchor: (value) => holding({ at: isWhen })(value) || holding({ event: isEvent })(value),
    office: orNull((value) => text(value) || holding({ venue: text })(value)),
  }),
  holding({ basis: oneOf("rule"), statedBy: oneOf("law"), anchor: holding({ at: isWhen }), cites: passage }),
  holding({ basis: oneOf("commitment"), date: isWhen, cites: passage }),
  holding({ basis: oneOf("commitment"), statedBy: oneOf("report", "contract"), date: isWhen, cites: passage }),
  holding({ basis: oneOf("window"), date: isWhen }),
  holding({ basis: oneOf("dependency"), precedes: isEvent, lead, why: text }),
  holding({ basis: oneOf("other_side"), date: isWhen, said: text }),
];

/** A basis with the passage it cites as its place was read: the form a person reads is the place's own, never words of
 *  whoever sent it. One whose place can't be read stays as it is, to be refused as it is judged. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function citesRead<T>(basis: T): T {
  if (!isObject(basis) || !isObject(basis.cites)) return basis;
  const read = readExtent(basis.cites.extent);
  return read.ok ? { ...basis, cites: { ...basis.cites, extent: read.extent } } : basis;
}
/** What a basis names that a call might not see. */
export type Named = {
  readonly document: Id<string> | null;
  readonly event: Id<string> | null;
  readonly said: EntryId | null;
};
export const namedIn = (basis: C.ClockBasis): Named => ({
  document: "cites" in basis ? basis.cites.document : null,
  event:
    basis.basis === "dependency"
      ? basis.precedes
      : "anchor" in basis && "event" in basis.anchor
        ? basis.anchor.event
        : null,
  said: basis.basis === "other_side" ? basis.said : null,
});
/** A basis with its event by the id that the call knows it by, since another would tell that one was joined to it; a date
 *  is kept so too, and is then the member's still once the two are parted (`eventKnownAs`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function basisKnown({ state, ctx }: Pick<Eyes, "state" | "ctx">, basis: C.ClockBasis): C.ClockBasis {
  const { event } = namedIn(basis);
  if (event === null) return basis;
  const known = eventKnownAs(state.given.time, ctx, event);
  return ("precedes" in basis ? { ...basis, precedes: known } : { ...basis, anchor: { event: known } }) as typeof basis;
}
/** Whether a day of the basis is one a rule counts, by its key. */
export const byKey = (basis: C.ClockBasis): basis is Extract<C.ClockBasis, { readonly rule: string }> =>
  "rule" in basis;
/** Whether the day is one a law or an order states itself. */
export const ofLawItself = (basis: C.ClockBasis): boolean => "statedBy" in basis && basis.statedBy === "law";

/** Whether what came from outside has the shape of a basis. */
export const isFormed = (basis: unknown): basis is C.ClockBasis => SHAPES.some((shape) => shape(basis));
/** Judges a basis as `judgeClockBasis` promises: its shape, and then each thing it names, as the call may see it. A
 *  passage of a document that the call may not see is answered as one that is none. */
export function judgeBasis(eyes: Eyes, asked: unknown): Judged {
  const wrong = refuse("basis_malformed", inField("basis"));
  if (!isFormed(asked)) return wrong;
  const basis = citesRead(asked);
  if (basis.basis === "other_side") {
    const said = eyes.entry(basis.said);
    return said?.is === "received" ? accept(basis) : refuse("entry_unknown", inField("said"));
  }
  if (basis.basis === "dependency") {
    const [size, bound] = [[...basis.why].length, ACTION_TEXT_MAX.long];
    if (basis.why.trim() === "" || size > bound) return refuse("basis_malformed", inField("why", { size, bound }));
  }
  if ("cites" in basis && !eyes.sees(basis.cites.document)) return refuse("basis_malformed", inField("cites"));
  if ("office" in basis && typeof basis.office === "string" && !parseId(ENTITY_ID, basis.office).ok)
    return refuse("entity_unknown", inField("office"));
  const counted = dueDate(eyes.state.given.calendar, eyes.ctx, basis as DueAsk);
  // That an event's day can't be rebuilt just now is told where the date is read, and is no fault of the basis.
  if (!counted.ok) return counted.code === "when_stale" ? accept(basis) : refuse(counted.code, inField("basis"));
  return "refused" in counted.value ? wrong : accept(basis);
}

/** Why a basis that was judged can't come in, or `null`: the place it cites lies outside the document, as that is read
 *  now. Asked as one is given and never of one that is kept, whose document may have been read anew since. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export function citesOutside({ state }: Eyes, basis: C.ClockBasis) {
  if (!("cites" in basis)) return null;
  const { document, extent } = basis.cites;
  const bounds = placeBounds(state.given.contents, document, extent as unknown as Extent);
  return bounds === null || bounds.ok ? null : refuse("basis_malformed", { ...inField("cites"), outside: bounds });
}
