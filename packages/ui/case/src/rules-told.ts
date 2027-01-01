// What the owners alone are told of the rules of a case, beside each of them; and choosing a rule for the case or taking
// it out. To anybody else nothing of it is told, not even that there is more.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice, RuleUnstated } from "@civicsmith/slice-case-check-forms";
import { called, layout, list, said, strong, thing, together, type View } from "@civicsmith/ui-shell";
import { actFits } from "./case-acts.ts";
import { type CaseView, chosenOf, type Draft, documentHere, mayWrite } from "./case-seen.ts";
import { saving } from "./case-writing.ts";
import { isOwner, line, matterAt, publicCase, sentences, small, valueIn, way } from "./parts.ts";
import {
  type Act,
  actNoticed,
  chosenRules,
  isOfRules,
  isRule,
  type RuleNotice,
  type RuleOf,
  ruleNoticed,
  rulesBack,
  rulesHere,
} from "./rules-seen.ts";
import { actNamed, officeNamed, partSaid, ruleNamed } from "./rules-stated.ts";

/** Whether the reader chooses the rules here: an owner, while the draft is written. The op takes any writer's. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export const mayChoose = (view: CaseView, draft: Draft): boolean => isOwner(view) && mayWrite(view, draft);

/** Putting a rule into the case, or taking it out; the others stay as they are, one out of the reader's sight too. */
export const choosing = (view: CaseView, draft: Draft, rule: RuleOf, isIn: boolean): View => {
  const others = rulesBack(draft).filter((one) => !("determination" in one) || !isRule(one, rule));
  const words = isIn ? others : [...others, { ...rule }];
  return saving(view, {
    ...{ part: "rules", over: draft.parts.rules.stamp, tone: "quiet" },
    key: `rule-${isIn ? "out" : "in"}-${rule.determination}-${rule.norm}-${rule.portion ?? ""}`,
    label: isIn ? "screen.case.take-out" : "screen.case.rule-put-in",
    words: () => (words.length === 0 ? null : words),
  });
};

const toMatter = (determination: string): View => small(way(matterAt(determination), "screen.case.rule-to-act"));
/** The way to an act where nothing is mended there. */
const toSee = (determination: string): View => small(way(matterAt(determination), "screen.case.rule-see-act"));
/** The way to the page of a rule, where its words are. */
const toRule = (act: Act | null, rule: RuleOf): View => {
  const name = ruleNamed(act, { norm: rule.norm, portion: null });
  return small(thing({ kind: "norm", id: rule.norm, name, card: [name] }));
};
const documents = (view: CaseView, ids: readonly unknown[]): View =>
  list(ids.map((id) => documentHere(view, String(id))));

/** What stands behind the reason that the case gives, for an owner who may see all of it, each with the way to where it is
 *  seen to: what is in a paper's way at that paper's own page; what was removed, or wasn't laid, at the act; and the
 *  rule's words at the rule. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:tnxf4b — The removal of cited material is never silent
function behind(view: CaseView, act: Act | null, rule: RuleOf, why: RuleUnstated): View {
  const its = act?.given.norms.find(
    ({ norm, portion }) => String(norm) === rule.norm && (portion as string | null) === rule.portion,
  );
  const question = (id: string): View => {
    const asks = its?.answers.find((one) => one.question === id)?.asks ?? null;
    return asks === null ? said(id === "" ? "screen.case.rule-act-days" : "screen.case.rule-a-question") : called(asks);
  };
  return layout(
    "stack",
    small(said(codeWord("case-checks", why.is))),
    why.is === "reason_gone" ? list(why.questions.map(question)) : null,
    ...(why.is !== "not_publishable"
      ? []
      : [
          why.cannotGo.length === 0
            ? null
            : layout(
                "stack",
                small(said("screen.case.rule-at-paper")),
                list(
                  why.cannotGo.map((one) =>
                    sentences(
                      together(documentHere(view, String(one.document)), called(".")),
                      said(codeWord("case-checks", one.why)),
                    ),
                  ),
                ),
              ),
          why.unread.length === 0
            ? null
            : layout("stack", small(said("screen.case.rule-unread")), documents(view, why.unread)),
          why.held.length === 0
            ? null
            : layout(
                "stack",
                small(said("screen.case.rule-held")),
                list(
                  why.held.map((one) =>
                    line(question(one.question), said(one.gone ? "screen.case.rule-gone" : "screen.case.rule-out-now")),
                  ),
                ),
              ),
        ]),
    why.is === "words_unread" || why.is === "words_not_given"
      ? toRule(act, rule)
      : why.is === "not_publishable" && why.cannotGo.length > 0 && why.unread.length + why.held.length === 0
        ? null
        : toMatter(rule.determination),
  );
}

/** Whether each finding of a held case that an act rests on is among the draft's own, and so first published with this
 *  edition. Of one that the reader doesn't see, or of another case, nothing is told. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
function isFirstHere(view: CaseView, act: Act | null): boolean {
  const draft = valueIn(view.readings.draft);
  if (act === null || draft === null || act.given.withheld) return false;
  const own = chosenOf(draft);
  const held = act.given.rests.flatMap((one) => (one.from === "held" ? [one] : []));
  const isOfCase = ({ as }: (typeof held)[number]): boolean =>
    draft.stands.as === "new_case" ? as.edition === 1 : String(as.case) === String(draft.stands.case);
  return held.length > 0 && held.every((one) => own.includes(String(one.finding)) && isOfCase(one));
}

/** What a notice says beyond its own sentence. `above`: the reason that the case's own
 *  sentence right above it gives, `null` where none stands there. */
function beyond(view: CaseView, act: Act | null, one: RuleNotice, above: string | null): View | null {
  const rule = ruleNoticed(one);
  switch (one.notice) {
    // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
    case "rule_not_stated":
      // One that another rule took the place of points to no source, and is never among these.
      return one.none === above || one.none === "overridden"
        ? null
        : small(said(`screen.published.rule-none-${one.none}`));
    case "rule_held_by":
      return rule === null ? null : behind(view, act, rule, one.why);
    case "rule_not_given":
      return small(said(codeWord("case-checks", one.why)));
    // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
    case "left_out_against":
      return small(
        sentences(said(one.named ? "screen.publish.rule-named" : "screen.publish.rule-unnamed"), partSaid(one.part)),
      );
    // canon:kjhgd2 — Every edition after the first states what changed in it, and why
    case "rule_reads_otherwise":
      return layout(
        "stack",
        small(
          sentences(
            way(publicCase(String(one.last.case), one.last.edition), {
              key: "screen.published.edition",
              values: { edition: one.last.edition },
            } as Parameters<typeof way>[1]),
            said("screen.publish.read-then"),
            together(said(codeWord("rule-questions", one.read)), called(".")),
            said("screen.publish.reads-now"),
            together(
              said(one.reads === null ? "screen.publish.reads-nothing" : codeWord("rule-questions", one.reads)),
              called("."),
            ),
            partSaid(one.part),
          ),
        ),
        small(said(one.reads === null ? "screen.publish.rule-before-unseen" : "screen.publish.rule-before-seen")),
      );
    case "left_out_unmentioned":
      return layout(
        "stack",
        documents(view, [...new Set(one.documents.map(({ document }) => document))]),
        toMatter(String(one.determination)),
      );
    // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
    case "act_fits_another":
      return actFits(view, one);
    // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
    case "office_alike":
      return layout("stack", small(officeNamed(act)), toSee(String(one.determination)));
    // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
    case "waits_for_publication":
      return small(
        said(isFirstHere(view, act) ? "screen.case.rule-next-edition" : "screen.case.rule-after-publication"),
      );
    case "shown_no_more":
      return "what" in one.of ? small(said(codeWord("case-checks", one.of.what))) : null;
    default:
      return null;
  }
}
/** One notice: its sentence, and what more it says. */
const noticeTold = (view: CaseView, act: Act | null, one: RuleNotice, above: string | null): View =>
  layout("stack", layout("note", said(codeWord("case-checks.notice", one.notice))), beyond(view, act, one, above));

/** What the owners are told of the rules, each beside what it is of: a rule; an act; or, of one that isn't on the page,
 *  with its name. Nothing to anybody else. */
export function rulesTold(view: CaseView, draft: Draft, notices: readonly CaseNotice[] | null) {
  const all = isOwner(view) ? (notices ?? []).filter(isOfRules) : [];
  const { acts } = rulesHere(view, draft);
  const actOf = (id: string | null): Act | null => (id === null ? null : valueIn(acts.get(id)));
  const shown = (one: RuleNotice, above: string | null = null) => noticeTold(view, actOf(actNoticed(one)), one, above);
  /** Set off from the case's own words, which everybody reads. */
  const apart = (told: readonly View[]): readonly View[] =>
    told.length === 0 ? [] : [small(strong(said("screen.case.rule-owners-alone"))), ...told];
  return {
    /** Whether an owner is told that the edition leaves the act out until a finding of it is published. */
    waits: (id: string): boolean => all.some((one) => one.notice === "waits_for_publication" && actNoticed(one) === id),
    ofRule: (rule: RuleOf, above: string | null): readonly View[] =>
      apart(
        all
          .filter((one) => {
            const its = ruleNoticed(one);
            return its !== null && isRule(its, rule);
          })
          .map((one) => shown(one, above)),
      ),
    ofAct: (id: string): readonly View[] =>
      apart(all.filter((one) => ruleNoticed(one) === null && actNoticed(one) === id).map((one) => shown(one))),
    /** Those of acts and rules other than these. */
    others: (rules: readonly RuleOf[]): readonly View[] =>
      apart(
        all
          .filter((one) => {
            const [its, id] = [ruleNoticed(one), actNoticed(one)];
            return its !== null
              ? !rules.some((each) => isRule(each, its))
              : !rules.some(({ determination }) => determination === id);
          })
          .map((one) => {
            const [its, id] = [ruleNoticed(one), actNoticed(one)];
            return id === null
              ? shown(one)
              : layout(
                  "stack",
                  small(strong(line(actNamed(id, actOf(id)), its === null ? null : ruleNamed(actOf(id), its)))),
                  shown(one),
                );
          }),
      ),
  };
}
/** Whether a rule stands in the draft as it is now. */
export const isChosen = (draft: Draft, rule: RuleOf): boolean => chosenRules(draft).some((one) => isRule(one, rule));
