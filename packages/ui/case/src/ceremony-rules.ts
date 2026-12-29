// What the case states of rules, as the edition will print it: by the prepared text once there is one, and before that by
// the evidence drawn for the draft. The owners are shown each warning beside its rule, and may take the rule out.

import { layout, row, said, section, strong, type View, withIcon } from "@civicsmith/ui-shell";
import { actsHere } from "./case-rules.ts";
import type { Draft } from "./case-seen.ts";
import { type CeremonyView, checkedIn, preparedIn, wholeIn } from "./ceremony-seen.ts";
import { asked, factsIn, note, small, unreadSaid, valueIn } from "./parts.ts";
import type { RuleOf } from "./rules-seen.ts";
import { actInCase, ruleCalled, ruleStated } from "./rules-stated.ts";
import { choosing, isChosen, mayChoose, rulesTold } from "./rules-told.ts";

/** The acts of the prepared text, each rule with the very sentences that would be signed. */
function prepared(view: CeremonyView, draft: Draft, text: string): View {
  const told = rulesTold(view, draft, wholeIn(view)?.notices ?? null);
  const all = (factsIn(text).determinations ?? []).flatMap((one) => {
    const id = String(one.determination);
    return one.rules === undefined
      ? []
      : [
          {
            ...{ one, id },
            rules: one.rules.map((rule) => ({
              rule,
              its: { determination: id, norm: String(rule.norm), portion: rule.portion } satisfies RuleOf,
            })),
          },
        ];
  });
  const may = mayChoose(view, draft);
  return layout(
    "stack",
    all.length === 0 ? note("screen.publish.rules-none") : null,
    ...all.map(({ one, id, rules }) =>
      layout(
        "box",
        strong(actInCase(one)),
        ...told.ofAct(id),
        layout(
          "sheet",
          ...rules.map(({ rule, its }) =>
            row({
              key: `rule-${id}-${its.norm}-${its.portion ?? ""}`,
              mark: withIcon("standard"),
              words: strong(ruleCalled(rule.citedAs, rule.portion)),
              says: layout("stack", ruleStated(rule), ...told.ofRule(its, "none" in rule ? rule.none : null)),
              // Taken out of the draft it stays in this text, until the case is prepared again.
              end: !may
                ? null
                : isChosen(draft, its)
                  ? choosing(view, draft, its, true)
                  : small(said("screen.publish.rule-taken-out")),
            }),
          ),
        ),
      ),
    ),
    ...told.others(all.flatMap(({ rules }) => rules.map(({ its }) => its))),
  );
}

// canon:cg6zej — Publication ceremony
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
export function rulesStated(view: CeremonyView, draft: Draft): View {
  const text = wholeIn(view)?.text ?? null;
  const its = asked(view.readings.prepared);
  const isUnseen = valueIn(preparedIn(view))?.unseen === true;
  return section(
    "screen.publish.rules",
    layout(
      "stack",
      text === null && isUnseen ? note("screen.publish.preview-unseen") : null,
      small(said(text === null ? "screen.publish.rules-drawn" : "screen.publish.rules-prepared")),
      text !== null
        ? prepared(view, draft, text)
        : layout("stack", unreadSaid(its), actsHere(view, draft, checkedIn(view)?.notices ?? null, false)),
    ),
    { means: "screen.publish.rules-means" },
  );
}
