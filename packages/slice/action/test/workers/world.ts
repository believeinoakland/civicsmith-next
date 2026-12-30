// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), with
// `slice/action-keeping` over it, and this package.
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type Transaction, transact } from "@civicsmith/kernel-store";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  type CasesAccepted,
  ownActsReader,
  startActionKeeping,
} from "@civicsmith/slice-action-keeping";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import { declareProgression } from "@civicsmith/substrate-calendar";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, packageName, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { citingOf, inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { casesOf } from "@civicsmith/world/stated-cases";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { determinationsOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import {
  ACTION_ITEMS,
  ACTION_PACKAGE,
  type ActionAsked,
  type ActionChange,
  type ActionHeld,
  actionOf,
  changeAction,
  changeWithReason,
  createAction,
  type EntryShown,
  entryIn,
  type MoveAsked,
  moveAction,
  type ReasonedChange,
  type ReceivedAsked,
  receivedIn,
  type SentAsked,
  startActions,
} from "../../contract.ts";

/** What the accepted cases of other teams state, which a test sets, since none is brought in here. */
export const acceptedOf = starter("accepted-cases", (): { states: ReturnType<CasesAccepted> } => ({ states: [] }));

const kept = starter("slice-action-keeping", (w) => {
  const accepted = acceptedOf(w);
  const own = w.holds(ACTION_KEEPING_PACKAGE);
  const { authority } = w;
  const successes = successesOf(w);
  const made = value(
    startActionKeeping({
      store: own.store,
      ops: own.ops,
      record: own.record(ACTION_TYPES),
      determinations: determinationsOf(w),
      successes,
      steps: stepsOf(w),
      obligations: obligationsOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      sources: sourcesOf(w),
      cases: casesOf(w),
      accepted: () => accepted.states,
      stances: stancesOf(w),
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      counselMatter: authority.counselMatter,
      passagesRemoved: () => null,
      profiles: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerOwnActs(successes, ownActsReader(made.held)));
  return made;
});
/** A member who left the team before anything here happened. */
export const LEFT = "gus";
export const actionsOf = starter("slice-action", (w) => {
  const own = w.holds(ACTION_PACKAGE);
  return value(
    startActions({
      ...kept(w),
      store: own.store,
      ops: own.ops,
      record: own.record([]),
      scheduler: own.scheduler,
      items: own.items(ACTION_ITEMS),
      opener: openerOf(w, ACTION_PACKAGE.name),
      citing: citingOf(w),
      determinations: determinationsOf(w),
      successes: successesOf(w),
      inquiries: inquiriesOf(w),
      steps: stepsOf(w),
      norms: normsOf(w),
      calendar: calendarOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      contribute: w.authority.contribute,
      stances: stancesOf(w),
      activeMember: w.authority.activeMember,
      lastDeparture: (member) => (member === LEFT ? instantAt(w.clock.now(), "millisecond") : null),
      profiles: () => w.jurisdiction(),
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  actionsOf(w);
  w.holds(ABOVE).store;
  return w;
}

// ---- what a member does again and again ----

export const words = (text: string) => ({ words: text, drafted: null });
/** What an action to an office states, as far as a test says nothing else. */
export const states = (office: string, given: Partial<ActionAsked> = {}): ActionAsked => ({
  ...{ project: TIPS, kind: "records_request", name: words("The lease of the pier"), asks: null },
  ...{ to: { is: "office", office }, rests: [], replyOwed: null },
  ...{ follows: null, forStep: null },
  ...given,
});
export const started = async (w: World, office: string, given: Partial<ActionAsked> = {}, who: Who = "ann") =>
  (await w.done(who, createAction, states(office, given))).action;
/** Declares a flow that a records request may seek a stage of: `port-meeting`, whose one stage is `agenda`. */
export const declareMeeting = (w: World) =>
  w.done("ann", declareProgression, {
    ...{ key: "port-meeting", name: "A meeting of the port", follows: ["body"], basis: null, revises: null },
    stages: [
      {
        key: "agenda",
        name: "agenda",
        after: [],
        holds: "any",
        timing: null,
        required: "sometimes",
        nature: "temporal",
      },
    ],
  });
/** An action as a member sees it. */
export const shown = async (w: World, action: string, who: Who = "ann"): Promise<ActionHeld> =>
  value(actionOf(actionsOf(w), await w.as(who), action));

/** Asks for a change, or a move, over what the member read of the action a moment before; answers what came of it. */
export async function change(w: World, action: string, one: ActionChange, who: Who = "ann") {
  const { seen } = await shown(w, action, who);
  return w.ask(who, changeAction, { action, seen, change: one });
}
export async function changeFor(
  w: World,
  action: string,
  one: ReasonedChange,
  why = "It must be so.",
  who: Who = "ann",
) {
  const { seen } = await shown(w, action, who);
  return w.ask(who, changeWithReason, { action, seen, change: one, reason: words(why) });
}
export async function move(w: World, action: string, one: MoveAsked, who: Who = "ann") {
  const { seen } = await shown(w, action, who);
  return w.ask(who, moveAction, { action, seen, move: one, reason: words("So it goes on.") });
}

// ---- a package above, whose transaction an act joins ----

const ABOVE: PackageDeclaration<"meaning"> = {
  name: packageName("slice-plans"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
/** Runs an act as a package above does: in a transaction of its own, undone where it refuses. */
export function joined<R extends Answer>(w: World, ctx: CallContext, work: (tx: Transaction) => R): R {
  const by = { producedBy: { component: ABOVE.name, version: "0.1.0" }, actor: ctx.caller };
  return transact(w.holds(ABOVE).store, by, work as never) as R;
}
export async function above<R extends Answer>(w: World, who: Who, work: (tx: Transaction, ctx: CallContext) => R) {
  const ctx = await w.as(who);
  return joined(w, ctx, (tx) => work(tx, ctx));
}

// ---- letters, as `slice/action-dates` records them ----

export const day = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" }) as const;
const LETTER = { at: day("2026-05-01"), held: { account: words("A letter.") }, stage: null, answers: null } as const;
/** Has a member record that they sent something, and answers what came of it. */
export const send = (w: World, action: string, given: Partial<SentAsked> = {}, who: Who = "ann") =>
  above(w, who, (tx, ctx) =>
    entryIn(actionsOf(w), tx, ctx, {
      ...{ ...LETTER, action, by: "by e-mail", spokenBy: null, receipt: null },
      ...given,
    }),
  );
/** Has a member record what came back, in the words of whom it was sent to as far as a test says nothing else. */
export const receive = (w: World, action: string, given: Partial<ReceivedAsked> = {}, who: Who = "ann") =>
  above(w, who, (tx, ctx) =>
    receivedIn(actionsOf(w), tx, ctx, {
      ...{ ...LETTER, action, at: day("2026-05-02"), saidBy: "addressee", came: "to_us" },
      ...{ decided: null, fee: null, pressure: null },
      ...given,
    }),
  );
export const sent = async (...of: Parameters<typeof send>): Promise<EntryShown> => value(await send(...of));
export const received = async (...of: Parameters<typeof receive>): Promise<EntryShown> => value(await receive(...of));
/** What an act came to: its code, or that it was done. */
export const code = (done: object) => (done as { readonly code?: string }).code ?? "done";
/** Which parts of what was given a refusal names. */
export const fields = (done: object) =>
  ((done as { readonly facts?: readonly { name: string; code?: string }[] }).facts ?? []).flatMap((fact) =>
    fact.name === "field" ? [fact.code] : [],
  );
