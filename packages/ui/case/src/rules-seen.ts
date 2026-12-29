// The rules that a case may set beside an act: those its owners chose, and, for an owner, those on its findings and in
// the last edition; and what is asked of each. What of them is drawn stands in `rules-stated.ts` and `case-rules.ts`.

import type { CaseNotice, RuleOf as RuleNoticed } from "@civicsmith/slice-case-check-forms";
import type { CaseDetermination } from "@civicsmith/slice-case-document";
import { type Ask, each, look, type Reading, taken } from "@civicsmith/ui-shell";
import type { Beside, CaseView, Draft } from "./case-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { factsIn, valueIn } from "./parts.ts";

/** A rule beside an act: the determination, and one rule of it with its portion, `null` for the whole. */
export type RuleOf = { readonly [Place in keyof RuleNoticed]: Place extends "portion" ? string | null : string };
export const ruleKey = ({ determination, norm, portion }: RuleOf): string =>
  JSON.stringify([determination, norm, portion]);
export const isRule = (one: RuleOf, other: RuleOf): boolean => ruleKey(one) === ruleKey(other);

type Judged = Answer<"readDetermination">["determination"];
type Told =
  | { readonly of: "labels"; readonly is: Answer<"labelsOf"> }
  | { readonly of: "names"; readonly is: Answer<"namesOfNorms"> }
  | { readonly of: "event"; readonly is: Answer<"readEvent"> };
/** An act beside its rules as the team has it, with what names its office, its rules and what kind of thing it was. */
export type Act = Beside<Judged, Told>;
export type Rule = Judged["norms"][number];

/** Acts found for the case in one way: chosen for it, on one of its findings, or stated by the edition before, and then
 *  with the rules that one `stated`; and whether there are more. */
type Found = {
  readonly acts: readonly { readonly determination: string; readonly act: Reading<Act> }[];
  readonly stated: readonly RuleOf[];
  readonly isPart: boolean;
};
/** Where the reader stands in the project, by which it is known what they are told; and then the draft's acts. */
export type Ruled = Beside<Answer<"projectStanding">, Beside<Draft, Found>>;

const actOf = (determination: string): Ask<Act> =>
  taken(
    each(look(OPS.readDetermination, { determination }), ({ determination: { act, norms } }): readonly Ask<Told>[] => [
      taken(look(OPS.labelsOf, { ids: [String(act.office)] }), (is) => ({ of: "labels", is }) as const),
      taken(
        look(OPS.namesOfNorms, { ids: [...new Set(norms.map(({ norm }) => String(norm)))] }),
        (is) => ({ of: "names", is }) as const,
      ),
      ...(act.event === null
        ? []
        : [taken(look(OPS.readEvent, { event: String(act.event) }), (is) => ({ of: "event", is }) as const)]),
    ]),
    ({ given, each: names }) => ({ given: given.determination, each: names }),
  );

/** How many acts are listed for each finding, and how many of the last edition's. */
const ACTS = 20;
/** The most findings whose acts are asked for. */
const FINDINGS = 20;

type Entry = NonNullable<Draft["parts"]["rules"]["words"]>[number];
type Seen = Exclude<Entry["rule"], { readonly unseen: unknown }>;
const seen = ({ rule }: Entry): readonly RuleOf[] => {
  if ("unseen" in rule) return [];
  const { determination, norm, portion } = rule as Seen;
  return [{ determination: String(determination), norm: String(norm), portion }];
};
/** The rules the draft holds that the reader may see, in its order. */
export const chosenRules = ({ parts }: Pick<Draft, "parts">): readonly RuleOf[] =>
  (parts.rules.words ?? []).flatMap(seen);
/** The same as they are given back when the part is written: one the reader may not see by its place's key alone. */
// canon:343836 — A write over a stale base is never silently applied
export const rulesBack = ({ parts }: Pick<Draft, "parts">): readonly (RuleOf | { readonly key: string })[] =>
  (parts.rules.words ?? []).flatMap((one): readonly (RuleOf | { readonly key: string })[] =>
    "unseen" in one.rule ? [{ key: String(one.key) }] : seen(one),
  );

const inTurn = (all: readonly RuleOf[]): readonly string[] => [
  ...new Set(all.map(({ determination }) => determination)),
];
const inOrder = (ids: readonly string[], acts: readonly Reading<Act>[]): Found["acts"] =>
  ids.map((determination, at) => ({ determination, act: acts[at] ?? { is: "waiting" } }));

/** Asks for the acts of a draft. Who is no owner is told of no rule but those chosen, so no more is asked for them; nor
 *  is it of a draft that nobody writes any more. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export const askRules = (project: string, draft: string): Ask<Ruled> =>
  each(look(OPS.projectStanding, { project }), ({ position }) => [
    each(look(OPS.readDraft, { project, draft }), (given): readonly Ask<Found>[] => {
      const { stands, aside, parts } = given;
      const questions = (parts.findings.words ?? []).flatMap(({ question }) =>
        typeof question === "string" ? [question as string] : [],
      );
      const chosen = inTurn(chosenRules(given)).map((one) =>
        taken(
          actOf(one),
          (value): Found => ({
            ...{ stated: [], isPart: false },
            acts: [{ determination: one, act: { is: "read", value } }],
          }),
        ),
      );
      if (position !== "owner" || aside || stands.as === "published") return chosen;
      return [
        ...chosen,
        ...questions.slice(0, FINDINGS).map((finding, at) =>
          taken(
            each(
              look(OPS.determinations, {
                ...{ project, event: null, office: null, norm: null, finding, outcome: null },
                ...{ superseded: false, after: null, limit: ACTS },
              }),
              ({ items }) => items.map(({ determination }) => actOf(String(determination))),
            ),
            ({ given: { items, next }, each: acts }): Found => ({
              stated: [],
              isPart: next !== null || (at === 0 && questions.length > FINDINGS),
              acts: inOrder(
                items.map(({ determination }) => String(determination)),
                acts,
              ),
            }),
          ),
        ),
        // A next edition begins with none, and its owners see what the last one stated.
        ...(stands.as !== "next_edition"
          ? []
          : [
              taken(
                each(look(OPS.readCase, { case: stands.case, edition: null } as never), (page) =>
                  inTurn(statedIn(page)).slice(0, ACTS).map(actOf),
                ),
                ({ given: page, each: acts }): Found => {
                  const stated = statedIn(page);
                  const ids = inTurn(stated);
                  return { stated, isPart: ids.length > ACTS, acts: inOrder(ids.slice(0, ACTS), acts) };
                },
              ),
            ]),
      ];
    }),
  ]);
/** The rules that an edition states, each beside its act. */
const statedIn = ({ edition }: Answer<"readCase">): readonly RuleOf[] =>
  (factsIn(edition.document.text).determinations ?? []).flatMap(({ determination, rules = [] }) =>
    rules.map(({ norm, portion }) => ({ determination: String(determination), norm: String(norm), portion })),
  );

/** What was read of a draft's acts: each once, by its id; those that aren't chosen, in the order they were found; the
 *  rules of the last edition; what is still coming or couldn't be read; and whether there are more. */
export type RulesHere = {
  readonly acts: ReadonlyMap<string, Reading<Act>>;
  readonly others: readonly string[];
  readonly last: readonly RuleOf[];
  readonly readings: readonly Reading<unknown>[];
  readonly isPart: boolean;
};
export function rulesHere({ readings: { ruled } }: Pick<CaseView, "readings">, draft: Draft): RulesHere {
  const chosen = inTurn(chosenRules(draft));
  const outer = ruled ?? ({ is: "waiting" } as const);
  const inner = valueIn(outer)?.each[0];
  const all = valueIn(inner)?.each ?? [];
  const read = all.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const acts = new Map(read.flatMap((one) => one.acts.map(({ determination, act }) => [determination, act] as const)));
  // An act chosen that can't be read has no other place to say so.
  const asked = valueIn(inner)?.given;
  for (const [at, id] of (asked === undefined ? [] : inTurn(chosenRules(asked))).entries())
    if (!acts.has(id)) acts.set(id, (all[at] ?? { is: "waiting" }) as Reading<Act>);
  return {
    acts,
    others: [...acts.keys()].filter((one) => !chosen.includes(one)),
    last: read.flatMap(({ stated }) => stated),
    readings: [outer, ...(inner === undefined ? [] : [inner]), ...all],
    isPart: read.some(({ isPart }) => isPart),
  };
}

/** Whether the last edition stated a rule of this act, by this determination or by the one it took the place of. */
export const wasInLast = ({ last }: RulesHere, { determination, supersedes }: Judged, rule: Rule): boolean =>
  [String(determination), ...(supersedes === null ? [] : [String(supersedes.determination)])].some((one) =>
    last.some((other) =>
      isRule(other, { determination: one, norm: String(rule.norm), portion: rule.portion as string | null }),
    ),
  );

// ---- what an owner is told of rules ----

const OF_A_RULE = [
  "rule_not_stated",
  "rule_held_by",
  "rule_not_given",
  "left_out_against",
  "rule_reads_otherwise",
  "left_out_unmentioned",
] as const;
const OF_AN_ACT = ["cause_not_shown", "determination_left_out"] as const;
/** Whether something an owner is told is of an act or a rule of the case, and stands where those are shown. */
export type RuleNotice =
  | Extract<
      CaseNotice,
      { readonly notice: (typeof OF_A_RULE)[number] | (typeof OF_AN_ACT)[number] | "left_out_others" }
    >
  | (Extract<CaseNotice, { readonly notice: "shown_no_more" }> & { readonly of: { readonly determination: unknown } })
  | (Extract<CaseNotice, { readonly notice: "waits_for_publication" }> & {
      readonly what: { readonly determination: unknown };
    });
export const isOfRules = (one: CaseNotice): one is RuleNotice =>
  (one.notice === "shown_no_more" && "determination" in one.of) ||
  (one.notice === "waits_for_publication" && "determination" in one.what) ||
  one.notice === "left_out_others" ||
  ([...OF_A_RULE, ...OF_AN_ACT] as readonly string[]).includes(one.notice);
/** The act a notice is of, `null` for one that names none; and the rule, `null` where it is of the act as a whole. */
export const actNoticed = (one: RuleNotice): string | null =>
  one.notice === "left_out_others"
    ? null
    : String(
        one.notice === "shown_no_more"
          ? one.of.determination
          : one.notice === "waits_for_publication"
            ? one.what.determination
            : one.determination,
      );
export const ruleNoticed = (one: RuleNotice): RuleOf | null =>
  "norm" in one ? { determination: String(one.determination), norm: String(one.norm), portion: one.portion } : null;

/** The documents that these notices name, which are asked for with those something is wanted of. */
export const documentsNoticed = (notices: readonly CaseNotice[]): readonly string[] =>
  notices.flatMap((one) =>
    one.notice === "rule_held_by" && one.why.is === "not_publishable"
      ? [...one.why.cannotGo.map(({ document }) => String(document)), ...one.why.unread.map(String)]
      : one.notice === "left_out_unmentioned"
        ? one.documents.map(({ document }) => String(document))
        : one.notice === "brought_by_rules"
          ? one.documents.map(String)
          : [],
  );

/** Whether a check speaks of just the rules that the evidence of the draft's copy states, in their order: every rule
 *  chosen, but for those that its notices tell are not in the case. Only then do its places among them mean the same
 *  rules there: what moved since the evidence was drawn may be told of no finding. */
export function isOfDrawn(
  draft: Draft | null,
  determinations: readonly CaseDetermination[] | null,
  notices: readonly CaseNotice[] | null,
): boolean {
  if (draft === null || determinations === null || notices === null) return false;
  if ((draft.parts.rules.words ?? []).some(({ rule }) => "unseen" in rule)) return false;
  const drawn = determinations.flatMap(({ determination, rules = [] }) =>
    rules.map(({ norm, portion }) => ({ determination: String(determination), norm: String(norm), portion })),
  );
  const told = notices.filter(isOfRules);
  const isOut = (rule: RuleOf): boolean =>
    told.some((one) =>
      one.notice === "rule_not_given"
        ? isRule(ruleNoticed(one) as RuleOf, rule)
        : (one.notice === "determination_left_out" ||
            one.notice === "waits_for_publication" ||
            (one.notice === "shown_no_more" && "what" in one.of && one.of.what === "act")) &&
          actNoticed(one) === rule.determination,
    );
  // In the same order as well, act by act: the same rules in another order have other places.
  const left = chosenRules(draft).filter((one) => !isOut(one));
  const checked = inTurn(left).flatMap((act) => left.filter(({ determination }) => determination === act));
  return (
    checked.length === drawn.length &&
    checked.every((one, at) => drawn[at] !== undefined && isRule(one, drawn[at] as (typeof drawn)[number]))
  );
}
