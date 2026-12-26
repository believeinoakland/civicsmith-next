// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), the packages
// of actions over it, and this one.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type Transaction, transact } from "@civicsmith/kernel-store";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  type ActionId,
  type ActionSays,
  type ActionWrite,
  actionOf,
  type EntryId,
  type HeldActionsWriter,
  openAction,
  ownActsReader,
  requestsSent,
  startActionKeeping,
  writeAction,
} from "@civicsmith/slice-action-keeping";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import { registerTriggerSource } from "@civicsmith/substrate-obligations";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, world as begin, id, packageName, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import {
  ACTION_DATES_PACKAGE,
  type ClockAsked,
  recordSent,
  type SentWithNext,
  startActionDates,
  stateClock,
} from "../../contract.ts";
import * as action from "./stand-in/action.ts";
import * as holds from "./stand-in/litigation-holds.ts";

const kept = starter("slice-action-keeping", (w) => {
  const own = w.holds(ACTION_KEEPING_PACKAGE);
  const { authority } = w;
  const successes = successesOf(w);
  const obligations = obligationsOf(w);
  const made = value(
    startActionKeeping({
      store: own.store,
      ops: own.ops,
      record: own.record(ACTION_TYPES),
      ...{ determinations: determinationsOf(w), successes, steps: stepsOf(w), obligations },
      ...{ entities: entitiesOf(w), organisations: organisationsOf(w), stances: stancesOf(w) },
      ...{ joined: authority.joined, owners: authority.owners, activeMember: authority.activeMember },
      counselMatter: authority.counselMatter,
      profiles: () => w.jurisdiction(),
      ...{ whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
  value(registerOwnActs(successes, ownActsReader(made.held)));
  value(registerTriggerSource(obligations, "requests_sent", requestsSent(made.held)));
  return made;
});
/** `slice/action`'s own store, in whose transactions an action is made and changed where a test does so by hand. */
const ACTS: PackageDeclaration<"meaning"> = {
  ...{ name: packageName("slice-action"), scope: "meaning", tables: [], idKinds: [], dependsOn: [] },
};
export const actionsOf = starter("slice-action", (w) => {
  w.holds(ACTS).store;
  const { held, writing } = kept(w);
  return { actions: action.standIn(held, writing), writing };
});
/** Which actions a litigation hold reaches, which a test changes at any moment. */
export const reachedOf = starter("slice-litigation-holds", (): holds.Reached => ({ actions: [] }));

export const datesOf = starter("slice-action-dates", (w) => {
  const own = w.holds(ACTION_DATES_PACKAGE);
  const { authority } = w;
  return value(
    startActionDates({
      ...{ store: own.store, ops: own.ops, record: own.record([]), scheduler: own.scheduler },
      ...{ work: own.work([]), items: own.items([]) },
      ...{ actions: actionsOf(w).actions, holds: holds.standIn(reachedOf(w)) },
      ...{ determinations: determinationsOf(w), steps: stepsOf(w), norms: normsOf(w), calendar: calendarOf(w) },
      ...{ entities: entitiesOf(w), obligations: obligationsOf(w), stances: stancesOf(w) },
      ...{ contribute: authority.contribute, joined: authority.joined, owners: authority.owners },
      ...{
        custody: () => ({ administrators: [actor("ann")], founder: actor("ann") }),
        activeMember: authority.activeMember,
        demandKinds: w.demandKinds,
      },
      profiles: () => w.jurisdiction(),
      jurisdiction: () => w.jurisdiction(),
      ...{ whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  datesOf(w);
  return w;
}

// ---- what `slice/action` does ----

type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
function acting<R extends Answer>(w: World, ctx: CallContext, work: (tx: Transaction, by: HeldActionsWriter) => R): R {
  const by = { producedBy: { component: ACTS.name, version: "0.1.0" }, actor: ctx.caller };
  return transact(
    w.holds(ACTS).store,
    by as never,
    ((tx: Transaction) => work(tx, actionsOf(w).writing)) as never,
  ) as R;
}
export const words = (text: string) => ({ words: text, drafted: null });

/** Has a member start an action to an office, a records request of `TIPS` as far as a test says nothing else. */
export async function opened(
  w: World,
  office: string,
  given: Partial<ActionSays> & { readonly project?: typeof TIPS | null; readonly kind?: string } = {},
  who: Who = "ann",
): Promise<ActionId> {
  const ctx = await w.as(who);
  const { project = TIPS, kind = "records_request", ...says } = given;
  const made = acting(w, ctx, (tx, by) => ({
    ok: true as const,
    value: openAction(by, tx, ctx, {
      ...{ project, kind: kind as never, follows: null, step: null, from: null },
      says: {
        name: words("The lease of the pier"),
        to: { is: "office", office: id(office) as never },
        ...{ asks: null, copied: [], partners: [], contact: null, press: null, confidential: false, stake: null },
        ...{ laws: [], rests: [], claimsBreach: false, override: null, tier: "undetermined", seeks: [] },
        replyOwed: null,
        ...says,
      },
    }),
  }));
  return value(made).action;
}
/** Has a member write to an action what `slice/action` would. */
export async function wrote(w: World, of: ActionId, write: ActionWrite, who: Who = "ann") {
  const ctx = await w.as(who);
  return value(acting(w, ctx, (tx, by) => writeAction(by, tx, ctx, of, write)));
}
export const takenBack = (w: World, of: ActionId, entry: string) =>
  wrote(w, of, { write: "take_back", entry: entry as EntryId, why: words("It never went out.") });
export async function ended(w: World, of: ActionId) {
  const { seen } = value(actionOf(actionsOf(w).actions, await w.as("ann"), of));
  return wrote(w, of, { write: "move", to: "abandoned", as: null, outcome: null, seen, why: words("No use.") });
}

// ---- this package's own acts ----

export const ZONE = "America/Halifax";
export const day = (text: string) => ({ value: text, precision: "day", zone: ZONE }) as const;
/** A date the team set itself, unless a test says what else it is. */
export const clock = (given: Partial<ClockAsked> = {}): ClockAsked => ({
  says: words("Their answer"),
  basis: { basis: "window", date: day("2026-12-29") },
  ...{ owedBy: "them", law: null, proposed: null },
  ...given,
});
export const stated = async (w: World, of: string, given: Partial<ClockAsked> = {}, who: Who = "ann") =>
  (await w.done(who, stateClock, { action: of, entry: null, states: clock(given) })).clock;
export const letter = (of: string, on: string, given: Partial<SentWithNext> = {}): SentWithNext => ({
  ...{ action: of, at: day(on), by: "email", held: { account: words("We asked for the lease.") } },
  ...{ stage: null, spokenBy: null, answers: null, receipt: null, next: null },
  ...given,
});
export const receivedOn = (on: string) => ({
  ...{ at: day(on), how: "received" as const, means: "email", on: null, held: { account: words("They wrote so.") } },
});
export const sent = async (w: World, of: string, on: string, given: Partial<SentWithNext> = {}) =>
  (await w.done("ann", recordSent, letter(of, on, given))).entry;
