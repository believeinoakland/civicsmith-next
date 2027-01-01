// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`), the packages
// of actions over it, and this one.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import type { CustodyReader } from "@civicsmith/kernel-authority";
import {
  ACTION_ITEMS,
  ACTION_PACKAGE,
  type ActionAsked,
  type ActionId,
  actionOf,
  changeWithReason,
  createAction,
  judgeStated,
  type LawAsked,
  type MoveAsked,
  moveAction,
  type ReasonedChange,
  type StatesAsked,
  startActions,
  takeBackEntry,
} from "@civicsmith/slice-action";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  ownActsReader,
  requestsSent,
  startActionKeeping,
} from "@civicsmith/slice-action-keeping";
import { CASE_DRAFTS_PACKAGE, DRAFTING_WORK, registerCopyKeeper, startCaseDrafts } from "@civicsmith/slice-case-drafts";
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
import {
  LITIGATION_HOLDS_ITEMS,
  LITIGATION_HOLDS_PACKAGE,
  startLitigationHolds,
} from "@civicsmith/slice-litigation-holds";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import { declareNorm } from "@civicsmith/substrate-norms";
import { registerTriggerSource } from "@civicsmith/substrate-obligations";
import { seedOffices } from "@civicsmith/substrate-organisations";
import { attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { actor, world as begin, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf, paragraph } from "@civicsmith/world/slice-content";
import { citingOf, inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { casesOf, stateInCase } from "@civicsmith/world/stated-cases";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, docketOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import type { OneOfEach } from "@civicsmith/world-actions/cases";
import {
  ACTION_DATES_ITEMS,
  ACTION_DATES_PACKAGE,
  type ClockAsked,
  type ReceivedWithNext,
  recordSent,
  type SentWithNext,
  startActionDates,
  stateClock,
} from "../../contract.ts";
import { workOf } from "./runs.ts";

const kept = starter("slice-action-keeping", (w) => {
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
  value(registerTriggerSource(obligationsOf(w), "requests_sent", requestsSent(made.held)));
  return made;
});
export const actionsOf = starter("slice-action", (w) => {
  const own = w.holds(ACTION_PACKAGE);
  return value(
    startActions({
      ...kept(w),
      ...{ store: own.store, ops: own.ops, record: own.record([]), scheduler: own.scheduler },
      ...{ items: own.items(ACTION_ITEMS), opener: openerOf(w, ACTION_PACKAGE.name), citing: citingOf(w) },
      ...{ determinations: determinationsOf(w), successes: successesOf(w), inquiries: inquiriesOf(w) },
      ...{ steps: stepsOf(w), norms: normsOf(w), calendar: calendarOf(w), entities: entitiesOf(w) },
      ...{ organisations: organisationsOf(w), stances: stancesOf(w) },
      ...{ contribute: w.authority.contribute, activeMember: w.authority.activeMember, lastDeparture: () => null },
      ...{ profiles: () => w.jurisdiction(), jurisdiction: () => w.jurisdiction() },
      ...{ whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
});

/** The drafts, with a keeper of copies that holds none. */
const draftsOf = starter("slice-case-drafts", (w) => {
  const own = w.holds(CASE_DRAFTS_PACKAGE);
  const { authority } = w;
  const drafts = value(
    startCaseDrafts({
      store: own.store as never,
      ops: own.ops,
      scheduler: own.scheduler,
      work: own.work([DRAFTING_WORK]),
      inquiries: inquiriesOf(w),
      bias: biasOf(w),
      publication: publicationOf(w),
      contribute: authority.contribute,
      position: authority.position,
      projects: authority.everyProject,
      jurisdiction: () => w.jurisdiction(),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(
    registerCopyKeeper(drafts, {
      takeAway: () => undefined,
      evidence: async () => false,
      links: () => ({ live: 0, named: null }),
      endLinks: () => 0,
      comments: (_of, asked) => asked.map(() => false),
      sees: (_ctx, _project, cites) => cites.map(() => true),
    }),
  );
  return drafts;
});

const administered: CustodyReader = () => ({ administrators: [actor("ann")], founder: actor("ann") });
/** The prepared cases, of which none is prepared here, so that what a case is composed and checked by is never asked. */
const preparingOf = starter("slice-case-preparation", (w) => {
  const own = w.holds(CASE_PREPARATION_PACKAGE);
  const { authority } = w;
  return value(
    startCasePreparation({
      ...{ store: own.store as never, ops: own.ops, scheduler: own.scheduler },
      ...{ items: own.items(CASE_PREPARATION_ITEMS), evidencing: {} as never, checking: {} as never },
      ...{ caseDrafts: draftsOf(w), copies: {} as never, publication: publicationOf(w) },
      ...{ contribute: authority.contribute, position: authority.position, activeMember: authority.activeMember },
      ...{ everyProject: authority.everyProject, owners: authority.owners, demandKinds: w.demandKinds },
      ...{ citing: citingOf(w), away: ((member: string) => ({ away: member })) as never },
      ...{ clock: w.clock, randomness: w.randomness },
    }),
  );
});
/** The holds, over no published case. */
export const holdsOf = starter("slice-litigation-holds", (w) => {
  const own = w.holds(LITIGATION_HOLDS_PACKAGE);
  const { authority } = w;
  return value(
    startLitigationHolds({
      ...{ store: own.store, ops: own.ops, record: own.record(), scheduler: own.scheduler },
      ...{ items: own.items(LITIGATION_HOLDS_ITEMS), opener: openerOf(w, LITIGATION_HOLDS_PACKAGE.name) },
      ...{ actions: actionsOf(w), docket: docketOf(w), caseDrafts: draftsOf(w) },
      preparing: preparingOf(w),
      cases: () => null,
      ...{ contribute: authority.contribute, stances: stancesOf(w), owners: authority.owners },
      ...{ custody: administered, activeMember: authority.activeMember, demandKinds: w.demandKinds },
      aloneIn: () => null,
      ...{ jurisdiction: () => w.jurisdiction(), whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
});

export const datesOf = starter("slice-action-dates", (w) => {
  const own = w.holds(ACTION_DATES_PACKAGE);
  const { authority } = w;
  return value(
    startActionDates({
      ...{ store: own.store, ops: own.ops, record: own.record([]), scheduler: own.scheduler },
      ...{ work: workOf(w), items: own.items(ACTION_DATES_ITEMS) },
      ...{ actions: actionsOf(w), holds: holdsOf(w), contents: contentsOf(w) },
      ...{
        determinations: determinationsOf(w),
        steps: stepsOf(w),
        norms: normsOf(w),
        calendar: calendarOf(w),
        time: timeOf(w),
      },
      ...{ entities: entitiesOf(w), obligations: obligationsOf(w), stances: stancesOf(w) },
      ...{ contribute: authority.contribute, joined: authority.joined, owners: authority.owners },
      ...{
        custody: administered,
        counselMatter: authority.counselMatter,
        activeMember: authority.activeMember,
        demandKinds: w.demandKinds,
      },
      profiles: () => w.jurisdiction(),
      jurisdiction: () => w.jurisdiction(),
      ...{ whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
});

/** A call that first has what was written before it stored. The platform allows one storage operation thirty seconds, and
 *  the calls of a case would otherwise be one, where in production each request is apart. */
const apart = <Call extends (...given: never[]) => Promise<unknown>>(state: DurableObjectState, call: Call): Call =>
  (async (...given: Parameters<Call>) => {
    await state.storage.sync();
    return call(...given);
  }) as unknown as Call;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}) {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  datesOf(w);
  const [ask, done, refused] = [apart(state, w.ask), apart(state, w.done), apart(state, w.refused)];
  return Object.assign(w, { ask, done, refused, settle: apart(state, w.settle) });
}

// ---- what `slice/action` does ----

export const words = (text: string) => ({ words: text, drafted: null });

/** What an action to an office states, as far as a test says nothing else: a records request of `TIPS`. */
export const states = (office: string, given: Partial<ActionAsked> = {}): ActionAsked => ({
  ...{ project: TIPS, kind: "records_request", name: words("The lease of the pier"), asks: null },
  ...{ to: { is: "office", office }, rests: [], replyOwed: null },
  ...{ follows: null, forStep: null },
  ...given,
});
/** Has the offices of the place's profile made, and answers each by its role and body. */
export async function officesMade(w: World): Promise<(named: string) => string> {
  const { created } = await w.done("ann", seedOffices, {});
  return (named) =>
    created.find(({ rule }) => rule.entry === `counterparties/${named}`)?.office ?? assert.fail(`no ${named}`);
}
/** Has a member start an action, under laws where a test gives some. */
export async function opened(
  w: World,
  office: string,
  { laws = [], ...given }: Partial<ActionAsked> & { readonly laws?: readonly LawAsked[] } = {},
  who: Who = "ann",
): Promise<ActionId> {
  const { action } = (await w.done(who, createAction, states(office, given))).action;
  if (laws.length > 0) await changed(w, action, { set: "laws", laws }, who);
  return action;
}
/** Has a law of the office declared that is in force from 2020 until an event, or with no end, and answers its norm. */
export async function lawUntil(w: World, office: string, citation: string, event: string | null): Promise<string> {
  const { document } = await bring(w, `${citation}: every request is answered in time.`);
  const cites = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "ordinance", issuer: { entity: office } },
    held: { state: "text", text: [cites] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: {
      start: { stated: true, date: day("2020-01-01"), cites },
      end: event === null ? { stated: false } : { stated: true, event },
    },
    ...{ basis: { enactment: cites }, supersedes: null, reason: "It binds the office.", inquiry: null },
    ...{ restrictedTo: null, detail: null },
  } as never);
  return id;
}
/** Has an event held on a day, and answers it with what has its day told anew. */
export async function eventOn(w: World, kind: string, on: string, concerns: readonly string[]) {
  // Each is said in words of its own: the same said again of the same day is no new attestation.
  let times = 0;
  const testimony = (value: string) => ({
    testimony: { basis: `The clerk said so, ${++times}.`, date: day(value) },
  });
  const { id: event } = await w.done("ann", holdEvent, {
    ...{ kind: kind as never, status: "scheduled", where: null, concerns: concerns as never, within: null },
    attestation: testimony(on),
  });
  const isOn = async (value: string) => {
    const { attestations } = await w.done("ann", attest, { event, attestation: testimony(value) });
    const governs = { event, attestation: String(attestations.at(-1)?.id), reason: "The clerk wrote it later." };
    await w.done("ann", chooseGoverning, governs);
  };
  return { event, isOn };
}
/** Lets the runtime write what was stored: it gives up a write that waits half a minute for the end of one event. */
export const rested = (state: DurableObjectState) => state.storage.sync();
/** Civicsmith's statement of what the evidence shows of one of each, with nothing in the way of its going to an office: of
 *  every paper that it rests on somebody says that no one gave it. */
export async function statementOn(w: World, { office, determination, norm }: OneOfEach): Promise<StatesAsked> {
  const of = { determination, norm, portion: null };
  stateInCase(w, of);
  const ann = await w.as("ann");
  const [refused] = value(judgeStated(actionsOf(w), ann, states(office, { states: [of] }))).refusedFor;
  const { items = [] } = (refused ?? {}) as { readonly items?: readonly string[] };
  for (const document of items.filter((one) => one.startsWith("INFO-"))) {
    await w.state.storage.sync();
    const arrived = arrivedAt(w, document);
    await w.done("ann", recordGiver, { document, arrived, giver: "no_one", reason: "It lay on the counter." });
  }
  return of;
}
export const shown = async (w: World, action: string, who: Who = "ann") =>
  value(actionOf(actionsOf(w), await w.as(who), action));
export async function changed(w: World, action: string, change: ReasonedChange, who: Who = "ann") {
  const { seen } = await shown(w, action, who);
  return w.done(who, changeWithReason, { action, seen, change, reason: words("It must be so.") });
}
export const takenBack = (w: World, entry: string) =>
  w.done("ann", takeBackEntry, { entry, reason: words("It never went out.") });
export async function moved(w: World, action: string, move: MoveAsked) {
  const { seen } = await shown(w, action);
  return w.done("ann", moveAction, { action, seen, move, reason: words("No use.") });
}
export const ended = (w: World, action: string) => moved(w, action, ENDS);
const ENDS: MoveAsked = { to: "abandoned" };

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
/** A reply in the addressee's own words, as far as a test says nothing else. */
export const replyTo = (action: string, on: string, given: Partial<ReceivedWithNext> = {}): ReceivedWithNext => ({
  ...{ action, at: day(on), saidBy: "addressee", came: "to_us", held: { account: words("They said they'd look.") } },
  ...{ answers: null, stage: null, decided: null, fee: null, pressure: null, next: null },
  ...given,
});
