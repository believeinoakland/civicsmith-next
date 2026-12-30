// Whether a document could carry an outcome into a case, by how the case may tell it. Whoever composes a case holds back
// what this says can't go, and members are asked for no credit of it. What may yet be done, or pass, is no reason.
import type { Carried } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";

/** What keeps a document from travelling at all, whoever gave it. The first row that fits is the answer. */
function keptBack(travels: Carried): C.CannotCarry | null {
  if (travels.as === "held") return travels.passes ? null : "not_in_use";
  // Such a list may be named beneath a finding, and nothing is worked out from it for a rule.
  if (travels.as === "private_list") return "no_copy";
  if (travels.as !== "cannot") return null;
  // A member looks through the file in the archive, or what keeps the archive passes, and it may travel.
  if (travels.is === "archive") return travels.why === "holds_unlooked_through" || travels.passes ? null : "no_copy";
  if (travels.is !== "covered" || travels.why.by !== "redaction") return "no_copy";
  const { code, rests, shownAt } = travels.why;
  // A member marks the place anew, or the places where it still stands; and a file not given just now is read later.
  const isPassing =
    code === "place_unknown" || (code === "removal_unproven" && shownAt.length > 0) || rests === "source";
  return isPassing ? null : "no_copy";
}

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export const cannotCarry: typeof C.cannotCarry = (one) => {
  if (!("limitedUncited" in one)) return "not_told";
  // First, since nothing that anybody does or waits for lets it cross, but a finding that cites it.
  if (one.limitedUncited) return "limited_to_projects";
  if (!("own" in one)) return null;
  const { withheld, genuine } = one.source;
  return keptBack(one.travels) ?? (withheld && genuine === null ? "source_unconfirmed" : null);
};
