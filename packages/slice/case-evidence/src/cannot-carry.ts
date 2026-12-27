// Whether a document could carry an outcome into a case, by how the case may tell it. Whoever composes a case holds back
// what this says can't go, and members are asked for no credit of it. What may yet be done, or pass, is no reason.
import type { Carried } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";

/** What keeps a document from travelling at all, whoever gave it. The first row that fits is the answer. */
function keptBack(travels: Carried): C.CannotCarry | null {
  if (travels.as === "held") return PASSES.some((from) => from === travels.heldFrom) ? null : "not_in_use";
  if (travels.as !== "cannot") return null;
  // A member looks through the file in the archive, and it may travel.
  if (travels.is === "archive") return travels.why === "holds_unlooked_through" ? null : "no_copy";
  if (travels.is !== "covered" || travels.why.by !== "redaction") return "no_copy";
  const { code, rests, shownAt } = travels.why;
  // A member marks the place anew, or the places where it still stands; and a file not given just now is read later.
  const isPassing =
    code === "place_unknown" || (code === "removal_unproven" && shownAt.length > 0) || rests === "source";
  return isPassing ? null : "no_copy";
}
/** Out of use only until something answers. */
const PASSES = ["awaiting_scan", "scanner_unreachable", "uses_unreadable"] as const;

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export const cannotCarry: typeof C.cannotCarry = (one) => {
  if (!("own" in one)) return one.is === "unread" ? null : "not_told";
  const { withheld, genuine } = one.source;
  return keptBack(one.travels) ?? (withheld && genuine === null ? "source_unconfirmed" : null);
};
