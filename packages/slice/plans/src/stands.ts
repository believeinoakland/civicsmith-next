// Where a plan stands: gathered from the record as one door sees it (`gathered`), and told to a call by what it may see
// (`standsTold`). What is asked now goes through both at once; a plan that closes keeps what was gathered for whoever
// closed it, and each reader of that copy is told it by the second alone, so that a word reads the same in both.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type ClockHeld, courseOf } from "@civicsmith/slice-action-dates";
import { holdsOver, litigationHoldOf } from "@civicsmith/slice-litigation-holds";
import { linksSeen, planWatches, type WatchLink } from "@civicsmith/slice-watches";
import type * as C from "../contract.ts";
import type { DoneAbout, StandsBy } from "./answers.ts";
import { doneFor, hasCureUntold, isUntold, standsOf } from "./done.ts";
import { daysOfDue } from "./option-dates.ts";
import { isOver, phasesOf } from "./phases.ts";
import type { MatterHeld, Named, ScenarioHeld } from "./rows.ts";
import { type Door, type Eyes, Withheld } from "./sight.ts";
import type { State } from "./state.ts";
import { everyItem, isObject, PLANS_PAGE_MAX } from "./values.ts";

type Shown = C.WhereItStands;
type Checkpoint = {
  readonly day: string | null;
  readonly turnedOn: readonly Named[];
  readonly judged: boolean;
};
type Escalation = Shown["escalations"][number];
/** Where a plan stood, as a door saw it, with what each word turned on. It names what it tells of and holds no words: a
 *  date's reason and the passage it was taken from are left out, since those are their own package's to remove. */
// canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
export type StoodHeld = {
  readonly asOf: Instant;
  readonly matters: readonly {
    readonly matter: C.MatterId;
    readonly done: DoneAbout["done"];
    /** The actions under which something may have been done, by the options that serve the matter. */
    readonly actions: readonly string[];
    readonly untold: DoneAbout["untold"];
    readonly escalation: Escalation | null;
  }[];
  /** One marked `ended` is owed no more to who gathered it, who saw that its law had ended before its day: it is kept for
   *  whoever may not see that, and told to nobody else. */
  readonly waits: readonly (Pick<Shown["waits"][number], "clock" | "action" | "due"> & { readonly ended?: true })[];
  /** Every checkpoint of a scenario in use, those judged too, as it stood; and then as it stood without the cure its phase
   *  started by, and so on without each next one, for whoever may not see those. The last turned on no cure. One marked
   *  `ended` waits for what is owed no more to who gathered it, itself or by a phase before it: whoever may not see that
   *  end is told their own reading. */
  readonly checkpoints: readonly (Pick<Shown["checkpoints"][number], "scenario" | "phase"> & {
    readonly stood: readonly Checkpoint[];
    readonly ended?: true;
  })[];
  readonly holds: Shown["holds"];
  readonly declined: Shown["declined"];
  readonly aside: Shown["aside"];
  readonly watches: Shown["watches"];
  readonly withheld: boolean;
};

// ---- gathered ----

/** How an entry of a clock stands while it is awaited. */
const AWAITED: ReadonlySet<ClockHeld["stands"]> = new Set<ClockHeld["stands"]>([
  "pending",
  "possibly_overdue",
  "overdue",
  "undetermined",
]);
type Due = Shown["waits"][number]["due"];
/** A due date without the words and the passage in how it was counted. */
const wordless = (due: Due): Due =>
  due !== null && "trace" in due && isObject(due.trace)
    ? ({
        ...due,
        trace: {
          ...due.trace,
          ...("citation" in due.trace ? { citation: null } : {}),
          ...("why" in due.trace ? { why: null } : {}),
        },
      } as Due)
    : due;
/** The earliest first, and those of which no day is known after all others. */
const byDay =
  (state: State) =>
  (one: { readonly due: Due }, other: { readonly due: Due }): number => {
    const [first, second] = [one, other].map(({ due }) => {
      const days = daysOfDue((at) => state.today(at), due);
      return days?.first ?? days?.last ?? null;
    });
    if (first === second) return 0;
    return second === null || (first !== null && String(first) < String(second)) ? -1 : 1;
  };
/** Every entry of an action's clock that the call sees, `null` where it doesn't see the action. */
const clockOf = (eyes: Eyes, action: string): readonly ClockHeld[] | null =>
  eyes.once(`clock ${action}`, () => {
    if (eyes.action(action) === null) return null;
    const course = courseOf(eyes.state.given.dates, eyes.ctx, action);
    return course.ok ? course.value.dates : null;
  });

/** Every watch linked to a plan that the call sees, `null` where they can't be read. */
const watchesOf = ({ rows, eyes }: Door): Promise<readonly WatchLink[] | null> =>
  eyes.once("watches", () =>
    everyItem((after) =>
      call(eyes.state.given.ops, eyes.ctx, planWatches, { plan: rows.plan, after, limit: PLANS_PAGE_MAX }),
    ),
  );

/** The checkpoints of a scenario, each as it stands and as it would without the cures that phases started by; and whether
 *  something withheld is why one can't be told. */
async function checkpointsOf(
  door: Door,
  held: ScenarioHeld,
): Promise<{ readonly checkpoints: StoodHeld["checkpoints"]; readonly untold: boolean }> {
  const all = await phasesOf(door, held);
  const stood = new Map(all.map(({ phase }) => [phase.key, [] as Checkpoint[]]));
  let eyes = door.eyes;
  for (let phases = all; ; phases = await phasesOf({ ...door, eyes }, held)) {
    const cures = new Set<string>();
    for (const { phase, due, turnedOn, judged } of phases) {
      const its = turnedOn.flatMap(({ kind, id }) => (kind === "cure" ? [id] : []));
      for (const cure of its) cures.add(cure);
      const before = stood.get(phase.key);
      // Told without any cure already, it reads the same without another's.
      if (before?.at(-1)?.turnedOn.every(({ kind }) => kind !== "cure") !== true)
        before?.push({ day: due, turnedOn, judged: judged !== null });
    }
    if (cures.size === 0) break;
    eyes = eyes.without([...cures]);
  }
  return {
    checkpoints: all.flatMap((one) => {
      const { key, checkpoint } = one.phase;
      if (checkpoint === null) return [];
      const ended = isOver(all, one) ? { ended: true as const } : {};
      return [{ scenario: held.scenario, phase: key as C.PhaseKey, stood: stood.get(key) ?? [], ...ended }];
    }),
    untold: all.some(({ untold }) => untold),
  };
}

/** Where a plan stands as a door sees it, put together from the record. It waits, and applies the door's sight alone. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export async function gathered(door: Door): Promise<StoodHeld> {
  const { rows, eyes } = door;
  const { state, ctx } = eyes;
  const asOf = state.instant();
  const withheld = new Withheld();
  const matters = withheld.among(rows.matters, (matter) => eyes.seesMatter(matter));
  const started = rows.options.flatMap((option) => rows.actionOf(option) ?? []);
  const actions = withheld.among(
    started,
    (action) => eyes.action(action) !== null,
  ) as readonly C.OptionShown["action"][];
  const seen = actions.filter((action) => action !== null);
  const stood = matters.map((matter) => ({ matter, about: doneFor(door, matter) }));
  const [checkpoints, watches] = await Promise.all([
    Promise.all(rows.scenarios.filter(({ aside }) => aside === null).map((held) => checkpointsOf(door, held))),
    watchesOf(door),
  ]);
  if (checkpoints.some(({ untold }) => untold)) withheld.note();
  const holds = holdsOver(state.given.holds, ctx, { project: rows.project, actions: seen });
  return {
    asOf,
    matters: stood.map(({ matter: { matter }, about: { done, untold, escalation } }) => {
      if (isUntold(untold)) withheld.note();
      return {
        ...{ matter, done, untold },
        actions: rows.options
          .filter(({ states }) => states.serves.includes(matter))
          .flatMap((option) => rows.actionOf(option) ?? []),
        escalation: escalation && {
          escalation: escalation.escalation,
          stage: escalation.stage,
          state: escalation.state,
          ended: escalation.ended,
        },
      };
    }),
    waits: seen
      .flatMap((action) => clockOf(eyes, action) ?? [])
      .filter(({ stands }) => AWAITED.has(stands) || stands === "source_ended")
      .map(({ clock, action, due, stands }) => ({
        ...{ clock, action, due: wordless(due) },
        ...(stands === "source_ended" ? { ended: true as const } : {}),
      }))
      .toSorted(byDay(state)),
    checkpoints: checkpoints.flatMap((of) => of.checkpoints),
    holds: holds?.map(({ hold }) => hold.hold) ?? null,
    declined: rows.options.filter((option) => rows.dispositionOf(option) === "declined").map(({ option }) => option),
    aside: rows.scenarios.filter(({ aside }) => aside !== null).map(({ scenario }) => scenario),
    // One that has ended runs no more.
    watches: watches?.filter(({ ended }) => !ended).map(({ link, until }) => ({ link, until })) ?? null,
    withheld: withheld.is,
  };
}

// ---- told ----

/** The escalation a matter had, as the call may be told it: `null` where it doesn't see that it pursued the matter, and
 *  without how it ended where how a norm of it reads is withheld, since an ending tells that of each. */
function escalationFor(eyes: Eyes, { about }: MatterHeld, held: Escalation | null): Escalation | null {
  if (held === null || !("determination" in about)) return null;
  const its = eyes.escalations(about).find(({ escalation }) => escalation === held.escalation);
  return its === undefined ? null : its.breach === null ? { ...held, ended: null } : held;
}
/** What a word on a matter turned on, for a call that sees the matter: a cure it may not see is left out, and nothing
 *  says so, but for one whose event was withdrawn for it, or whose papers went; anything else it may not see keeps the word from being told. */
function standsFor(
  { rows, eyes }: Door,
  matter: MatterHeld,
  { done, actions, untold, escalation }: StoodHeld["matters"][number],
  asOf: Instant,
): StandsBy & { readonly escalation: Escalation | null } {
  const seen = done.filter(({ by }) => eyes.sees(by, rows));
  const isKept = done.some((one) => one.did !== "cured" && !seen.includes(one));
  const its = escalationFor(eyes, matter, escalation);
  return {
    done: seen,
    escalation: its,
    untold: {
      action: untold.action || isKept || actions.some((action) => eyes.action(action) === null),
      escalation: untold.escalation || (its === null && escalation !== null),
      reads: untold.reads || ("determination" in matter.about && !eyes.tellsReading(matter.about)),
      cure: !seen.some(({ did }) => did === "cured") && hasCureUntold(eyes, matter.about, asOf),
    },
  };
}

/** A checkpoint kept as `ended`, by the call's own reading as it was when that was gathered: `null` where the call too sees
 *  that the source ended. A gap in the copy would hint at that end to who reads the phase as started. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
async function ownReading(
  door: Door,
  { scenario, phase }: StoodHeld["checkpoints"][number],
  asOf: Instant,
): Promise<(Checkpoint & { readonly untold: boolean }) | null> {
  const held = door.rows.scenarios.find((one) => one.scenario === scenario);
  const all = held === undefined ? [] : await phasesOf(door, held);
  const own = all.find((one) => one.phase.key === phase);
  if (own === undefined || isOver(all, own)) return null;
  const { at, due, turnedOn, judged, untold } = own;
  const had = at !== null && compareInstants(at, asOf) <= 0;
  return { day: had ? due : null, turnedOn, judged: judged !== null, untold };
}

/** What was gathered, as a call may be told it. `plan` gathers what is kept from this call; that the copy lacks what its
 *  gatherer could not see is said with it. */
// canon:m3nb22 — A count is a disclosure
export async function standsTold(door: Door, held: StoodHeld, plan: Withheld = new Withheld()): Promise<Shown> {
  const { rows, eyes } = door;
  const { state, ctx } = eyes;
  const withheld = new Withheld(plan);
  const matters = held.matters.flatMap((one) => {
    const matter = rows.matter(one.matter);
    if (matter === null || !eyes.seesMatter(matter)) return withheld.without();
    const by = standsFor(door, matter, one, held.asOf);
    if (isUntold(by.untold)) withheld.note();
    return [{ matter: one.matter, by }];
  });
  const escalations = new Map(matters.flatMap(({ by: { escalation: its } }) => (its ? [[its.escalation, its]] : [])));
  const waits = held.waits.flatMap(({ clock, action, due, ended }) => {
    const entry = clockOf(eyes, action)?.find((one) => one.clock === clock);
    // A date missing from the copy would hint at the end of its law to who still reads the date as due, and so would one
    // that goes from it as that end is corrected.
    // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
    if (ended && entry?.ended !== null) return [];
    if (entry === undefined || eyes.tellsOfSource(clock)) return withheld.without();
    if (entry.withheld) withheld.note();
    // Its day is told where the call may see the event it goes by, which is asked of the entry as it stands; and how it
    // was counted, with its words, only where it still falls so.
    const isSame = JSON.stringify(wordless(entry.due)) === JSON.stringify(due);
    const told = { clock, action, basis: entry.basis, due: entry.due === null || isSame ? entry.due : due };
    // Nobody can tell whose an older day is either, where the one it goes by now isn't in the words cited for it.
    return [{ ...told, ...(told.due !== null && entry.isDueUnfound && { isDueUnfound: entry.isDueUnfound }) }];
  });
  const owns = await Promise.all(held.checkpoints.map((one) => (one.ended ? ownReading(door, one, held.asOf) : null)));
  const checkpoints = held.checkpoints.flatMap(({ scenario, phase, stood }, n) => {
    const own = owns[n] ?? null;
    if (own?.untold) withheld.note();
    const its = own ?? stood.find(({ turnedOn }) => !eyes.turnsOnHiddenCure(turnedOn));
    if (its === undefined) throw new TypeError("plans: a checkpoint is kept with no reading that turned on no cure");
    if (its.judged) return [];
    const isSeen = its.turnedOn.every((named) => eyes.sawThen(named, rows, held.asOf));
    if (!isSeen) withheld.note();
    return [{ scenario, phase, day: isSeen ? its.day : null }];
  });
  // One gone from the record is told to nobody, and kept from nobody; one taken back since is told as it stood.
  const watching = (held.watches ?? []).map(({ link }) => link);
  const links = (by: CallContext) => new Set(linksSeen(state.given.watches, by, watching));
  const [there, seen] = [links(state.given.whole()), links(ctx)];
  return {
    asOf: held.asOf,
    matters: matters.map(({ matter, by }) => ({ matter, stands: standsOf(by) })),
    waits,
    checkpoints,
    holds:
      held.holds?.filter((hold) => litigationHoldOf(state.given.holds, ctx, hold).ok && !eyes.tellsOfSource(hold)) ??
      null,
    declined: held.declined,
    aside: held.aside,
    escalations: [...escalations.values()],
    watches:
      held.watches &&
      withheld.among(
        held.watches.filter(({ link }) => there.has(link)),
        ({ link }) => seen.has(link) && !eyes.tellsOfSource(link),
      ),
    // Last, since every part above may note it.
    withheld: withheld.is || held.withheld,
  };
}
