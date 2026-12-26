// The world of this package's tests: what stands beneath the packages of actions (`tools/world-actions`); the actions as
// they are held, with a stand-in for `slice/action`, whose acts write them; the drafts of cases; and itself over all.
import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { registerFocusReader } from "@civicsmith/kernel-record";
import { type Actor, type PackageDeclaration, type Transaction, transact } from "@civicsmith/kernel-store";
import type { ActionId, Actions, EntryId } from "@civicsmith/slice-action";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  type ActionOpening,
  type EntryKept,
  openAction,
  ownActsReader,
  startActionKeeping,
  writeAction,
} from "@civicsmith/slice-action-keeping";
import { CASE_DRAFTS_PACKAGE, DRAFTING_WORK, registerCopyKeeper, startCaseDrafts } from "@civicsmith/slice-case-drafts";
import { type FilingId, fileToDocket, type PressureKind } from "@civicsmith/slice-docket";
import { publishedCases } from "@civicsmith/slice-publication";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { at, world as begin, packageName, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { capturingOf } from "@civicsmith/world/intake-capture";
import { biasOf } from "@civicsmith/world/slice-bias";
import { inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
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

// ---- the actions as they are held, and what `slice/action` does ----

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
      stances: stancesOf(w),
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      counselMatter: authority.counselMatter,
      profiles: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerOwnActs(successes, ownActsReader(made.held)));
  return made;
});
const ACTION: PackageDeclaration<"meaning"> = {
  name: packageName("slice-action"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
export const words = (text: string) => ({ words: text, drafted: null });
/** Has a member make an act of `slice/action`'s, in one transaction. */
async function acting<T>(w: World, who: Who, work: (tx: Transaction, ctx: Awaited<ReturnType<World["as"]>>) => T) {
  const ctx = await w.as(who);
  const by = { producedBy: { component: ACTION.name, version: "0.1.0" }, actor: ctx.caller };
  return value(
    transact(w.holds(ACTION).store, by as never, (tx) => ({ ok: true as const, value: work(tx, ctx) })) as {
      readonly ok: true;
      readonly value: T;
    },
  );
}
/** Has a member start an action to an office. */
export const action = (w: World, office: string, project: Id<string> | null = TIPS, who: Who = "ann") =>
  acting(w, who, (tx, ctx): ActionId => {
    const says = {
      ...{ name: words("The lease of the pier"), to: { is: "office", office }, asks: null, copied: [], partners: [] },
      ...{ contact: null, press: null, confidential: false, stake: null, laws: [], rests: [], claimsBreach: false },
      ...{ override: null, tier: "undetermined", seeks: [], replyOwed: null },
    };
    const opening = { project, kind: "records_request", follows: null, step: null, from: null, says };
    return openAction(kept(w).writing, tx, ctx, opening as never as ActionOpening).action;
  });
/** Records that a reply came on an action, held by a document or by the member's account, and marked as pressure or not;
 *  and answers its entry. */
export const reply = (
  w: World,
  to: ActionId,
  held: Id<string> | null,
  pressure: PressureKind | null = null,
  who: Who = "ann",
) =>
  acting(w, who, (tx, ctx): EntryId => {
    const entry = {
      ...{
        is: "received",
        at: { value: "2026-05-20", precision: "day", zone: "America/Halifax" },
        by: null,
        note: null,
      },
      ...{ held: held === null ? { account: words("They called.") } : { document: held }, stage: null, answers: null },
      ...{ spokenBy: null, receipt: null, saidBy: "addressee", came: "to_us", decided: null, fee: null },
      pressure: pressure === null ? null : { kind: pressure, note: words("They threaten to sue.") },
    };
    const done = value(
      writeAction(kept(w).writing, tx, ctx, to, { write: "entry", entry: entry as never as EntryKept }),
    );
    if (done.entry === null) throw new TypeError("no entry was made");
    return done.entry;
  });
/** Marks a reply as pressure of another kind, or as none. */
export const mark = (w: World, of: ActionId, entry: EntryId, pressure: PressureKind | null, who: Who = "ann") =>
  acting(w, who, (tx, ctx) => {
    const said = pressure === null ? null : { kind: pressure, note: words(`It is ${pressure}.`) };
    value(writeAction(kept(w).writing, tx, ctx, of, { write: "pressure", entry, pressure: said }));
  });
/** Takes a reply back. */
export const takeBack = (w: World, of: ActionId, entry: EntryId, who: Who = "ann") =>
  acting(w, who, (tx, ctx) => {
    value(writeAction(kept(w).writing, tx, ctx, of, { write: "take_back", entry, why: words("It was another's.") }));
  });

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

type HeldNow = (project: Id<string>, of: Id<"CASE"> | null) => boolean | null;
/** What stands in for the prepared cases: whom each is seen by; what the package was given to ask of holds, and of which
 *  projects it was told that a hold was released; and whether being told fails. */
export type Prepared = {
  readonly seen: Map<string, Id<string>>;
  held: HeldNow;
  readonly released: Id<string>[];
  fails: boolean;
};
const started = starter("slice-litigation-holds", (w) => {
  // Stands in for the reader that `intake/capture` owes the record: a document is of the projects it was limited to.
  capturingOf(w);
  value(
    registerFocusReader(w.holds(CAPTURE_PACKAGE).record(), INFORMATION.name, (_document, limitedTo) => ({
      ok: true,
      value: limitedTo ?? [],
    })),
  );
  const own = w.holds(LITIGATION_HOLDS_PACKAGE);
  const { authority } = w;
  const prepared: Prepared = { seen: new Map(), held: () => null, released: [], fails: false };
  const holds = value(
    startLitigationHolds({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      items: own.items(LITIGATION_HOLDS_ITEMS),
      opener: openerOf(w, LITIGATION_HOLDS_PACKAGE.name),
      actions: kept(w).held as Actions,
      docket: docketOf(w),
      caseDrafts: draftsOf(w),
      preparing: {
        registerHolds: (held: HeldNow) => {
          prepared.held = held;
        },
        released: (project: Id<string>) => {
          if (prepared.fails) throw new Error("the texts could not be cleared");
          prepared.released.push(project);
        },
      } as never,
      cases: (ctx, project, of) => {
        const [isPublished] = publishedCases(publicationOf(w), project as Id<string>, null, 50).items.filter(
          (one) => one.case === of,
        );
        const isPrepared = prepared.seen.get(String(of)) === project && authority.sees(ctx, project as Id<string>);
        if (isPublished === undefined && !isPrepared) return null;
        return { case: of as Id<"CASE">, project: project as Id<string> };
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
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  const texts = new Map<string, ActionId>();
  value(registerBundleAction(holds, "slice-filings", (bundle) => texts.get(bundle) ?? null));
  const gone: RemovedUnderHold[] = [];
  value(
    registerRemovedUnderHold(holds, "elsewhere", (after, limit) => {
      const from = after === null ? 0 : Number(after);
      const removed = gone.slice(from, from + limit);
      return { removed, next: removed.length === 0 ? after : String(from + removed.length) };
    }),
  );
  value(registerRemovedUnderHold(holds, "slice-litigation-holds", holdsExpungedUnderHold(holds)));
  return { holds, prepared, texts, gone };
});
export const holdsOf = (w: World) => started(w).holds;
/** The bundles that stand in for the texts of `slice/filings`, each with the action it is for. */
export const textsOf = (w: World) => started(w).texts;
/** What stands in for another package's feed: what it removed under a hold, in order. */
export const goneOf = (w: World) => started(w).gone;
/** Has the store asked of one thing what this package answers of it. */
export const askedOf = async (w: World, thing: Id<string>) => {
  w.here.hold = await holdCheck(holdsOf(w))({ form: "bundle", bundle: thing });
};
export const preparedOf = (w: World) => started(w).prepared;

export function world(state: DurableObjectState, env: CasesEnv, given: Parameters<typeof begin>[2] = {}): World {
  const w = begin(state, env, { jurisdiction: "test-port-ellery", ...given });
  started(w);
  w.holds(ACTION).store;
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
): Promise<LitigationHoldId> {
  return (await w.done(who, placeHold, { on, why: words("They threaten to sue."), from })).hold.hold;
}
export const release = (w: World, hold: string, who: Who = "ann") =>
  w.done(who, releaseLitigationHold, { hold, why: words("It was settled.") });
