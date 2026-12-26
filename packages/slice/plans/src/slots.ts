// What this package answers for the slots of others: a watch that a plan set running, a member's mark on a plan, and how
// a matter stands with whoever sees none of some projects.
import { compareInstants, type Id } from "@civicsmith/kernel-grammar";
import { documentOutside, outsideTogether } from "@civicsmith/kernel-passages";
import { wholeRestriction } from "@civicsmith/kernel-record";
import type { MarkableReader } from "@civicsmith/slice-watches";
import type * as C from "../contract.ts";
import { type MatterHeld, rowsOf, rowsOfMatter } from "./rows.ts";
import { type Door, doorOf, mattersSeen, seesAct, wholeDoor } from "./sight.ts";
import { type Did, State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { writtenAt } from "./words.ts";

/** The projects by one of which a matter is seen by whoever sees its plan, `null` where all of those do. What only
 *  several projects together would show is told as seen by none, so that nobody is taken to see it who may not. */
function seenBy({ rows, eyes }: Door, { about }: MatterHeld): readonly Id<string>[] | null {
  const limits: readonly (readonly Id<string>[] | null)[] | null =
    "question" in about
      ? limitsOf(eyes.question(about.question), ({ limitedTo }) => [limitedTo])
      : limitsOf(eyes.determination(about.determination), ({ project }) => [
          [project],
          wholeRestriction(eyes.state.given.record, about.norm as Id<string>),
        ]);
  if (limits === null) return [];
  const { project } = rows;
  const binding = limits
    .filter((limit) => limit !== null)
    .filter((limit) => project === null || !limit.includes(project));
  const [first, ...others] = binding;
  return first === undefined ? null : first.filter((one) => others.every((limit) => limit.includes(one)));
}
const limitsOf = <T, L>(held: T | null, limits: (held: T) => L): L | null => (held === null ? null : limits(held));

// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const planReader: typeof C.planReader = (plans) => {
  const state = State.of(plans);
  return {
    seen: (ctx, plan) => doorOf(state, ctx, plan) !== null,
    mattersSeen: (ctx, plan) => {
      const door = doorOf(state, ctx, plan);
      return door === null ? [] : mattersSeen(door.rows, door.eyes).map(({ matter }) => matter);
    },
    standing: (plan) => {
      const door = wholeDoor(state, plan);
      if (door === null) return null;
      const { rows } = door;
      return {
        project: rows.project,
        matters: rows.matters.map((matter) => ({ matter: matter.matter, seenBy: seenBy(door, matter) })),
        closed: rows.is === "closed" ? rows.act(rows.moved).at : null,
      };
    },
    // canon:j806g1 — A body's promise in a response, or a report's required responses, may be adopted by a member as duties
    met: (plan, asked) => {
      const rows = rowsOf(state, plan);
      if (rows === null) return null;
      const noted = rows.matters
        .filter(({ matter }) => asked === null || asked.includes(matter))
        .map(({ matter }) => rows.promisesMet.get(matter));
      // One not asked about yet may rest on a promise that is not met.
      if (noted.includes(undefined)) return null;
      const since = noted.flatMap((one) => (one?.adopted ? [one.since] : []));
      return since.includes(null)
        ? null
        : (since
            .filter((one) => one !== null)
            .toSorted(compareInstants)
            .at(-1) ?? null);
    },
  };
};

/** What each act is told as to whoever marked the plan; `null` for one that changes nothing they would read of it. */
const TOLD_AS: Readonly<Record<Did, ReturnType<MarkableReader["changes"]>[number]["what"] | null>> = {
  opened: null,
  title: "words_changed",
  matter_added: "parts_changed",
  matter_determined: "parts_changed",
  matter_suspected: "parts_changed",
  matter_removed: "parts_changed",
  infraction: "parts_changed",
  wants: "parts_changed",
  rhythm: "parts_changed",
  paused: "state_moved",
  resumed: "state_moved",
  option_written: "parts_changed",
  option_adopted: "parts_changed",
  option_decided: "parts_changed",
  option_started: "parts_changed",
  scenario_laid_out: "parts_changed",
  scenario_aside: "parts_changed",
  scenario_restored: "parts_changed",
  checkpoint_judged: "parts_changed",
  preparation: "parts_changed",
  taken_up: null,
  marked: "parts_changed",
  reviewed: "parts_changed",
  commented: "parts_changed",
  reported: "parts_changed",
  closed: "state_moved",
  expunged: "words_changed",
};
// canon:yjtmcf — Watch mark
export const planMarkable: typeof C.planMarkable = (plans) => {
  const state = State.of(plans);
  return {
    titled: (ctx, id) => {
      const door = doorOf(state, ctx, id);
      return door === null ? refuse("item_unknown") : accept(writtenAt(door.rows, door.eyes, door.rows.title).words);
    },
    changes: (ctx, id, since) => {
      const door = doorOf(state, ctx, id);
      if (door === null) return [];
      return door.rows.actsAfter(0, Number.MAX_SAFE_INTEGER).flatMap((act) => {
        const what = TOLD_AS[act.did];
        const told = what !== null && compareInstants(act.at, since) > 0 && seesAct(door.rows, door.eyes, act);
        return told ? [{ at: act.at, what }] : [];
      });
    },
  };
};

export const mattersOutside: typeof C.mattersOutside = (plans) => {
  const state = State.of(plans);
  return (asked) => {
    const stands = documentOutside(state.given.record, asked);
    return (id) => {
      const rows = rowsOfMatter(state, id);
      const matter = rows?.matter(id);
      if (rows === null || matter === null || matter === undefined) return null;
      const { about } = matter;
      const named = "question" in about ? [about.question] : [about.determination, about.norm];
      return outsideTogether([rows.plan, ...named].map((one) => stands(one as Id<string>)));
    };
  };
};
