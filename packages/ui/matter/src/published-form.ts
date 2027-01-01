// What a case would publish against the office: for each rule that wasn't followed, and each that it is only compared
// with, what it had to do, what was done, Civicsmith's statement, why, and what came of it.

import { layout, paragraph, said, section, strong, subsection, type View, type ViewPart } from "@civicsmith/ui-shell";
import { callsForCause, causeSaid } from "./cause.ts";
import type { Judged, Known } from "./matter-seen.ts";
import { small } from "./parts.ts";
import { didShown, stated } from "./rule.ts";
import { type Rule, workedOut } from "./rule-seen.ts";
import { actNamed, ruleOf } from "./standing.ts";
import { itsWords, pieceShown, plain } from "./things.ts";

/** How a rule stands against the office, or `null` where nothing does: one that it had to follow and didn't, or one that
 *  it is only compared with and that the act wasn't as it asks. While what the evidence shows is undetermined for want of
 *  a finding, nothing of it goes into a case. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
function againstBy({ standing }: Pick<Judged, "standing">, one: Rule): "had" | "compared" | null {
  if (standing.is === "undetermined" || one.says === null) return null;
  if (one.reads === "not_followed") return "had";
  // A rule that the office is outside of is one that it is held to by nothing, and is compared with by nothing either.
  if (one.binds?.restsOn.some((basis) => "outside" in basis) === true) return null;
  return one.binds?.answer === "benchmark" && workedOut(one)?.worked.states.compares === "not_as_it_asks"
    ? "compared"
    : null;
}

/** The form itself, `null` where nothing stands against the office. `effect` is what is said of what came of it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export function publishedForm(known: Known, effect: ViewPart): View | null {
  const { judged, things } = known;
  const against = judged.norms.flatMap((one) => {
    const as = againstBy(judged, one);
    return as === null ? [] : [{ one, as }];
  });
  if (against.length === 0) return null;
  return section(
    "screen.matter.published-form",
    layout(
      "stack",
      ...against.map(({ one, as }) => {
        const { rows, norm, portion } = one;
        return layout(
          "box",
          strong(ruleOf(things, one)),
          subsection(
            as === "had" ? "screen.matter.criteria" : "screen.matter.criteria-compared",
            rows.length === 0
              ? itsWords(things, { norm: String(norm), portion: portion === null ? null : String(portion) })
              : layout("stack", ...rows.map(({ requires }) => pieceShown(things, plain(requires)))),
          ),
          subsection(
            "screen.matter.condition",
            layout("stack", paragraph(actNamed(known)), ...rows.map(({ did }) => didShown(things, did))),
          ),
          stated(one),
        );
      }),
      // canon:nh6ewp — The published form of an obligation-against-act finding
      callsForCause(judged) ? subsection("screen.matter.cause", causeSaid(known)) : null,
      subsection("screen.matter.effect", effect),
      // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
      judged.rests.some(({ from }) => from === "held") ? small(said("screen.matter.published-waits-finding")) : null,
      small(said("screen.matter.published-form-says")),
    ),
  );
}
