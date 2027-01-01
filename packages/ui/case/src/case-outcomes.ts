// The outcomes that members carried to the next edition of a case, on the page of its draft: each in the words it was
// carried with, whether the edition leaves it out, and where it is changed or taken back.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import {
  changed,
  expunged,
  identifier,
  layout,
  link,
  list,
  row,
  said,
  section,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Fault } from "./case-mending.ts";
import { type CaseView, type Draft, type Evidence, isChecked, outcomesIn } from "./case-seen.ts";
import { asked, line, matterAt, sentences, small, unreadSaid, valueIn } from "./parts.ts";
import { chosenRules, rulesHere } from "./rules-seen.ts";
import { actInCase, actNamed } from "./rules-stated.ts";

type Carried = ReturnType<typeof outcomesIn>[number];
const wordsOf = ({ says }: Pick<Carried, "says">): View => (says.words === null ? expunged : written(says.words));
/** An outcome by the words it was carried with, one that waits no more among them; by the act that carried it, where the
 *  reader isn't told them. */
export function outcomeCalled(view: CaseView, carried: string): View {
  const past = (valueIn(view.readings.outcomes)?.each ?? []).flatMap((one) => valueIn(one)?.past ?? []);
  const one = [...outcomesIn(view), ...past].find((each) => String(each.carried) === carried);
  return one === undefined ? identifier(carried) : wordsOf(one);
}

/** What the owners' check tells of one outcome that this edition leaves out, by the act that carried it; `null` for
 *  every other notice. */
function outSaid(one: CaseNotice): readonly [string, View] | null {
  const whole = said(codeWord("case-checks.notice", one.notice));
  switch (one.notice) {
    case "outcome_left_out":
      return [one.carried, sentences(said("screen.case.outcome-left-out"), said(codeWord("case-checks", one.why)))];
    case "waits_for_publication":
      return "carried" in one.what ? [String(one.what.carried), whole] : null;
    // canon:tnxf4b — The removal of cited material is never silent
    case "shown_no_more":
      return "carried" in one.of ? [one.of.carried, whole] : null;
    default:
      return null;
  }
}
const leftOut = (view: CaseView): ReadonlyMap<string, View> =>
  new Map(
    (valueIn(view.readings.check)?.given.notices ?? []).flatMap((one) => [outSaid(one)].filter((it) => it !== null)),
  );
/** Whether an owner is told that the edition leaves one out. */
export const leavesOneOut = (view: CaseView, draft: Draft): boolean => isChecked(view, draft) && leftOut(view).size > 0;

/** What waits for the edition that the draft would be, for whoever may see it: the op gives no other. Why one is left out
 *  the check tells, which is made for the owners alone. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function outcomes(view: CaseView, draft: Draft): View | null {
  if (draft.stands.as !== "next_edition" || draft.aside) return null;
  const read = asked(view.readings.outcomes);
  const [its = { is: "waiting" as const }] = read.is === "read" ? read.value.each : [read];
  if (its.is === "waiting") return null;
  const all = outcomesIn(view);
  const told = isChecked(view, draft) ? leftOut(view) : new Map<string, View>();
  if (its.is === "read" && all.length === 0 && told.size === 0) return null;
  const holds = new Map(all.map((one) => [String(one.carried), one.holds]));
  const acts = [...new Set(chosenRules(draft).map(({ determination }) => determination))];
  return section(
    "screen.case.outcomes",
    layout(
      "stack",
      unreadSaid(its),
      layout("note", said("screen.case.outcomes-say")),
      layout(
        "sheet",
        ...[...new Set([...holds.keys(), ...told.keys()])].map((carried) =>
          row({
            key: `outcome-${carried}`,
            mark: withIcon("clock"),
            words: outcomeCalled(view, carried),
            beneath: holds.get(carried) === false ? changed("screen.matter.waits-no-more") : null,
            says: told.get(carried) ?? null,
          }),
        ),
      ),
      small(said("screen.case.outcome-where")),
      acts.length === 0
        ? null
        : layout(
            "stack",
            small(said("screen.case.outcome-acts")),
            list(acts.map((id) => actNamed(id, valueIn(rulesHere(view, draft).acts.get(id) ?? asked(undefined))))),
          ),
    ),
    { means: "screen.case.outcomes-means" },
  );
}

type Judged = Pick<Evidence, "outcomes" | "determinations">;
type Placed = Pick<Fault, "outcome" | "determination" | "material">;
/** Whether the outcomes of the draft's copy are those that the owners' check is of: a member may have carried one, or
 *  taken one back, since it was drawn, and then a place among them tells of another. */
function areSame(view: CaseView, { outcomes: drawn }: Judged): boolean {
  const out = leftOut(view);
  const now = outcomesIn(view).flatMap((one) => (out.has(String(one.carried)) ? [] : [one.says.words]));
  return now.length === (drawn ?? []).length && now.every((words, at) => words === drawn?.[at]?.says);
}
/** The outcome or the act in which a fault lies, as the facts it was found in have it: an outcome by its words, an act by
 *  its name; no more than that it is one where those facts can't tell which. `null` for a fault of neither.
 *  `isOfNow`: the fault is of the case as an owner's check has it now, and the facts are the draft's copy. */
export function judgedPlace(view: CaseView, fault: Placed, facts: Judged | null, isOfNow: boolean): View | null {
  if (fault.outcome !== null) {
    const one = facts === null || (isOfNow && !areSame(view, facts)) ? undefined : facts.outcomes?.[fault.outcome];
    return line(said(codeWord("case-drafts", "outcome")), one === undefined ? null : written(one.says));
  }
  if (fault.determination === null) return null;
  const one = facts?.determinations?.[fault.determination];
  return one === undefined ? said(codeWord("case-drafts", "determination")) : actInCase(one);
}
/** Where that is changed: on the act's own page. An outcome is taken back there and carried again in other words. Of a
 *  document that one rests on it isn't said, since that is mended at the document. */
export function judgedMended(view: CaseView, fault: Placed, facts: Judged | null, isOfNow: boolean): View | null {
  if (fault.material !== null) return null;
  if (fault.outcome === null) return fault.determination === null ? null : small(said("screen.case.act-mend"));
  const one = facts === null || (isOfNow && !areSame(view, facts)) ? undefined : facts.outcomes?.[fault.outcome];
  const act = one === undefined || one.is === "success" ? undefined : facts?.determinations?.[one.breach.determination];
  return small(
    sentences(
      said("screen.case.outcome-mend"),
      act === undefined ? null : link(matterAt(String(act.determination)), said("screen.case.rule-to-act")),
    ),
  );
}
