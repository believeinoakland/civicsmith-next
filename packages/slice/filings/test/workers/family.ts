// The four packages of actions over what stands beneath them (`tools/world-actions`), started by one call: `datesOf`.

import { asItCame } from "@civicsmith/intake-withholding";
import type { CustodyReader } from "@civicsmith/kernel-authority";
import { ACTION_ITEMS, ACTION_PACKAGE, startActions } from "@civicsmith/slice-action";
import {
  ACTION_DATES_ITEMS,
  ACTION_DATES_PACKAGE,
  ACTION_WORK,
  startActionDates,
} from "@civicsmith/slice-action-dates";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TYPES,
  type CasesAccepted,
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
import { registerTriggerSource } from "@civicsmith/substrate-obligations";
import { actor, starter, value } from "@civicsmith/world";
import { withholdingOf } from "@civicsmith/world/intake-capture";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { citingOf, inquiriesOf, openerOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { casesOf } from "@civicsmith/world/stated-cases";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf, docketOf, stancesOf, stepsOf, successesOf } from "@civicsmith/world-actions";

/** What the accepted cases of other teams state, which a test sets, since none is brought in here. */
export const acceptedOf = starter("accepted-cases", (): { states: ReturnType<CasesAccepted> } => ({ states: [] }));

/** The held actions, by whose writing a test states what an act of `slice/action` would. */
export const keepingOf = starter("slice-action-keeping", (w) => {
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
      stances: stancesOf(w),
      joined: authority.joined,
      owners: authority.owners,
      activeMember: authority.activeMember,
      counselMatter: authority.counselMatter,
      passagesRemoved: (ctx, document) => {
        const came = asItCame(withholdingOf(w), ctx, document);
        return came.ok && came.value !== null ? { came: came.value.came, removedOn: came.value.removedOn } : null;
      },
      sources: sourcesOf(w),
      cases: casesOf(w),
      accepted: () => accepted.states,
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
/** The actions. */
export const actionsOf = starter("slice-action", (w) => {
  const own = w.holds(ACTION_PACKAGE);
  return value(
    startActions({
      ...keepingOf(w),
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

/** The dates of actions, above all of them. */
export const datesOf = starter("slice-action-dates", (w) => {
  const own = w.holds(ACTION_DATES_PACKAGE);
  const { authority } = w;
  return value(
    startActionDates({
      ...{ store: own.store, ops: own.ops, record: own.record([]), scheduler: own.scheduler },
      ...{ work: own.work([ACTION_WORK]), items: own.items(ACTION_DATES_ITEMS) },
      ...{ actions: actionsOf(w), holds: holdsOf(w), contents: contentsOf(w) },
      ...{ determinations: determinationsOf(w), steps: stepsOf(w), norms: normsOf(w), calendar: calendarOf(w) },
      time: timeOf(w),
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
