// Which AIs can do a piece of work that the ones in use can't: what a team, a project or a member is told in place of a
// bare "no". The AIs they have go on with the rest, and nothing here asks anybody to change provider.

import { codeWord } from "@civicsmith/edge-words";
import type { AiPart, PartResult } from "@civicsmith/found-ai-gate";
import type { AccountLine } from "@civicsmith/slice-ai-accounts";
import type { AiId, CatalogEntry, CheckStanding, ListedPlan } from "@civicsmith/slice-ai-catalog";
import {
  called,
  fold,
  layout,
  link,
  list,
  paragraph,
  row,
  said,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { connectable, reasonShown } from "./listed.ts";
import {
  type AnyAi,
  type Catalog,
  connectAt,
  entryOf,
  inLanguage,
  isOwn,
  type Known,
  line,
  listing,
  planNamed,
  planOf,
  providerNamed,
  sentences,
  space,
  type Whose,
} from "./parts.ts";

type Reason = CatalogEntry["notOffered"][AiPart][number];
type Verdict = PartResult["verdict"];
type Account = Pick<AccountLine, "account" | "name" | "plan" | "ais" | "on">;

const TEST_LACKS = {
  not_suitable: "part_not_passed",
  not_tested: "part_not_tested",
  not_rated: "part_not_rated",
} as const satisfies Partial<Record<Verdict, Reason["why"]>>;
const isPassed = (verdict: Verdict): verdict is "passes" | "passes_with_limits" =>
  verdict === "passes" || verdict === "passes_with_limits";

/** What the test of a part found of an AI in each form that a plan asks it in. */
function verdictsOn(ai: AnyAi, plan: string, part: AiPart): readonly Verdict[] {
  if (isOwn(ai)) return ai.plan === plan ? [ai.result?.parts[part].verdict ?? "not_tested"] : [];
  const asked = ai.plans.find((one) => one.plan === plan)?.asked ?? [];
  return ai.forms
    .filter((form) => asked.some(({ adapter }) => adapter.name === form.adapter))
    .map(({ parts }) => parts[part].verdict);
}

// ---- which can ----

/** Whether an AI is left out by a check that the reader alone requires, which says nothing of anybody else's work.
 *  `checks` are the ones required where the page speaks for more than its reader, else `null`. */
const isReadersOwn = (reason: Reason, checks: readonly CheckStanding[] | null): boolean =>
  checks !== null &&
  "check" in reason &&
  !checks.some(
    ({ check, required, acceptsExceptions }) =>
      check === reason.check && required && !(reason.why === "check_has_exceptions" && acceptsExceptions === true),
  );

/** Whether an AI that a check of the reader's own leaves out can be used by nobody here all the same: its one plan has
 *  ended, or fails a check that is required here. Of several plans the reasons don't say which has which. */
const isOutForAll = (why: readonly Reason[], plans: number, checks: readonly CheckStanding[] | null): boolean =>
  why.some((one) => one.why === "not_allowed" || one.why === "lapsed" || one.why === "retired") ||
  (plans === 1 && why.some((one) => one.why === "plan_ended" || ("check" in one && !isReadersOwn(one, checks))));

type Fitting = { readonly ai: AnyAi; readonly plans: readonly ListedPlan[]; readonly limited: boolean };
type Able = {
  readonly can: readonly Fitting[];
  /** Those that nothing but what is allowed keeps back. */
  readonly kept: readonly { readonly ai: AnyAi; readonly why: readonly Reason[] }[];
  /** Those that passed the test and that a check of the reader's own keeps back, so that no more is known of them. */
  readonly unsure: readonly AnyAi[];
};

/** Which AIs can do a part, as the catalog answers it for the work shown. */
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
function ableFor(part: AiPart, catalog: Catalog, checks: readonly CheckStanding[] | null, known: Known): Able {
  const can: Fitting[] = [];
  const kept: Able["kept"][number][] = [];
  const unsure: AnyAi[] = [];
  const byName = [...catalog.entries].sort((one, other) =>
    one.ai.name.localeCompare(other.ai.name, known.language, { numeric: true }),
  );
  for (const { ai, notOffered } of byName) {
    const why = notOffered[part];
    const reached = isOwn(ai) ? [ai.plan] : ai.plans.map(({ plan }) => plan);
    const passed = reached.filter((plan) => verdictsOn(ai, plan, part).some(isPassed));
    if (why.length === 0) {
      const plans = passed.flatMap((id) => planOf(known, id) ?? []).filter(connectable);
      const verdicts = passed.flatMap((plan) => verdictsOn(ai, plan, part)).filter(isPassed);
      can.push({ ai, plans, limited: verdicts.length > 0 && !verdicts.includes("passes") });
    } else if (why.every((one) => one.why === "not_allowed")) kept.push({ ai, why });
    else if (
      passed.length > 0 &&
      why.some((one) => isReadersOwn(one, checks)) &&
      !isOutForAll(why, reached.length, checks)
    )
      unsure.push(ai);
  }
  return { can, kept, unsure };
}

/** An AI with who provides it, since two providers may have the same one. */
const named = (ai: AnyAi, known: Known, more: View | null = null): View =>
  together(
    strong(called(ai.name)),
    called(" ("),
    line(isOwn(ai) ? said("screen.ai.own") : called(providerNamed(known, ai.provider)), more),
    called(")"),
  );

/** What the reader may do about it where this is shown. */
export type Reach = {
  /** For whom they connect an account; `null` where they may connect none. */
  readonly whose: Whose | null;
  /** The accounts in use here, as the page shows them. */
  readonly accounts: readonly Account[];
  /** The checks required here, where the page speaks for more than its reader. */
  readonly checks: readonly CheckStanding[] | null;
};

/** How each AI is reached: its plans, each leading to its steps for whoever may connect it, and an account in use whose
 *  plan has it already. */
// canon:a77h97 — AI providers
function reaching({ can }: Able, { whose, accounts }: Reach, known: Known): View {
  const planOn = (ai: AnyAi, { plan, name }: ListedPlan): View => {
    const words = isOwn(ai) ? called(inLanguage(name, known.language)) : called(planNamed(known, plan));
    return whose === null ? words : link(connectAt(plan, whose), words);
  };
  const leads = whose !== null && can.some(({ plans }) => plans.length > 0);
  return layout(
    "stack",
    layout("small", sentences(said("screen.ai.able-by-name"), leads ? said("screen.ai.able-leads") : null)),
    list(
      can.map(({ ai, plans }) => {
        const [only, ...more] = plans;
        const held =
          only === undefined || more.length > 0
            ? []
            : accounts.filter((one) => one.plan === only.plan && !one.ais.includes(ai.ai));
        return layout(
          "stack",
          paragraph(
            strong(called(ai.name)),
            plans.length === 0 ? null : [called(": "), listing(...plans.map((plan) => planOn(ai, plan)))],
          ),
          more.length === 0 ? null : layout("small", said("screen.ai.able-plans")),
          ...held.map(({ name }) =>
            layout("small", said({ key: "screen.ai.able-account", values: { account: name } })),
          ),
        );
      }),
    ),
  );
}

/** Which AIs can do a part that none in use does, those that aren't allowed here apart; that none can; or that this can't
 *  be told while the list can't be read. */
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
export function ableShown(part: AiPart, reach: Reach, known: Known): View {
  const { catalog } = known;
  if (catalog === null)
    return layout(
      "stack",
      layout("small", said("screen.ai.able-which"), space, undetermined(said("screen.ai.list-unread"))),
      layout("small", said("screen.ai.able-by-hand")),
    );
  const able = ableFor(part, catalog, reach.checks, known);
  const { can, kept, unsure } = able;
  const others = kept.length + unsure.length > 0;
  return layout(
    "stack",
    can.length > 0
      ? layout(
          "small",
          said("screen.ai.able-these"),
          space,
          listing(
            ...can.map(({ ai, limited }) =>
              named(ai, known, limited ? said(codeWord("ai-gate", "passes_with_limits")) : null),
            ),
          ),
        )
      : layout(
          "small",
          sentences(
            others ? null : said(catalog.list === null ? "screen.ai.list-none" : "screen.ai.able-none"),
            said("screen.ai.able-by-hand"),
          ),
        ),
    kept.length === 0
      ? null
      : layout(
          "small",
          said("screen.ai.able-kept"),
          space,
          listing(
            ...kept.map(({ ai, why }) => named(ai, known, listing(...why.map((one) => reasonShown(one, known))))),
          ),
        ),
    unsure.length === 0
      ? null
      : layout("small", said("screen.ai.able-unsure"), space, listing(...unsure.map((ai) => named(ai, known)))),
    can.length === 0 ? null : fold(`able-${part}`, "screen.ai.able-how", reaching(able, reach, known)),
  );
}

/** That the AIs in use go on with what else they can do, by the accounts that are on; `null` where they can do nothing, or
 *  that can't be told. */
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
export function restShown(accounts: readonly Account[], known: Known): View | null {
  const canStill = accounts.some(
    ({ on, ais, plan }) =>
      on &&
      ais.some((id) => {
        const entry = entryOf(known, id);
        return (
          entry !== null &&
          (Object.keys(entry.notOffered) as AiPart[]).some(
            (part) => entry.notOffered[part].length === 0 && verdictsOn(entry.ai, plan, part).some(isPassed),
          )
        );
      }),
  );
  return canStill ? layout("small", said("screen.ai.able-rest")) : null;
}

// ---- what the ones in use can't do ----

type Lack = { readonly ai: AnyAi; readonly why: readonly Reason[] };
/** Why an AI that an account uses isn't offered for a part, by what was found of it as the account's plan asks it; or
 *  `null` where it is, or where only a check of the reader's own stands against it. */
function lackOf(id: AiId, plan: string, part: AiPart, known: Known, checks: readonly CheckStanding[]): Lack | null {
  const entry = entryOf(known, id);
  if (entry === null) return null;
  const { ai, notOffered } = entry;
  const [all, verdicts] = [notOffered[part], verdictsOn(ai, plan, part)];
  const others = all.filter((one) => !("part" in one) && !isReadersOwn(one, checks));
  if (!verdicts.some(isPassed)) {
    const found = [...new Set(verdicts.flatMap((one) => (isPassed(one) ? [] : [TEST_LACKS[one]])))];
    const tests = found.map((why): Reason => (why === "part_not_rated" ? { why, part, because: null } : { why, part }));
    return { ai, why: [...others, ...(tests.length > 0 ? tests : all.filter((one) => "part" in one))] };
  }
  return all.length === 0 || all.some((one) => isReadersOwn(one, checks)) ? null : { ai, why: others };
}

/** Each part that no AI on these accounts can do, where a test is among the reasons: which, why, and which AIs can.
 *  Parts that stand alike are told together. `null` where there is none. */
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
export function lacksShown(reach: Reach & { readonly checks: readonly CheckStanding[] }, known: Known): View | null {
  const { accounts, checks } = reach;
  const { catalog } = known;
  const used = accounts.flatMap(({ ais, plan }) => ais.map((ai) => ({ ai, plan })));
  const inList = used.filter(({ ai }) => entryOf(known, ai) !== null);
  const [first] = inList;
  if (catalog === null || first === undefined) return null;
  const parts = Object.keys(entryOf(known, first.ai)?.notOffered ?? {}) as AiPart[];
  const alike = new Map<string, { readonly lacks: readonly Lack[]; readonly parts: AiPart[] }>();
  for (const part of parts) {
    const lacks = inList.flatMap(({ ai, plan }) => lackOf(ai, plan, part, known, checks) ?? []);
    if (lacks.length < inList.length || !lacks.some(({ why }) => why.some((one) => "part" in one))) continue;
    const told = lacks.map(({ ai, why }) => [ai.ai, why.map((one) => ("part" in one ? one.why : one))]);
    const key = JSON.stringify([told, ableKey(part, reach, known)]);
    const held = alike.get(key) ?? { lacks, parts: [] };
    held.parts.push(part);
    alike.set(key, held);
  }
  if (alike.size === 0) return null;
  return layout(
    "stack",
    restShown(accounts, known),
    layout(
      "sheet",
      ...[...alike.values()].map(({ lacks, parts: those }) =>
        row({
          key: `lacks-${those[0]}`,
          mark: withIcon("machine"),
          words: strong(listing(...those.map((part) => said(codeWord("ai-gate", part))))),
          says: layout(
            "stack",
            list(
              [...new Map(lacks.map((one) => [JSON.stringify([one.ai.ai, one.why]), one])).values()]
                .filter(({ why }) => why.length > 0)
                .map(({ ai, why }) => [
                  called(`${ai.name}: `),
                  listing(...why.map((one) => together(reasonShown(one, known)))),
                ]),
            ),
            ...those.slice(0, 1).map((part) => ableShown(part, reach, known)),
          ),
        }),
      ),
    ),
  );
}

/** What tells one part's answer from another's, so that parts that stand alike are told once. */
export function ableKey(part: AiPart, { checks }: Reach, known: Known): string {
  if (known.catalog === null) return "";
  const { can, kept, unsure } = ableFor(part, known.catalog, checks, known);
  return JSON.stringify([
    can.map(({ ai, plans, limited }) => [ai.ai, plans.map(({ plan }) => plan), limited]),
    kept.map(({ ai, why }) => [ai.ai, why]),
    unsure.map(({ ai }) => ai),
  ]);
}
