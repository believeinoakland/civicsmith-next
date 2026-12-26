// Which of a source's words are kept from a call, by the one slot that the composition root fills with what tells which
// texts are kept inside the team. What a fact states, its amount, axes, period and the entities it names, is told to
// every call that sees it; the words it was read from, held beside that, are the document's own.
import type { Figure } from "@civicsmith/found-calc";
import { readExtent } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { FactStanding, MoneyFact, Party } from "../contract.ts";
import type { MoneyState } from "./state.ts";

/** Whether nothing is ever kept from a call: a member's own session, a member who is away, and the scheduler's own call,
 *  which answers nobody. */
export const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

/** Whether the words at a passage are kept from a call; with none given, nothing tells where they stand. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function areWordsKept(
  state: MoneyState,
  ctx: CallContext,
  place: () => Pick<CitedPassage, "document" | "extent"> | null,
): boolean {
  if (isGivenAll(ctx)) return false;
  const at = place();
  if (at === null) return true;
  // Until the slot is filled nothing says which texts are kept, so all are.
  const isKept = state.keptFrom(ctx, at.document);
  if (isKept === null) return false;
  const read = readExtent(at.extent);
  return !read.ok || isKept(read.extent);
}

/** A standing as a call is told it: its words, and where they stand, only where they are not kept from the call. Words
 *  without a passage of their own stand where the fact was read, as in its table's row: `isSourceKept` says whether that
 *  is kept. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function standingTold(
  state: MoneyState,
  ctx: CallContext,
  standing: FactStanding,
  isSourceKept: () => boolean,
): FactStanding {
  if (standing.standing === "undetermined" || standing.words === null) return standing;
  const { passage } = standing;
  if (!(passage === null ? isSourceKept() : areWordsKept(state, ctx, () => passage))) return standing;
  return { standing: standing.standing, words: null, passage: null, membersOnly: true };
}

/** A figure without the text it was read from. */
export function unprinted<F extends object>(figure: F): F {
  const { asRead: _, ...held } = figure as F & Pick<Figure, "asRead">;
  return held as unknown as F;
}

/** What stands before the digits of a figure that its source calls approximate, as `found/calc` reads it back; nothing
 *  before any other's. */
// canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
export const markOf = (figure: Figure): "~" | "" =>
  ("low" in figure ? figure.approximate === true : figure.precision === "approximate") ? "~" : "";

/** A figure by its digits, its currency before them where it is given, for a call that isn't given the text it was read
 *  from. */
export function digitsOf(figure: Figure, currency = ""): string {
  const digits = "low" in figure ? `${figure.low}-${figure.high}` : `${figure.sign === "-" ? "-" : ""}${figure.value}`;
  return `${markOf(figure)}${currency}${currency === "" ? "" : " "}${digits}`;
}

/** A side by the entities it names alone. */
export const unwritten = (party: Party): Party =>
  party.stated ? { ...party, asWritten: null, identifier: null } : party;

/** A fact without the words it was read from. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const factUnquoted = (fact: MoneyFact): MoneyFact => ({
  ...fact,
  figure: unprinted(fact.figure),
  payer: unwritten(fact.payer),
  payee: unwritten(fact.payee),
  buys: null,
  membersOnly: true,
});
