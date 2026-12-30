// The mark that one conflict puts on one of its sides, for a call that sees both.
import type * as C from "../contract.ts";
import { type Candidate, standingOf, textsOf } from "./candidate.ts";
import { differenceOf, resolvedOf } from "./reading.ts";
import type { Eyes } from "./sight.ts";

/** A conflict, and which of its sides something is. */
export type Met = { readonly one: Candidate; readonly name: C.SideName };

/** The marks a candidate the call sees whole puts on one of its sides. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export function markOf(eyes: Eyes, { one, name }: Met): C.SideMark | null {
  const standing = standingOf(eyes, one);
  const { weight, state: stands, decided } = standing;
  const candidate = one.id;
  if (stands === "open" || stands === "taken_up") {
    if (weight === "lead") return stands === "open" ? { candidate, mark: "lead" } : null;
    return { candidate, mark: weight === "duty" ? "in_tension" : "plurality" };
  }
  if (decided === null || stands === "dismissed") return null;
  const beside = textsOf(eyes.state, decided.act)[name];
  if (stands === "explained")
    return { candidate, mark: "explained", difference: differenceOf(eyes, decided, false), said: beside };
  const resolved = resolvedOf(eyes, standing);
  switch (resolved?.kind) {
    case "differ":
      return { candidate, mark: "qualified", difference: resolved.difference, said: beside };
    case "two_opinions":
      return { candidate, mark: "qualified", difference: null, said: beside };
    case "corrected":
      return resolved.wrong === name
        ? { candidate, mark: "stale", reason: resolved.reason, by: resolved.by, at: resolved.at }
        : null;
    case "irreconcilable":
      return resolved.question === null
        ? null
        : { candidate, mark: "held_irreconcilable", question: resolved.question };
    default:
      return null;
  }
}
