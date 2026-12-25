// What the places chosen give a member to choose from: their deadline rules, and their kinds of proceeding.
import type {
  Combination,
  DayCount,
  DutyHolder,
  ForumKind,
  PeriodDirection,
  PeriodStart,
  PeriodUnit,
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
type ActionKind = { readonly kind: string; readonly label: string };
type Proceeding = Based & { readonly kind: string; readonly label: string; readonly forum_kind: ForumKind };

/** The fact of a rule that a field of its entry belongs to; a field that is not here is no part of the answer. */
const FACT_OF: ReadonlyMap<string, C.RuleFact> = new Map<string, C.RuleFact>([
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

/** The facts withheld of a rule, each once. */
function withheldOf({ conflicts }: Combined, { rule, applies_to }: Deadline): readonly C.RuleFact[] {
  const at = `deadlines[${rule}/${applies_to}].`;
  return [
    ...new Set(
      conflicts
        .filter((one) => one.at.startsWith(at))
        .map((one): C.RuleFact => FACT_OF.get(one.at.slice(at.length)) ?? "else"),
    ),
  ];
}

/** The deadline rules of the places combined, one to a key. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export function rulesOf(given: Combined): readonly C.DeadlineRule[] {
  const deadlines = (given.view.deadlines ?? []) as unknown as readonly Deadline[];
  const actions = (given.view.action_kinds ?? []) as unknown as readonly ActionKind[];
  // The acts look a rule up by its key alone and take the first, so a later one of that key can't be asked for.
  const firsts = deadlines.filter(({ rule }, index) => deadlines.findIndex((one) => one.rule === rule) === index);
  return firsts.map((one) => {
    const withheld = withheldOf(given, one);
    const { units, amount, starts, amended } = one;
    const action = actions.find(({ kind }) => kind === one.applies_to);
    return {
      rule: one.rule,
      label: one.label ?? null,
      // A rule applies to a kind of its own profile or to a claim, and to nothing else.
      appliesTo:
        action === undefined ? { what: "claim" } : { what: "action_kind", kind: action.kind, label: action.label },
      binds: one.owed_by ?? null,
      time:
        withheld.includes("time") || units === undefined || amount === undefined
          ? null
          : { amount, units, count: one.count ?? null },
      direction: one.direction ?? null,
      countedFrom:
        withheld.includes("counted_from") || starts === undefined
          ? null
          : {
              start: starts,
              office: one.starter === undefined ? null : { role: one.starter.role, body: one.starter.body },
            },
      onlyOn: one.applies_on ?? null,
      changes:
        amended === undefined
          ? null
          : {
              from: amended.from,
              amount: amended.amount ?? null,
              count: amended.count ?? null,
              citation: amended.citation,
              basis: amended.basis,
            },
      citation: one.citation,
      bases: basesOf(one.bases),
      withheld,
    };
  });
}

/** The kinds of proceeding of the places combined, one to a key. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
export function kindsOf({ view }: Combined): readonly C.ProceedingKind[] {
  const listed = (view.proceeding_kinds ?? []) as unknown as readonly Proceeding[];
  const firsts = listed.filter(({ kind }, index) => listed.findIndex((one) => one.kind === kind) === index);
  return firsts.map(({ kind, label, forum_kind }) => {
    // The view joins the profiles' lists and keeps an entry they give alike once, so a key that stands twice has two
    // meanings.
    const meanings = listed.filter((one) => one.kind === kind);
    const bases = basesOf(meanings.flatMap((one) => one.bases));
    return meanings.length === 1
      ? { kind, differs: false, label, forum: forum_kind, bases }
      : { kind, differs: true, bases };
  });
}
