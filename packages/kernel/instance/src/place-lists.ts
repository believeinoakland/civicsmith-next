// What the places chosen give a member to choose from: their deadline rules, their kinds of proceeding, and the statuses an
// office may report.
import type {
  Combination,
  DayCount,
  DutyHolder,
  ForumKind,
  PeriodDirection,
  PeriodStart,
  PeriodUnit,
  Profile,
  ProfileId,
} from "@civicsmith/found-jurisdictions";
import type * as C from "../contract.ts";
import { basesOf } from "./places.ts";

type Combined = Extract<Combination, { readonly ok: true }>;
type Based = { readonly bases: readonly C.PlaceBasis[] };

/** An entry of a view's `deadlines`, which `found/jurisdictions` has validated and tagged with what it rests on. Its
 *  units, amount and start are missing only where they are withheld. */
type Deadline = Based & {
  readonly rule: string;
  readonly applies_to: string;
  readonly label?: string;
  readonly owed_by?: DutyHolder;
  readonly units?: PeriodUnit;
  readonly amount?: number;
  /** A period in days as a profile may write it short, with neither units nor amount. */
  readonly days?: number;
  readonly count?: DayCount;
  readonly direction?: PeriodDirection;
  readonly starts?: PeriodStart;
  readonly starter?: { readonly role: string; readonly body: string };
  readonly applies_on?: NonNullable<C.DeadlineRule["onlyOn"]>;
  readonly amended?: {
    readonly from: string;
    readonly amount?: number;
    readonly count?: DayCount;
    readonly citation: string;
    readonly basis: string;
  };
  readonly citation: string;
};
/** A place's own entry of a rule, with its own basis. */
type OwnDeadline = {
  readonly profile: ProfileId;
  readonly entry: Omit<Deadline, "bases"> & { readonly basis: string };
};
type ActionKind = { readonly kind: string; readonly label: string };
type Proceeding = Based & { readonly kind: string; readonly label: string; readonly forum_kind: ForumKind };
type Status = Based & {
  readonly status: string;
  readonly label: string;
  readonly citation: string;
  readonly applies_to?: string;
};

/** The fact of a rule that a field of its entry belongs to; a field that is not here is no part of the answer. */
const FACT_OF: ReadonlyMap<string, C.RuleDifference["fact"]> = new Map<string, C.RuleDifference["fact"]>([
  ["label", "label"],
  ["units", "time"],
  ["amount", "time"],
  ["count", "time"],
  ["direction", "direction"],
  ["starts", "counted_from"],
  ["starter", "counted_from"],
  ["applies_on", "weekdays"],
  ["amended", "change"],
  ["owed_by", "binds"],
]);

function timeOf({ units, amount, days, count }: Omit<Deadline, "bases">): C.RuleTime | null {
  if (units !== undefined && amount !== undefined) return { amount, units, count: count ?? null };
  return units === undefined && amount === undefined && days !== undefined
    ? { amount: days, units: "days", count: count ?? null }
    : null;
}

const startOf = ({ starts, starter }: Omit<Deadline, "bases">): C.RuleStart | null =>
  starts === undefined
    ? null
    : { start: starts, office: starter === undefined ? null : { role: starter.role, body: starter.body } };

/** The later text of the first of the entries that has one, on the bases of each: they are entries that agree on it. */
function changeOf(own: readonly OwnDeadline[]): C.RuleChange | null {
  const amended = own.find(({ entry }) => entry.amended !== undefined)?.entry.amended;
  if (amended === undefined) return null;
  const { from, amount, count, citation } = amended;
  const bases = own.flatMap(({ profile, entry }) =>
    entry.amended === undefined ? [] : [{ profile, basis: entry.amended.basis }],
  );
  return { from, amount: amount ?? null, count: count ?? null, citation, bases };
}

/** What each place that states a fact says of it. */
const said = <T>(own: readonly OwnDeadline[], read: (one: OwnDeadline) => T | null): readonly C.PlaceSays<T>[] =>
  own.flatMap((one) => {
    const says = read(one);
    return says === null ? [] : [{ profile: one.profile, basis: one.entry.basis, says }];
  });

function differenceOf(fact: C.RuleDifference["fact"], own: readonly OwnDeadline[]): C.RuleDifference {
  switch (fact) {
    case "label":
      return { fact, places: said(own, ({ entry }) => entry.label ?? null) };
    case "time":
      return { fact, places: said(own, ({ entry }) => timeOf(entry)) };
    case "direction":
      return { fact, places: said(own, ({ entry }) => entry.direction ?? null) };
    case "counted_from":
      return { fact, places: said(own, ({ entry }) => startOf(entry)) };
    case "weekdays":
      return { fact, places: said(own, ({ entry }) => entry.applies_on ?? null) };
    case "change":
      return { fact, places: said(own, (one) => changeOf([one])) };
    case "binds":
      return { fact, places: said(own, ({ entry }) => entry.owed_by ?? null) };
    case "else":
      return { fact, places: said(own, ({ entry }) => entry.citation) };
  }
}

/** What is no part of what a rule says: how it is known, on what basis, and by when that is to be confirmed. */
const NOT_THE_RULE: ReadonlySet<string> = new Set(["status", "basis", "confirm_by"]);

/** A value of a profile as the rule alone, in whatever order the profile writes its fields. */
export const ruleAlone = (value: unknown): string =>
  JSON.stringify(value, (_, part: unknown) =>
    typeof part === "object" && part !== null && !Array.isArray(part)
      ? Object.fromEntries(
          Object.entries(part)
            .filter(([field]) => !NOT_THE_RULE.has(field))
            .sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : part,
  );

export const alike = (values: readonly string[]): boolean => new Set(values).size < 2;

/** What the list would show of each place's later text. */
const shownChanges = (own: readonly OwnDeadline[]): readonly string[] =>
  said(own, (one) => changeOf([one])).map(({ says: { bases: _, ...shown } }) => JSON.stringify(shown));

/** The facts withheld of a rule, each once, with what each place says. */
function withheldOf(
  { conflicts }: Combined,
  { rule, applies_to }: Deadline,
  own: readonly OwnDeadline[],
): readonly C.RuleDifference[] {
  const at = `deadlines[${rule}/${applies_to}].`;
  const facts = conflicts
    .filter((one) => one.at.startsWith(at) && one.at !== `${at}status`)
    .filter(({ values }) => !alike(values.map(({ value }) => ruleAlone(value))))
    .map((one) => {
      const fact = FACT_OF.get(one.at.slice(at.length)) ?? "else";
      // Later texts may differ in what the list doesn't carry alone, such as how far the time can be extended.
      const told = fact === "change" && alike(shownChanges(own));
      return told ? "else" : fact;
    });
  return [...new Set(facts)].map((fact) => differenceOf(fact, own));
}

/** The deadline rules of the places combined, one to a key; `profiles` are those places as each stands alone. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export function rulesOf(given: Combined, profiles: readonly Profile[]): readonly C.DeadlineRule[] {
  const deadlines = (given.view.deadlines ?? []) as unknown as readonly Deadline[];
  const actions = (given.view.action_kinds ?? []) as unknown as readonly ActionKind[];
  // A rule applies to a kind of its own profile or to a claim, and to nothing else.
  const appliesTo = ({ applies_to }: Deadline): C.RuleAppliesTo => {
    const action = actions.find(({ kind }) => kind === applies_to);
    return action === undefined ? { what: "claim" } : { what: "action_kind", kind: action.kind, label: action.label };
  };
  // The acts look a rule up by its key alone and take the first, so a later one of that key can't be asked for.
  const firsts = deadlines.filter(({ rule }, index) => deadlines.findIndex((one) => one.rule === rule) === index);
  return firsts.map((one) => {
    const own = profiles.flatMap((profile) =>
      ((profile.deadlines ?? []) as unknown as readonly OwnDeadline["entry"][])
        .filter(({ rule, applies_to }) => rule === one.rule && applies_to === one.applies_to)
        .map((entry) => ({ profile: profile.id, entry })),
    );
    const withheld = withheldOf(given, one, own);
    const agreed = <T>(fact: C.RuleDifference["fact"], value: T | null | undefined): T | null =>
      withheld.some((differs) => differs.fact === fact) ? null : (value ?? null);
    return {
      rule: one.rule,
      label: agreed("label", one.label),
      appliesTo: appliesTo(one),
      binds: agreed("binds", one.owed_by),
      time: agreed("time", timeOf(one)),
      direction: agreed("direction", one.direction),
      countedFrom: agreed("counted_from", startOf(one)),
      onlyOn: agreed("weekdays", one.applies_on),
      changes: agreed("change", changeOf(own)),
      citation: one.citation,
      bases: basesOf(one.bases),
      withheld,
      passedOver: deadlines
        .filter((other) => other.rule === one.rule && other !== one)
        .map((other) => ({ appliesTo: appliesTo(other), citation: other.citation, bases: basesOf(other.bases) })),
    };
  });
}

/** The kinds of proceeding of the places combined, one to a key. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export function kindsOf({ view }: Combined): readonly C.ProceedingKind[] {
  const listed = (view.proceeding_kinds ?? []) as unknown as readonly Proceeding[];
  const firsts = listed.filter(({ kind }, index) => listed.findIndex((one) => one.kind === kind) === index);
  return firsts.map(({ kind, label, forum_kind, bases }) => {
    // The view joins the profiles' lists and keeps an entry they give alike once, so a key that stands twice has two
    // meanings.
    const meanings = listed.filter((one) => one.kind === kind);
    return meanings.length === 1
      ? { kind, differs: false, label, forum: forum_kind, bases: basesOf(bases) }
      : {
          kind,
          differs: true,
          meanings: meanings.map((one) => ({ label: one.label, forum: one.forum_kind, bases: basesOf(one.bases) })),
        };
  });
}

/** The values under each key, both in the order given. */
function grouped<T>(values: readonly T[], keyOf: (value: T) => string): readonly (readonly [string, readonly T[]])[] {
  const keys = [...new Set(values.map(keyOf))];
  return keys.map((key) => [key, values.filter((value) => keyOf(value) === key)]);
}

/** The response statuses of the places combined, one to a key. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export function statusesOf({ view }: Combined): readonly C.ResponseStatus[] {
  const vocabulary = view.vocabulary as { readonly response_statuses?: readonly Status[] } | undefined;
  const actions = (view.action_kinds ?? []) as unknown as readonly ActionKind[];
  const givenBy = ({ citation, applies_to, bases }: Status): C.StatusGiven => {
    const action = actions.find(({ kind }) => kind === applies_to);
    return {
      citation,
      appliesTo: action === undefined ? null : { kind: action.kind, label: action.label },
      bases: basesOf(bases),
    };
  };
  return grouped(vocabulary?.response_statuses ?? [], ({ status }) => status).map(([status, given]) => {
    const meanings = grouped(given, ({ label }) => label).map(([label, alike]) => ({
      label,
      givenBy: alike.map(givenBy),
    }));
    const [one] = meanings;
    return one !== undefined && meanings.length === 1
      ? { status, differs: false, ...one }
      : { status, differs: true, meanings };
  });
}
