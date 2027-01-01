// What a case says of the acts it sets beside rules, by the evidence of its draft's copy or by its text: each act by its
// name, and of each rule the sentences that the edition prints. No outcome is worded or worked out here.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseDetermination, CaseRule } from "@civicsmith/slice-case-document";
import { thingCalled } from "@civicsmith/slice-case-facts";
import { chosenApart, labelSaid } from "@civicsmith/ui-apart";
import {
  called,
  layout,
  link,
  list,
  type Phrase,
  paragraph,
  said,
  strong,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type CaseView, type Draft, type Evidence, evidenceOf } from "./case-seen.ts";
import { openSaid } from "./open-said.ts";
import { asked, joined, line, matterAt, sentences, small, unreadSaid, valueIn, worldTime } from "./parts.ts";
import { type Act, apartAt, chosenRules, isRule, type OfficeTold, type RuleOf, rulesHere } from "./rules-seen.ts";

type Rule = Pick<RuleOf, "norm" | "portion">;
const toldIn = (act: Act) => act.each.flatMap((one) => (one.is === "read" ? [one.value] : []));

/** What names an act: what kind of thing it was, which leads to its own page; whose it was; and when. What can't be told
 *  of it is left out, and its own page says why. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function actNamed(determination: string, act: Act | null, isLed = true): View {
  const told = act === null ? [] : toldIn(act);
  const event = told.find((one) => one.of === "event");
  const labels = told.find((one) => one.of === "labels");
  const office = labels?.is.find(({ id }) => id === String(act?.given.act.office))?.label ?? null;
  const kind: Phrase = event === undefined ? "screen.standard.an-act" : codeWord("time", event.is.kind);
  return line(
    isLed ? link(matterAt(determination), said(kind)) : said(kind),
    office === null ? null : called(office),
    event === undefined || event.is.putOff || event.is.when === null ? null : worldTime(event.is.when),
  );
}
/** The office whose act it was, which leads to its own page; `null` where the act isn't read. */
export function officeNamed(act: Act | null): View | null {
  if (act === null) return null;
  const id = String(act.given.act.office);
  const labels = toldIn(act).find((one) => one.of === "labels");
  const label = labels?.is.find((one) => one.id === id)?.label ?? null;
  const name = label === null ? said(codeWord("looks", "entity")) : called(label);
  return thing({ kind: "entity", id, name, card: [name] });
}
/** What tells the office of an act from another of its name, to stand beside the act where it is chosen; that it is still
 *  being read, so that nobody takes the office for the only one of a name before that is known; or nothing. */
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function officeApart(act: Act | null): View | null {
  const reading = act?.each[apartAt];
  if (reading === undefined || (reading.is === "read" && reading.value.of !== "apart")) return null;
  const chosen = reading.is === "read" ? { ...reading, value: (reading.value as OfficeTold).is } : reading;
  if (chosen.is === "waiting" || (chosen.is === "read" && chosen.value.others.is === "waiting"))
    return said("screen.subject.who-waiting");
  return chosenApart(chosen, labelSaid);
}
/** A rule of an act by its citation, and the portion that is meant. */
export function ruleNamed(act: Act | null, { norm, portion }: Rule): View {
  const names = act === null ? undefined : toldIn(act).find((one) => one.of === "names");
  const name = names?.is.find(({ id }) => id === norm)?.name ?? null;
  return ruleCalled(name?.citation ?? null, portion);
}
export const ruleCalled = (citedAs: string | null, portion: string | null): View =>
  line(
    citedAs === null ? said("screen.question.a-rule") : called(citedAs),
    portion === null ? null : said({ key: "screen.standard.provision", values: { path: portion } }),
  );

type Judged = {
  readonly determinations: Evidence["determinations"];
  readonly leftOut?: Evidence["leftOut"];
};
type ListPart = NonNullable<Judged["leftOut"]>["rules"][number]["part"];
type Stated = { readonly one: CaseDetermination; readonly rule: CaseRule };
/** What a case states of one rule that was set beside an act, `null` where it states nothing of it. */
export const statedOf = (facts: Pick<Judged, "determinations">, rule: RuleOf): Stated | null =>
  (facts.determinations ?? []).flatMap((one) =>
    (one.rules ?? []).flatMap((each) =>
      isRule(rule, { determination: String(one.determination), norm: String(each.norm), portion: each.portion })
        ? [{ one, rule: each }]
        : [],
    ),
  )[0] ?? null;
/** The rules chosen for the case that the reader sees and that the evidence of the draft's copy holds. */
export function statedHere(view: CaseView, draft: Draft): readonly Stated[] {
  const facts = evidenceOf(view);
  return facts === null
    ? []
    : chosenRules(draft).flatMap((rule) => {
        const one = statedOf(facts, rule);
        return one === null ? [] : [one];
      });
}

/** The fixed sentences of an edition on one rule: what Civicsmith states, whole, or that it states no outcome, by the
 *  kind of reason and no more; what an earlier edition stated otherwise; and beside a rule without a list its words, by
 *  what was done. Whatever it reads, it is drawn alike. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export const ruleStated = (rule: CaseRule): View =>
  layout(
    "stack",
    paragraph(
      "none" in rule
        ? noneSaid(rule)
        : together(said({ key: "screen.published.rule-states", values: { says: "" } }), called(rule.says)),
    ),
    rule.before === undefined
      ? null
      : paragraph(
          said({ key: `screen.published.rule-before-${rule.before.reads}`, values: { edition: rule.before.edition } }),
        ),
    rule.words === null ? small(said("screen.published.rule-words_not_given")) : null,
    rule.rows.length === 0
      ? null
      : list(
          rule.rows.map(({ requires, did }) =>
            sentences(
              together(said({ key: "screen.published.rule-requires", values: { requires: "" } }), written(requires)),
              did === null
                ? said("screen.published.rule-done_not_shown")
                : together(said({ key: "screen.published.rule-done", values: { says: "" } }), written(did.says)),
            ),
          ),
        ),
    rule.open === undefined ? null : openSaid(rule.open),
  );
const noneSaid = (rule: Extract<CaseRule, { readonly none: unknown }>): View =>
  rule.none === "overridden"
    ? said({ key: "screen.published.rule-none-overridden", values: { by: rule.overriddenBy.join("; ") } })
    : said(`screen.published.rule-none-${rule.none}`);

/** What the case says of a rule that was chosen for it, as its draft was last drawn; that it isn't drawn yet, which is
 *  never told as no outcome; or that the draft as drawn states nothing of it. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function caseSays(view: CaseView, rule: RuleOf): View | null {
  const copy = asked(view.readings.copy);
  if (copy.is !== "read") return unreadSaid(copy);
  const facts = evidenceOf(view);
  if (facts === null || facts.determinations == null) return layout("note", said("screen.published.rule-not-drawn"));
  const one = statedOf(facts, rule);
  return one === null ? layout("note", said("screen.case.rule-not-in-drawn")) : ruleStated(one.rule);
}

/** An act of a case by the words that the case has for it. */
export const actInCase = ({ determination, act }: CaseDetermination, isLed = true): View =>
  line(
    isLed ? link(matterAt(String(determination)), called(act.what)) : called(act.what),
    called(thingCalled({ name: act.office, numbers: act.named.office.numbers })),
    act.when === null ? said("screen.published.no-date") : worldTime(act.when),
  );

/** The part of a rule that an outcome speaks of, and what wasn't looked at. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partSaid = (part: ListPart): View =>
  said(
    part === null
      ? "screen.published.rule-whole"
      : {
          key: "screen.published.rule-part",
          values: { speaks_of: part.speaksOf, not_looked_at: part.notLookedAt.join("; ") },
        },
  );

/** Every act that a case or a draft of it states, whole, for whoever reads the copy: each rule, and what the case says
 *  was left out of it (what else was, `left-out-stated.ts` draws). `null` where the case sets no act beside a rule. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function actsStated(facts: Judged): View | null {
  const all = (facts.determinations ?? []).filter(({ rules }) => rules !== undefined);
  const left = facts.leftOut ?? null;
  if (all.length === 0) return null;
  return layout(
    "stack",
    ...(facts.determinations ?? []).map((one, at) =>
      one.rules === undefined
        ? null
        : layout(
            "box",
            strong(actInCase(one, false)),
            ...one.rules.flatMap((rule) => [strong(ruleCalled(rule.citedAs, rule.portion)), ruleStated(rule)]),
            ...(left?.rules ?? [])
              .filter((each) => each.at === at)
              .map(({ citedAs, portion, part }) =>
                small(
                  sentences(
                    said({ key: "screen.published.rule-left_out_against", values: { cited_as: citedAs } }),
                    portion === null ? null : said({ key: "screen.published.against-portion", values: { portion } }),
                    partSaid(part),
                  ),
                ),
              ),
          ),
    ),
  );
}

/** An act that a sentence rests on, with the rules of it that the case has. Of one that it has no rule of, that is said,
 *  since no sentence of a case may cite it. */
export function actCited(view: CaseView, draft: Draft, determination: string): View {
  const act = valueIn(rulesHere(view, draft).acts.get(determination));
  const its = chosenRules(draft).filter((one) => one.determination === determination);
  return line(
    actNamed(determination, act),
    its.length === 0
      ? said("screen.case.rule-act-not-in")
      : joined(
          its.map((one) => ruleNamed(act, one)),
          "; ",
        ),
  );
}
