// Starting a chosen option: what would refuse it, what its action would state, and the start itself, in one commit with
// the action it makes. No escalation is touched, and the action is never told that the option was the assistant's.

import type { PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type ActionAsked,
  type ActionId,
  type AddresseeAsked,
  createFor,
  judgeStated,
  type Reason,
  type StatedRefused,
  type StatementRefused,
  type StatesAsked,
} from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { actOn, type DoorRefused } from "./acting.ts";
import type { ArgsOf } from "./declare.ts";
import { doneFor } from "./done.ts";
import { infractionOf, liveOf } from "./matters.ts";
import { optionShown, serving } from "./option-shown.ts";
import { optionOf, optionsAfter } from "./options.ts";
import type { MatterHeld, OptionHeld } from "./rows.ts";
import { type Door, doorOf } from "./sight.ts";
import { runIn, STARTED_FROM, type State } from "./state.ts";
import { OPTION } from "./tables.ts";
import { accept, dispositionTold, naming, PLAN_MAX, refuse, telling, textOf } from "./values.ts";

/** Whether anybody has begun to document a matter: an account of it is drafted, or an option that takes that offer up
 *  for it is started or done. */
const documenting = (door: Door, matter: MatterHeld): boolean =>
  doneFor(door, matter).done.some(({ did }) => did === "drafted") ||
  door.rows.options.some(
    (option) =>
      option.states.takesUp === "document" &&
      option.states.serves.includes(matter.matter) &&
      (option.started !== null || door.rows.dispositionOf(option) === "done"),
  );

/** Everything the plan would refuse a start of an option for, in the order it is refused, each with what it tells. A
 *  start is asked why it goes first and never held back: any words answer. */
// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
export function judgeStart(door: Door, option: OptionHeld, reasoned: boolean) {
  const { rows } = door;
  const { states } = option;
  const its = naming(option.option);
  const disposition = rows.dispositionOf(option);
  const undocumented =
    reasoned || states.takesUp === "document"
      ? []
      : serving(door, states.serves).seen.filter(
          (matter) => liveOf(door, matter) && infractionOf(door, matter) && !documenting(door, matter),
        );
  return [
    ...(option.started === null ? [] : [refuse("option_started", its)]),
    ...(disposition === STARTED_FROM
      ? []
      : [refuse("option_not_chosen", { ...its, ...telling({ state: dispositionTold(disposition) }) })]),
    ...(states.to === null ? [refuse("option_not_outward", its)] : []),
    ...(undocumented.length === 0
      ? []
      : [refuse("documenting_not_begun", naming(...undocumented.map(({ matter }) => matter)))]),
  ];
}

const said = (words: C.Written) => ({ words: words.words ?? "", drafted: words.drafted });
const NOBODY_SAID: Reason = { words: "", drafted: null };
/** Whom the action would be addressed to, by the option. What the call isn't given, and what nobody said, is blank, for
 *  the member to complete. */
function addressed(to: C.OptionTo | null): AddresseeAsked {
  if (to === null) return { is: "undetermined", why: NOBODY_SAID };
  switch (to.is) {
    case "office":
      return { is: to.is, office: to.office };
    case "press":
      return { is: to.is, role: to.role.words ?? "", outlet: to.outlet, name: to.name?.words ?? null };
    case "audience":
      return { is: to.is, described: said(to.described) };
    case "undetermined":
      return { is: to.is, why: { ...NOBODY_SAID, words: to.why.words ?? "" } };
    default:
      return { is: to.is, role: to.role.words ?? "", of: to.of };
  }
}
/** What the action would rest on: the determination or the question of each live matter, each once. */
function rests(door: Door, option: OptionHeld): ActionAsked["rests"] {
  const on = new Map<string, ActionAsked["rests"][number]>();
  for (const { about } of serving(door, option.states.serves).seen.filter((matter) => liveOf(door, matter)))
    if ("question" in about) on.set(about.question, { on: { question: about.question }, as: "rests_on" });
    else on.set(about.determination, { on: { determination: about.determination }, as: "rests_on" });
  return [...on.values()];
}

const NO_STATEMENT: ReadonlySet<string> = new Set<StatementRefused>(["no_statement", "statement_unknown"]);
/** Civicsmith's statements that the action would carry: of each live matter it serves that wasn't followed, where
 *  `slice/action` says that one may be carried now, whatever else it would refuse. None where it speaks to no office, or
 *  thanks one. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
function statements(door: Door, option: OptionHeld, to: AddresseeAsked): readonly StatesAsked[] {
  if (to.is !== "office" || option.states.takesUp === "recognition") return [];
  const { rows, eyes } = door;
  const blank = {
    ...{ ...CLAIMING, project: rows.project, kind: "", name: { words: "-", drafted: null }, asks: null, to, rests: [] },
    ...{ replyOwed: null, follows: null, forStep: null },
  };
  return serving(door, option.states.serves).seen.flatMap((matter) => {
    const { about } = matter;
    if ("question" in about || !liveOf(door, matter) || eyes.outcome(about)?.reads !== "not_followed") return [];
    const states = [{ determination: about.determination, norm: about.norm, portion: about.portion }];
    const judged = judgeStated(eyes.state.given.actions, eyes.ctx, { ...blank, states });
    return judged.ok && !judged.value.refusedFor.some(({ code }) => NO_STATEMENT.has(code)) ? states : [];
  });
}

type Before = {
  readonly states: Pick<ActionAsked, "to" | "rests" | "states">;
  readonly withheld: boolean;
  readonly refusedFor: readonly (C.StartRefused | PositionCode | C.PlanClosed)[];
};
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export async function beforeRun(
  state: State,
  ctx: CallContext,
  { plan, option: id }: ArgsOf<typeof C.beforeStartingOption>,
): Promise<Outcome<Before, C.PlanUnknown | C.OptionUnknown, OffendingItems>> {
  const door = doorOf(state, ctx, plan);
  if (door === null) return refuse("plan_unknown", naming(plan));
  const option = optionOf(door, id);
  if (!option.ok) return option;
  const { refused, rows } = door;
  const { to: shown, withheld } = await optionShown(door, option.value);
  const to = addressed(shown);
  return accept({
    states: { to, rests: rests(door, option.value), states: statements(door, option.value, to) },
    withheld,
    refusedFor: [
      ...(refused === null || refused === "not_a_session" || refused === "capability_missing" ? [] : [refused]),
      ...(rows.is === "closed" ? (["plan_closed"] as const) : []),
      ...judgeStart(door, option.value, false).map(({ code }) => code),
    ],
  });
}

/** What refuses the start here, or the action where its own package judges it. */
type StartCode =
  | C.StartRefused
  | StatedRefused
  | Exclude<DoorRefused, C.PlanUnknown | C.PlanClosed | C.PlanMoved>
  | "action_unknown"
  | "arguments_malformed"
  | "text_malformed";
/** What `slice/action` still asks of whether an action claims a breach: no start of an option does. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
const CLAIMING = { claimsBreach: false, override: null } as const;
/** Starts the option's action in the option's own commit: the action's package judges it in that transaction too, and
 *  what it refuses undoes all of it. */
// canon:99rc80 — How the parts of Action connect
// canon:e7erc9 — The plan never moves an escalation
export async function startRun(
  state: State,
  ctx: CallContext,
  { plan, seen, option: id, states, whyFirst }: ArgsOf<typeof C.startOption>,
): Promise<
  Outcome<
    { readonly action: ActionId; readonly dates: readonly C.OptionDate[] },
    StartCode | DoorRefused,
    OffendingItems
  >
> {
  const done = await actOn<ActionId, StartCode>(state, ctx, {
    ...{ plan, seen },
    // From now on a reminder kept of it is looked at each day.
    arms: true,
    write: (working) => {
      const { tx, rows, door } = working;
      const option = optionOf(working, id);
      if (!option.ok) return option;
      const [refused] = judgeStart(door, option.value, whyFirst !== null);
      if (refused !== undefined) return refused;
      const first = whyFirst === null ? null : textOf(whyFirst, PLAN_MAX.note, "whyFirst");
      if (first !== null && !first.ok) return first;
      const from = { plan: rows.plan, option: option.value.option };
      const action = createFor(state.given.actions, tx, ctx, { ...states, ...CLAIMING, project: rows.project }, from);
      if (!action.ok) return action;
      const act = working.begin();
      const why = first === null ? null : act.write("reason", first.value);
      act.done("option_started", { on: action.value, said: { option: option.value.option }, why });
      runIn(tx, sql`UPDATE ${OPTION} SET started = ${act.act} WHERE option = ${option.value.option}`);
      return action;
    },
  });
  if (!done.ok) return done;
  const [option] = await optionsAfter(state, ctx, plan, [id]);
  return accept({ action: done.value, dates: option?.dates ?? [] });
}
