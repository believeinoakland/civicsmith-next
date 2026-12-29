```ts
// DRAFT for packages/ui/case/src/rules-seen.ts: never compiled. Still to write: factsIn (move the parsing of
// docket-seen.ts `factsOf` into parts.ts, safe on text without facts), statedBefore, ruleIn (a rule in a stated text).
import { type Ask, each, look, type Reading, taken } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

export type RuleOf = { readonly determination: string; readonly norm: string; readonly portion: string | null };
export const ruleKey = ({ determination, norm, portion }: RuleOf): string => JSON.stringify([determination, norm, portion]);
type Judged = Answer<"readDetermination">["determination"];
type Told =
  | { readonly of: "labels"; readonly is: Answer<"labelsOf"> }
  | { readonly of: "names"; readonly is: Answer<"namesOfNorms"> }
  | { readonly of: "event"; readonly is: Answer<"readEvent"> };
export type Act = { readonly given: Judged; readonly each: readonly Reading<Told>[] };
/** Acts chosen for the case, on one of its findings, or stated by the edition before; and whether there are more. */
export type Found = { readonly by: "chosen" | "finding" | "last"; readonly acts: readonly Reading<Act>[]; readonly isPart: boolean };
type Draft = Answer<"readDraft">;
export type Ruled = { readonly given: Draft; readonly each: readonly Reading<Found>[] };

const actOf = (determination: string): Ask<Act> =>
  taken(
    each(look(OPS.readDetermination, { determination }), ({ determination: { act, norms } }): readonly Ask<Told>[] => [
      taken(look(OPS.labelsOf, { ids: [String(act.office)] }), (is) => ({ of: "labels", is }) as const),
      taken(look(OPS.namesOfNorms, { ids: [...new Set(norms.map(({ norm }) => String(norm)))] }), (is) => ({ of: "names", is }) as const),
      ...(act.event === null ? [] : [taken(look(OPS.readEvent, { event: String(act.event) }), (is) => ({ of: "event", is }) as const)]),
    ]),
    ({ given, each: names }) => ({ given: given.determination, each: names }),
  );
const ACTS = 20;
export const rulesChosen = ({ parts }: Pick<Draft, "parts">) =>
  (parts.rules.words ?? []).flatMap(({ key, rule }) => ("unseen" in rule ? [] : [{ key, ...rule }]));
export const askRules = (project: string, whole: Ask<Draft>, questions: (draft: Draft) => readonly string[]) =>
  each(whole, (draft): readonly Ask<Found>[] => [
    ...[...new Set(rulesChosen(draft).map(({ determination }) => String(determination)))].map((one) =>
      taken(actOf(one), (act): Found => ({ by: "chosen", acts: [{ is: "read", value: act }], isPart: false }))),
    ...questions(draft).map((finding) =>
      taken(
        each(look(OPS.determinations, { project, event: null, office: null, norm: null, finding, outcome: null, superseded: false, after: null, limit: ACTS }),
          ({ items }) => items.map(({ determination }) => actOf(String(determination)))),
        ({ given, each: acts }): Found => ({ by: "finding", acts, isPart: given.next !== null }))),
    // for a next edition: each(look(OPS.readCase, { case, edition: null }), page => the determinations its text states)
  ]);
```
