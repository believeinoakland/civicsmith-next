// What a document is, for whoever watches addresses or searches by kind.
import { ACQUISITION_PAGE_MAX, textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { foundHeld } from "./found.ts";
import { State } from "./state.ts";

export const kindsTold: typeof C.kindsTold = (interpreting, ctx, documents) => {
  const state = State.of(interpreting);
  if (documents.length > ACQUISITION_PAGE_MAX)
    throw new RangeError("interpretation: too many documents were asked for");
  /** How the entries of a list stand; `null` for a document that isn't watched by them. */
  // canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
  const entriesOf = (document: Id<string>, stands: "landing" | "read" | "refused"): C.KindTold["entries"] => {
    if (stands === "landing") return "not_yet";
    if (stands === "refused") return "no_text";
    const found = foundHeld(state, document);
    if (found === null) return "not_yet";
    return found.why ?? (found.ofPart ? "in_part" : "read");
  };
  return textsHeld(state.given.text, ctx, documents).map((held, n) => {
    if (held === null || typeof held === "string") return held;
    const { format, kind } = held.reading.profile;
    const { type, also, watching, why } = kind;
    const isList = watching === "membership";
    return {
      format: { format: format.format, unread: format.unread },
      kind: { type, also, watching, why },
      entries: isList ? entriesOf(documents[n] as Id<string>, held.stands) : null,
    };
  });
};
