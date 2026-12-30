// What the parts of the plan screen share: who may act on a plan, words as an act takes them, the pages of a list, a day
// that a member gives, and who does something.

import {
  act,
  called,
  type FieldOptions,
  field,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  press,
  type Reading,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { courtBefore, isIn, member, small, space, valueIn } from "./parts.ts";
import type { Plan, PlanView, Suggested } from "./plan-seen.ts";

export const missing = (key: Phrase): Missing => ({ missing: key });

/** Whether the reader may act on a plan of a project, or of none: no op of a plan says on what it acts, so the shell can't
 *  judge it, and an act the program would refuse isn't drawn. */
// canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
export const mayPlan = ({ me, readings }: Pick<PlanView, "me" | "readings">, project: string | null): boolean =>
  me?.active === true && me.capabilities.includes("contribute") && (project === null || isIn(readings.own, project));
/** The same of one plan, which nobody changes once it is closed. */
export const mayAct = (view: PlanView, { project, state }: Plan): boolean =>
  state !== "closed" && mayPlan(view, project === null ? null : String(project));
export const isMe = (me: PlanView["me"], by: unknown): boolean => me !== null && String(by) === String(me.member);

// ---- words ----

export type Worded = Taken<"openPlan">["title"];
/** Words as an act takes them: those that stood keep whose draft they began as, and say that they were changed. */
export function worded(typed: string, was: Pick<Plan["title"], "words" | "drafted"> | null): Worded {
  const words = typed.trim();
  const drafted = was?.drafted ?? null;
  return {
    words,
    drafted: drafted === null ? null : { ...drafted, edited: drafted.edited || was?.words !== words },
  };
}
/** Why a member does something, as an act takes it, or `null` where they said nothing. */
export const reasonOf = (typed: string): { readonly words: string; readonly drafted: null } | null =>
  typed.trim() === "" ? null : { words: typed.trim(), drafted: null };

/** A sentence that begins with a word of the screen's, and says who. */
export const withWhom = (words: Phrase, who: unknown): View => together(said(words), space, member(String(who)));

// ---- what the machine made ----

/** The fixed disclosure of the machine's: its run, and the version of the instructions it ran under. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
export const disclosed = ({ run, instructions }: Pick<Suggested, "run" | "instructions">): View =>
  small(
    run === null
      ? said("screen.plan.suggested-run-unread")
      : instructions === null
        ? said({ key: "screen.plan.suggested-version-unread", values: { run: String(run) } })
        : said({ key: "screen.plan.suggested", values: { run: String(run), version: instructions.join(", ") } }),
  );

// ---- changing something of a plan ----

type Change = Taken<"changePlan">["change"];
/** One change of a plan as an act: what it takes from the member. A change that needs a reason has the shell ask for it;
 *  for any other the form may hold a field for one, by the name `why`. */
export function changing(
  view: PlanView,
  { plan, seen }: Pick<Plan, "plan" | "seen">,
  given: {
    readonly key: string;
    readonly label: Phrase;
    readonly change: (given: Given) => Change | Missing;
    readonly needsReason?: true;
    readonly why?: string;
    readonly tone?: "primary" | "quiet";
    readonly then?: () => void;
  },
): View {
  const { key, label, needsReason, why, tone, then } = given;
  const before = courtBefore(view.readings.court, OPS.changePlan.name);
  return together(
    before.note,
    act(OPS.changePlan, {
      key,
      label,
      ...(needsReason === true ? { reason: "asked" as const } : { reason: "own" as const }),
      ...(tone !== undefined && { tone }),
      args: (all) => {
        const change = given.change(all);
        if ("missing" in change) return change;
        const reason = needsReason === true ? all.reason : why === undefined ? "" : all.typed(why);
        return { plan: String(plan), seen: String(seen), change, reason: reasonOf(reason) };
      },
      ...before.after,
      ...(then !== undefined && { then }),
    }),
  );
}
/** A field for why, where nothing asks for it. */
export const whyField = (name: string): View =>
  field({ name, label: "screen.question.why-optional", takes: "lines", most: 2_000, ownWords: true });

/** That a form can't be sent, since a colleague changed what it began from. What was typed stands until it is closed. */
// canon:343836 — A write over a stale base is never silently applied
export const staleSaid = (isStale: boolean): View | null =>
  isStale ? layout("note", said("screen.plan.form-stale")) : null;

const stands = (was: Plan["title"] | null): string => (was === null ? "" : JSON.stringify([was.act, was.words]));
/** Putting words in the place of those that stand, such as the title. The form is opened by a press and begins with what
 *  stands then, for a field keeps what it was first drawn with: were it always there, a colleague's newer words would be
 *  put back to the older ones by whoever pressed its button. */
// canon:343836 — A write over a stale base is never silently applied
export function rewording(
  view: PlanView,
  plan: Pick<Plan, "plan" | "seen">,
  given: {
    readonly of: string;
    readonly was: Plan["title"] | null;
    readonly opens: Phrase;
    readonly takes: Omit<FieldOptions, "name" | "starts" | "ownWords">;
    readonly why?: string;
    readonly does: Phrase;
    readonly change: (words: string) => Change | Missing;
  },
): View {
  const { of, was, opens, takes, why, does, change } = given;
  const { memory, remember } = view;
  // Several may be open at once, each with what was typed in it.
  const open = memory.rewording[of] ?? null;
  const shut = (): void => remember({ rewording: { ...memory.rewording, [of]: null } });
  if (open === null)
    return layout(
      "acts",
      press({
        ...{ key: `reword-${of}`, label: opens, means: "screen.plan.reword-means", tone: "quiet" },
        does: () =>
          remember({
            count: memory.count + 1,
            rewording: { ...memory.rewording, [of]: { began: stands(was), nth: memory.count } },
          }),
      }),
    );
  const name = `${of}-${open.nth}`;
  const isStale = stands(was) !== open.began;
  return form(
    staleSaid(isStale),
    field({ ...takes, name, ownWords: true, ...(was !== null && was.words !== null && { starts: was.words }) }),
    why === undefined ? null : whyField(why),
    changing(view, plan, {
      ...{ key: of, label: does },
      ...(why !== undefined && { why }),
      change: ({ typed }) => (isStale ? missing("screen.plan.form-stale") : change(typed(name))),
      then: shut,
    }),
    press({
      ...{ key: `reword-none-${of}`, label: "screen.plan.form-close", means: "screen.plan.form-close-means" },
      tone: "quiet",
      does: shut,
    }),
  );
}

// ---- pages of a list ----

/** The positions a member has turned to in a list, the last being the page before them; none for its first page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The ways to the next page of a list and back, where there is one. */
export function turning(name: string, turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: "back" | "next", to: Turned): View =>
    press({ key: name, label, means: "screen.intake.page-means", icon, tone: "quiet", does: () => turn(to) });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.intake.page-back", "back", turned.slice(0, -1)),
    next === null ? null : way("screen.intake.page-next", "next", [...turned, next]),
  );
}

// ---- a day ----

/** A day that a member gave, with the time zone of the team's place, without which a day is no moment; or why that can't
 *  be told yet. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function whenDay(
  zone: Reading<Answer<"teamZone">>,
  value: string,
): { readonly at: { value: string; precision: "day"; zone: string } } | Missing {
  const held = valueIn(zone)?.zone ?? null;
  if (held !== null) return { at: { value, precision: "day", zone: held } };
  return missing(zone.is === "waiting" ? "screen.subject.zone-waiting" : "screen.subject.zone-needed");
}
/** Today, at the team's place; by UTC while the team has stated no zone. */
export const todayAt = ({ now, readings }: Pick<PlanView, "now" | "readings">): string =>
  new Date(now()).toLocaleDateString("en-CA", { timeZone: valueIn(readings.zone)?.zone ?? "UTC" });

/** What is said of choices or of a list that something was kept back of. */
export const someWithheld = (withheld: boolean): View | null =>
  withheld ? small(said("screen.projects.some-withheld")) : null;
/** Small buttons of which one stands, such as those by which a list is sorted. */
export const oneOf = <T extends string>(given: {
  readonly name: string;
  readonly label: Phrase;
  readonly means: Phrase;
  readonly all: readonly (readonly [value: T, words: Phrase])[];
  readonly stands: T;
  readonly choose: (value: T) => void;
}): View =>
  layout(
    "acts",
    small(said(given.label)),
    ...given.all.map(([value, label]) =>
      press({
        key: `${given.name}-${value}`,
        label,
        means: given.means,
        tone: "quiet",
        on: value === given.stands,
        does: () => given.choose(value),
      }),
    ),
  );
export const colon = called(": ");
