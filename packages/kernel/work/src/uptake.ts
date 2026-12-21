// Judging how a proposal is taken up, before an accepting act writes.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { OwnWordsRequired, Uptake, WorkKind } from "../contract.ts";
import { DeclaredKind } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";

// An edit leaves the machine's words in what the member would vouch for, so only their own words pass for a kind
// that vouches.
// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function judgeUptake<Q extends JsonValue, P extends JsonValue>(
  kind: WorkKind<Q, P>,
  taken: Uptake<P>,
): Outcome<Uptake<P>, OwnWordsRequired> {
  const declared = DeclaredKind.of(kind);
  if (taken.uptake !== "as_proposed" && taken.uptake !== "edited" && taken.uptake !== "own_words")
    throw new TypeError("work: an uptake is as proposed, edited or own words");
  // An edit or a member's own words carry the content the record keeps; without it a member would vouch for nothing
  // written.
  if (taken.uptake !== "as_proposed" && (!Object.hasOwn(taken, "content") || taken.content === undefined))
    throw new TypeError("work: an edited or own-words uptake carries its content");
  if (declared.vouches && taken.uptake !== "own_words") return refuse("own_words_required");
  return accept(taken);
}
