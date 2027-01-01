// The rules that a version of a text speaks of, and what a member who may approve it is told otherwise of them, which
// `told-otherwise.ts` alone judges.
import type * as C from "../contract.ts";
import { actOnText, type Eyes } from "./eyes.ts";
import { fillsHeld, marksHeld } from "./held.ts";
import type { VersionOf } from "./lines.ts";
import { placedIn } from "./placed.ts";
import { determinationRead } from "./rests.ts";
import { sentNow } from "./standing.ts";
import type { State } from "./state.ts";
import { normsNamed, type Of } from "./statement.ts";
import { otherwiseOf } from "./told-otherwise.ts";

/** Each rule that a version speaks of: those of the statements it places; those of its action that it names in the blank
 *  for them; and each of a determination that a sentence of it cites. */
function spokenOf(state: State, ctx: Eyes["ctx"], { text, version }: VersionOf): readonly Of[] {
  const isNaming = fillsHeld(state, version).some(({ blank, value }) => blank === "norms" && value !== null);
  const cited = marksHeld(state, version).flatMap(({ cites }) =>
    cites.flatMap(({ on }) => ("determination" in on ? [on.determination] : [])),
  );
  return [
    ...placedIn(state, version),
    ...(isNaming ? normsNamed(state, text.action) : []),
    ...cited.flatMap((determination) =>
      (determinationRead(state, ctx, determination)?.norms ?? []).map((one) => ({ ...one, determination })),
    ),
  ];
}
/** What a member who may approve a text is told of its rules before they do; nothing to anybody else, and nothing of one
 *  that is sent. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export function rulesOtherwise(state: State, ctx: Eyes["ctx"], of: VersionOf): readonly C.RuleOtherwise[] {
  if (!actOnText(state, ctx, of.text.text).ok || sentNow(state, of.text.text) !== null) return [];
  return otherwiseOf(state, ctx, spokenOf(state, ctx, of));
}
