// The acts that a case sets beside rules: what the case says of each rule that its owners chose, and, for them alone,
// what else they may choose, on the findings of the case and in its last edition.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import {
  called,
  fold,
  gap,
  layout,
  link,
  paragraph,
  row,
  said,
  section,
  strong,
  tag,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { openWords } from "./case-open.ts";
import { type CaseView, type Draft, evidenceOf } from "./case-seen.ts";
import { writtenBy } from "./case-writing.ts";
import { choicesOf, isOwner, isUnread, line, matterAt, sentences, small, unreadSaid, valueIn } from "./parts.ts";
import {
  type Act,
  chosenRules,
  isRule,
  type Rule,
  type RuleOf,
  type RulesHere,
  rulesHere,
  wasInLast,
} from "./rules-seen.ts";
import { actNamed, caseSays, officeApart, partSaid, ruleNamed, statedOf } from "./rules-stated.ts";
import { choosing, mayChoose, rulesTold } from "./rules-told.ts";

const placeOf = (determination: string, { norm, portion }: Rule): RuleOf => ({
  ...{ determination, norm: String(norm) },
  portion: portion as string | null,
});

/** What Civicsmith states of a rule within the team, for an owner who weighs whether the case is to say it: the outcome
 *  in a word or two with its part, as on the act's own page, and beneath it the statement whole. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
function teamSays({ given: { standing, determination } }: Act, one: Rule): View {
  const { shows, reads, says } = one;
  if ("none" in shows && shows.none === "withheld") return gap("withheld");
  if (standing.is === "undetermined") return undetermined(said("screen.matter.since-fell"));
  if (reads === null) return strong(said("screen.matter.none-stated"));
  if (says === null) return strong(said("screen.matter.says-unread"));
  const its = placeOf(String(determination), one);
  return layout(
    "stack",
    paragraph(
      reads === "undetermined"
        ? undetermined(said("screen.matter.because-missing"))
        : strong(said(codeWord("rule-questions", reads))),
      called(" "),
      partSaid("by" in shows ? shows.part : null),
    ),
    fold(`says-${its.determination}-${its.norm}-${its.portion ?? ""}`, "screen.case.rule-team-says", [
      small(said("screen.case.rule-team-says-help")),
      paragraph(called(says)),
    ]),
  );
}

/** One act as a box: what is told of it, and a row for each rule. Those chosen stand first. `isDraft`: it stands on the
 *  draft's own page, where what is said of a rule's open words is written. */
function actBox(
  view: CaseView,
  draft: Draft,
  id: string,
  here: RulesHere,
  told: ReturnType<typeof rulesTold>,
  offers: boolean,
  isDraft: boolean,
): View | null {
  const reading = here.acts.get(id) ?? { is: "waiting" as const };
  const act = valueIn(reading);
  const may = mayChoose(view, draft);
  const chosen = chosenRules(draft).filter(({ determination }) => determination === id);
  const later = act?.given.standing.is === "superseded" ? String(act.given.standing.by) : null;
  // One whose place another took is there to be chosen by that one.
  if (chosen.length === 0 && (act === null || (later !== null && here.acts.has(later)))) return null;
  const others =
    !offers || act === null
      ? []
      : act.given.norms.filter((one) => !chosen.some((its) => isRule(its, placeOf(id, one))));
  const tags = (rule: RuleOf, isIn: boolean): View => {
    const its = act?.given.norms.find((one) => isRule(rule, placeOf(id, one)));
    return line(
      // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
      isIn ? tag(told.waits(id) ? "screen.case.rule-in-waits" : "screen.case.rule-in", { as: "strong" }) : null,
      may && act !== null && its !== undefined && wasInLast(here, act.given, its)
        ? tag("screen.case.rule-in-last", { as: "plain" })
        : null,
    );
  };
  return layout(
    "box",
    strong(actNamed(id, act)),
    officeApart(act),
    chosen.length > 0 && isUnread(reading) ? unreadSaid(reading) : null,
    !may || later === null
      ? null
      : layout(
          "note",
          sentences(said("screen.matter.superseded"), link(matterAt(later), said("screen.matter.see-later"))),
        ),
    ...told.ofAct(id),
    layout(
      "sheet",
      ...chosen.map((rule) => {
        const facts = evidenceOf(view);
        const stated = facts === null ? null : statedOf(facts, rule);
        return row({
          key: `rule-${id}-${rule.norm}-${rule.portion ?? ""}`,
          mark: withIcon("standard"),
          words: strong(ruleNamed(act, rule)),
          beneath: tags(rule, true),
          says: layout(
            "stack",
            caseSays(view, rule),
            isDraft ? openWords(view, draft, rule) : null,
            ...told.ofRule(rule, stated !== null && "none" in stated.rule ? stated.rule.none : null),
          ),
          end: may ? choosing(view, draft, rule, true) : null,
        });
      }),
      ...others.map((one) => {
        const rule = placeOf(id, one);
        return row({
          key: `rule-${id}-${rule.norm}-${rule.portion ?? ""}`,
          mark: withIcon("standard"),
          words: ruleNamed(act, rule),
          beneath: tags(rule, false),
          says: layout("stack", act === null ? null : teamSays(act, one), ...told.ofRule(rule, null)),
          end: later === null ? choosing(view, draft, rule, false) : null,
        });
      }),
    ),
  );
}

/** The acts whose rules were chosen, each with what the case says of it; for the owners also what they are told of each,
 *  and what else they may choose. `notices` are what they are told of the draft. */
export function actsHere(view: CaseView, draft: Draft, notices: readonly CaseNotice[] | null, offers: boolean): View {
  const here = rulesHere(view, draft);
  const told = rulesTold(view, draft, notices);
  const chosen = chosenRules(draft);
  const own = [...new Set(chosen.map(({ determination }) => determination))];
  const may = mayChoose(view, draft);
  const isOffered = may && offers;
  const others = isOffered ? here.others : [];
  const isUnseen = (draft.parts.rules.words ?? []).some(({ rule }) => "unseen" in rule);
  const boxes = [...own, ...others].flatMap((id) => {
    const box = actBox(view, draft, id, here, told, isOffered, offers);
    return box === null ? [] : [{ id, box }];
  });
  // What is told of an act or a rule that isn't drawn, as of one whose place another took, still stands below.
  const shown = [
    ...chosen,
    ...(isOffered ? boxes : []).flatMap(({ id }) =>
      (valueIn(here.acts.get(id))?.given.norms ?? []).map((one) => placeOf(id, one)),
    ),
  ];
  const choices = !isOffered
    ? null
    : choicesOf(...[...here.readings, ...here.acts.values()].map((one) => [one, here.isPart] as const));
  return layout(
    "stack",
    chosen.length === 0 ? layout("note", said("screen.case.rules-none")) : null,
    isUnseen && isOwner(view) ? small(sentences(gap("withheld"), said("screen.case.rule-unseen"))) : null,
    ...boxes.map(({ box }) => box),
    choices === null
      ? null
      : others.length === 0
        ? (choices.instead ?? layout("note", said("screen.case.rules-no-others")))
        : choices.beside,
    ...told.others(shown),
  );
}

/** Which rules the case sets beside an act. A case may speak of none; its owners choose which; and what is said of one
 *  is what the evidence shows. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:1xppq4 — Case
export const rules = (view: CaseView, draft: Draft): View =>
  section(
    "screen.case.rules",
    layout(
      "stack",
      layout("note", said("screen.case.rules-say")),
      mayChoose(view, draft) ? small(said("screen.case.rules-owners")) : null,
      actsHere(view, draft, valueIn(view.readings.check)?.given.notices ?? null, true),
      writtenBy(draft.parts.rules),
    ),
    { means: "screen.case.rules-means" },
  );
