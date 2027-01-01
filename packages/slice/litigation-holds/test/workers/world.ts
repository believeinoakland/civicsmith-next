// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`); the actions,
// the drafts of cases and the cases prepared; and itself over all.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Actor, type PackageDeclaration, transact } from "@civicsmith/kernel-store";
import {
  ACTION_ITEMS,
  ACTION_PACKAGE,
  type ActionAsked,
  type ActionId,
  createAction,
  type EntryId,
  markReplyPressure,
  type ReceivedAsked,
  receivedIn,
  startActions,
  takeBackEntry,
} from "@civicsmith/slice-action";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  ownActsReader,
  startActionKeeping,
} from "@civicsmith/slice-action-keeping";
import { CASE_DRAFTS_PACKAGE, DRAFTING_WORK, registerCopyKeeper, startCaseDrafts } from "@civicsmith/slice-case-drafts";
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  preparedCaseSeen,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
import { type FilingId, fileToDocket, type PressureKind } from "@civicsmith/slice-docket";
import { publishedCases } from "@civicsmith/slice-publication";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { at, world as begin, packageName, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { biasOf } from "@civicsmith/world/slice-bias";
import { citingOf, inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { determinationsOf, docketOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";
import {
  type HoldFromAsked,
  type HoldOnAsked,
  holdCheck,
  holdsExpungedUnderHold,
  LITIGATION_HOLDS_ITEMS,
  LITIGATION_HOLDS_PACKAGE,
  type LitigationHoldId,
  placeHold,
  type RemovedUnderHold,
  registerBundleAction,
  registerRemovedUnderHold,
  releaseLitigationHold,
  startLitigationHolds,
} from "../../contract.ts";

// ---- the actions, and what members do with them ----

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
const actionsOf = starter("slice-action", (w) => {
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
      lastDeparture: () => null,
      profiles: () => w.jurisdiction(),
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
/** What stands in for `slice/action-dates`, in whose transaction a reply is recorded. */
const DATES: PackageDeclaration<"meaning"> = {
  name: packageName("slice-action-dates"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
export const words = (text: string) => ({ words: text, drafted: null });
/** Has a member start an action to an office. */
export const action = async (w: World, office: string, project: Id<string> | null = TIPS, who: Who = "ann") => {
  const states: ActionAsked = {
    ...{ project, kind: "records_request", name: words("The lease of the pier"), asks: null },
    to: { is: "office", office },
    ...{ rests: [], replyOwed: null },
    ...{ follows: null, forStep: null },
  };
  return (await w.done(who, createAction, states)).action.action;
};
/** Records that a reply came on an action, held by a document or by the member's account, and marked as pressure or not;
 *  and answers its entry. */
export async function reply(
  w: World,
  to: ActionId,
  held: Id<string> | null,
  pressure: PressureKind | null = null,
  who: Who = "ann",
): Promise<EntryId> {
  const ctx = await w.as(who);
  const states: ReceivedAsked = {
    ...{ action: to, at: { value: "2026-05-20", precision: "day", zone: "America/Halifax" } },
    ...{ saidBy: "addressee", came: "to_us", answers: null, stage: null, decided: null, fee: null },
    held: held === null ? { account: words("They called.") } : { document: held },
    pressure: pressure === null ? null : { kind: pressure, note: words("They threaten to sue.") },
  };
  const by = { producedBy: { component: DATES.name, version: "0.1.0" }, actor: ctx.caller };
  return value(transact(w.holds(DATES).store, by, (tx) => receivedIn(actionsOf(w), tx, ctx, states))).entry;
}
/** Marks a reply as pressure of another kind, or as none. */
export const mark = (w: World, entry: EntryId, pressure: PressureKind | null, who: Who = "ann") =>
  w.done(who, markReplyPressure, {
    entry,
    pressure: pressure === null ? null : { kind: pressure, note: words(`It is ${pressure}.`) },
  });
/** Takes a reply back. */
export const takeBack = (w: World, entry: EntryId, who: Who = "ann") =>
  w.done(who, takeBackEntry, { entry, reason: words("It was another's.") });

// ---- the drafts of cases ----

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

// ---- this package ----

/** The prepared cases, of which none is prepared here, so that what a case is composed and checked by is never asked;
 *  and whether their storage can't be reached. */
const preparationOf = starter("slice-case-preparation", (w) => {
  const own = w.holds(CASE_PREPARATION_PACKAGE);
  const { authority } = w;
  const storage = { fails: false };
  const preparing = value(
    startCasePreparation({
      get store() {
        if (storage.fails) throw new Error("the texts could not be cleared");
        return own.store as never;
      },
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(CASE_PREPARATION_ITEMS),
      evidencing: {} as never,
      checking: {} as never,
      caseDrafts: draftsOf(w),
      copies: {} as never,
      publication: publicationOf(w),
      citing: citingOf(w),
      away: ((member: string) => ({ away: member })) as never,
      contribute: authority.contribute,
      position: authority.position,
      activeMember: authority.activeMember,
      everyProject: authority.everyProject,
      owners: authority.owners,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  return { preparing, storage };
});
/** Whether the storage of the prepared cases fails, as a stop between two storages leaves it. */
export const textsStorageOf = (w: World) => preparationOf(w).storage;
const started = starter("slice-litigation-holds", (w) => {
  const own = w.holds(LITIGATION_HOLDS_PACKAGE);
  const { authority } = w;
  const { preparing } = preparationOf(w);
  const alone = new Map<string, Actor>();
  const holds = value(
    startLitigationHolds({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      items: own.items(LITIGATION_HOLDS_ITEMS),
      opener: openerOf(w, LITIGATION_HOLDS_PACKAGE.name),
      actions: actionsOf(w),
      docket: docketOf(w),
      caseDrafts: draftsOf(w),
      preparing,
      cases: (ctx, project, of) => {
        const [isPublished] = publishedCases(publicationOf(w), project as Id<string>, null, 50).items.filter(
          (one) => one.case === of,
        );
        if (isPublished === undefined) return preparedCaseSeen(preparing, ctx, project, of);
        return { case: of as Id<"CASE">, project: project as Id<string>, title: isPublished.title };
      },
      contribute: authority.contribute,
      stances: stancesOf(w),
      owners: authority.owners,
      custody: () => ({
        administrators: [...w.here.members].flatMap(([name, one]) => (one.administers ? (name as Actor) : [])),
        founder: null,
      }),
      activeMember: authority.activeMember,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction(),
      aloneIn: (project) => alone.get(project) ?? null,
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const texts = new Map<string, ActionId>();
  value(registerBundleAction(holds, "slice-filings", (bundle) => texts.get(bundle) ?? null));
  const gone: RemovedUnderHold[] = [];
  const feed = { fails: false };
  value(
    registerRemovedUnderHold(holds, "elsewhere", (after, limit) => {
      if (feed.fails) throw new Error("the feed could not be read");
      const from = after === null ? 0 : Number(after);
      const removed = gone.slice(from, from + limit);
      return { removed, next: removed.length === 0 ? after : String(from + removed.length) };
    }),
  );
  value(registerRemovedUnderHold(holds, "slice-litigation-holds", holdsExpungedUnderHold(holds)));
  return { holds, texts, gone, feed, alone };
});
export const holdsOf = (w: World) => started(w).holds;
/** The bundles that stand in for the texts of `slice/filings`, each with the action it is for. */
export const textsOf = (w: World) => started(w).texts;
/** Whose own matter alone a project has been since it was made, by its id. */
export const aloneOf = (w: World) => started(w).alone;
/** What stands in for another package's feed: what it removed under a hold, in order. */
export const goneOf = (w: World) => started(w).gone;
/** Whether that feed, which is read before this package's own, can't be read. */
export const feedOf = (w: World) => started(w).feed;
/** Has the store asked of one thing what this package answers of it. */
export const askedOf = async (w: World, thing: Id<string>) => {
  w.here.hold = await holdCheck(holdsOf(w))({ form: "bundle", bundle: thing });
};

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): World {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  started(w);
  w.holds(DATES).store;
  return w;
}

// ---- what a test does again and again ----

/** Files something on a case's docket, resting on a document, for the record alone. */
export async function filed(w: World, of: Id<"CASE">, document: Id<string>, who: Who = "ann"): Promise<FilingId> {
  const states = {
    ...{ kind: "reaction", case: of, edition: 1, reason: "They wrote to us.", summary: null, origin: null },
    ...{ from: { who: "other", name: "The Harbor Post" }, received: at(w.clock.now()).slice(0, 10), contests: false },
    ...{ namesPrivatePerson: false, where: { on: "record_only" } },
  };
  return (await w.done(who, fileToDocket, { states: states as never, rests: { document, came: null } })).filing;
}
export async function placed(
  w: World,
  on: HoldOnAsked,
  from: HoldFromAsked | null = null,
  who: Who = "ann",
  tell: readonly Who[] = [],
): Promise<LitigationHoldId> {
  const dispute = words("The lease of the pier.");
  return (await w.done(who, placeHold, { on, why: words("They threaten to sue."), from, dispute, tell })).hold.hold;
}
export const release = (w: World, hold: string, who: Who = "ann") =>
  w.done(who, releaseLitigationHold, { hold, why: words("It was settled.") });
