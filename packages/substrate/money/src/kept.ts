// Which of a source's words are kept from a call, by the one slot that the composition root fills with what tells which
// texts are kept inside the team. What a fact states is told to every call that sees it; the words quoted with it are
// the document's own.
import { readExtent } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { FactStanding } from "../contract.ts";
import type { MoneyState } from "./state.ts";

/** Whether nothing is ever kept from a call: a member's own session, a member who is away, and the scheduler's own call,
 *  which answers nobody. */
const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

/** A standing as a call is told it: its words, and where they stand, only where they are not kept from the call. Words
 *  without a passage of their own stand in the table's row that the fact was read from: `table` gives the passage the
 *  table was read from, and where none is named nothing tells where they stand. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function standingTold(
  state: MoneyState,
  ctx: CallContext,
  standing: FactStanding,
  table: () => Pick<CitedPassage, "document" | "extent"> | null,
): FactStanding {
  if (standing.standing === "undetermined" || standing.words === null || isGivenAll(ctx)) return standing;
  const at = standing.passage ?? table();
  const place = at === null ? null : readExtent(at.extent);
  // Until the slot is filled nothing says which texts are kept, so all are.
  const isKept = at === null ? () => true : state.keptFrom(ctx, at.document);
  if (isKept === null || (place?.ok === true && !isKept(place.extent))) return standing;
  return { standing: standing.standing, words: null, passage: null, membersOnly: true };
}
