// Whether a text may be prepared for an action at all: by what is so, telling a call only what it may see.
import type * as C from "../contract.ts";
import { actionOver, actionWhole, restsOf } from "./rests.ts";
import { Eyes } from "./sight.ts";
import { carriedBy, isCarriedTold, tellsOfBreach } from "./statement.ts";
import { goesToVenue } from "./venue.ts";

// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export const mayPrepare: typeof C.mayPrepare = (sight, purpose) => {
  const eyes = Eyes.of(sight);
  const { state, action: seen } = eyes;
  if (seen === null) throw new TypeError("filing-facts: a text is prepared for an action");
  const action = actionWhole(state, seen.action);
  const refused: C.TextPrepareRefused[] = [];
  if (actionOver(action)) refused.push("action_over");
  // Whoever isn't told what a statement gave is told the same whatever it gave.
  const tells =
    tellsOfBreach(state, action.action) || !carriedBy(state, action.action).every((one) => isCarriedTold(eyes, one));
  const unstated = action.tier.governs === "undetermined" && tells;
  if (unstated && goesToVenue(state, action.action)) refused.push("risk_unstated");
  if (action.tier.governs === "not_without_counsel") refused.push("counsel_drafts");
  const documented = restsOf(action).some((on) => "determination" in on || "question" in on);
  if (purpose.for !== "action" && !documented) refused.push("nothing_to_document");
  return refused;
};
