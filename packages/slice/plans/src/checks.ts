// What a plan points out of itself, worked out at each read by what the door sees: nothing here refuses, and nothing is
// kept. What was declined or done, a scenario set aside and a plan closed are pointed at no more.

import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import type { PhaseStood } from "./answers.ts";
import { liveOf } from "./matters.ts";
import { dateNow, daysOfDue, isByUnfound } from "./option-dates.ts";
import { seesTo, serving } from "./option-shown.ts";
import { phasesOf } from "./phases.ts";
import type { DateHeld, OptionHeld } from "./rows.ts";
import type { Door } from "./sight.ts";

/** Whether a thing is so: `null` for one that isn't. */
type Stands = C.PlanCheck["stands"] | null;
/** Of several, whether any is so, and whether any may be. */
const any = (each: readonly Stands[]): Stands =>
  each.includes("holds") ? "holds" : each.includes("undetermined") ? "undetermined" : null;

// ---- the days of an option ----

/** The dates that are the law's or another's to keep, and never the team's own intention, a matter of sequence or a day
 *  that the other side named. */
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
const isRegulated = ({ basis: { basis } }: DateHeld): boolean => basis === "rule" || basis === "commitment";
/** Whether a date falls before a day. One for which nothing is owed any more falls nowhere; and of one
 *  that goes by an event's day that no paper gives (`isByUnfound`) it can't be told. */
function isBefore(door: Door, option: OptionHeld, date: DateHeld, day: string | null): Stands {
  const { due, over } = dateNow(door, option, date);
  if (over !== null || (due !== null && "nothingOwed" in due)) return null;
  if (isByUnfound(door, date)) return "undetermined";
  const days = daysOfDue((at) => door.rows.state.today(at), due);
  if (days === null || day === null) return "undetermined";
  if (days.last !== null && days.last < day) return "holds";
  return days.first !== null && days.first >= day ? null : "undetermined";
}
/** Whether a date falls before a phase that holds its option can start. One that has started is held up no more. */
function isBeforePhase(door: Door, option: OptionHeld, date: DateHeld, { started, opens }: PhaseStood): Stands {
  if (started === true) return null;
  return started === false ? isBefore(door, option, date, opens) : "undetermined";
}

// ---- its matters and what it lobbies for ----

/** Whether all that it serves is so. One matter that is not decides it, whatever else is withheld. */
function ofAll({ seen }: ReturnType<typeof serving>, withheld: boolean, is: (matter: Matter) => boolean): Stands {
  if (!seen.every(is)) return null;
  return withheld ? "undetermined" : "holds";
}
type Matter = ReturnType<typeof serving>["seen"][number];

/** Whether the requirement it would restore was superseded by one that the call may see. */
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
function isSuperseded({ rows, eyes }: Door, { states: { lobbies } }: OptionHeld): Stands {
  if (lobbies === null) return null;
  const id = lobbies.restores as NonNullable<NonNullable<C.OptionShown["lobbies"]>["restores"]>;
  const norm = eyes.sees({ kind: "norm", id }, rows) ? normOf(eyes.state.given.norms, eyes.ctx, id) : null;
  if (norm === null || !norm.ok) return "undetermined";
  return norm.value.supersededBy === null ? null : "holds";
}

type OfOption = Extract<C.PlanCheck, { readonly option: C.OptionId }>["check"];
function ofOption(
  door: Door,
  option: OptionHeld,
  holding: readonly PhaseStood[],
  withheld: boolean,
): readonly (readonly [OfOption, Stands])[] {
  const { states } = option;
  const dates = states.dates.filter(isRegulated);
  const served = serving(door, states.serves);
  return [
    ["date_passed", any(dates.map((date) => isBefore(door, option, date, door.rows.state.today())))],
    [
      "date_before_phase",
      any(dates.flatMap((date) => holding.map((phase) => isBeforePhase(door, option, date, phase)))),
    ],
    ["matters_not_live", ofAll(served, withheld, (matter) => !liveOf(door, matter))],
    [
      "outward_on_suspected",
      // canon:ewyefm — The gate is at the outward act, and a plan's premises not yet established are shown as hunch debt
      states.to === null || served.seen.length + served.unseen.length === 0
        ? null
        : ofAll(served, withheld, ({ about }) => "question" in about),
    ],
    ["restores_superseded", isSuperseded(door, option)],
  ];
}

// ---- a scenario ----

/** Whether a phase's checkpoint can be judged one way with no phase to follow. */
const leadsNowhere = ({ phase }: PhaseStood, all: readonly PhaseStood[]): boolean =>
  phase.checkpoint !== null &&
  [true, false].some(
    (met) =>
      !all.some(
        ({ phase: { starts } }) =>
          (starts.on === "after" && starts.phase === phase.key) ||
          (starts.on === "judged" && starts.phase === phase.key && starts.met === met),
      ),
  );
/** Whether a scenario addresses somebody and has no phase that answers a hostile response. */
// canon:dj0mga — Every plan is checked for a branch that answers a hostile response
function isUnready(door: Door, phases: readonly PhaseStood[]): Stands {
  if (phases.some(({ phase }) => phase.answersHostile)) return null;
  const { rows } = door;
  const outward = phases
    .flatMap(({ phase }) => phase.options.map((id) => rows.option(id)))
    .flatMap((option) =>
      option === null || rows.dispositionOf(option) === "declined" || option.states.to === null
        ? []
        : [option.states.to],
    );
  return any(outward.map((to) => (seesTo(door, to) ? "holds" : "undetermined")));
}

const pointed = <T extends object>(stands: Stands, what: T) => (stands === null ? [] : [{ stands, ...what }]);
/** All that the plan points out. `withheld` says whether anything of the plan is, in which case what turns on an
 *  option's matters can't be told but by one that is seen. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
// canon:8ghvb1 — Undetermined is a first-class answer
export async function checksOf(door: Door, withheld: boolean): Promise<readonly C.PlanCheck[]> {
  const { rows } = door;
  if (rows.is === "closed") return [];
  const scenarios = await Promise.all(
    rows.scenarios
      .filter(({ aside }) => aside === null)
      .map(async (held) => ({ scenario: held.scenario, phases: await phasesOf(door, held) })),
  );
  const phases = scenarios.flatMap((one) => one.phases);
  const options = rows.options.filter((option) => !["declined", "done"].includes(rows.dispositionOf(option)));
  return [
    ...options.flatMap((held) => {
      const { option } = held;
      const holding = phases.filter(({ phase }) => phase.options.includes(option));
      return ofOption(door, held, holding, withheld).flatMap(([check, stands]) => pointed(stands, { check, option }));
    }),
    ...scenarios.flatMap(({ scenario, phases: all }) => [
      ...all
        .filter((stood) => leadsNowhere(stood, all))
        .map(({ phase }) => ({
          ...({ stands: "holds", check: "judgment_leads_nowhere" } as const),
          ...{ scenario, phase: phase.key as C.PhaseKey },
        })),
      ...pointed(isUnready(door, all), { check: "no_answer_to_hostility", scenario } as const),
    ]),
  ];
}
