// What a plan reads of the packages of actions, and of those above them, started once for a world over what
// `tools/world-actions` starts beneath them.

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
import { ESCALATION_ITEMS, ESCALATION_PACKAGE, ESCALATION_TYPES, startEscalation } from "@civicsmith/slice-escalation";
import { FILING_FACTS_PACKAGE, startFilingFacts } from "@civicsmith/slice-filing-facts";
import {
  FILING_TEMPLATES_PACKAGE,
  FILING_TEMPLATES_TYPES,
  startFilingTemplates,
} from "@civicsmith/slice-filing-templates";
import { FILINGS_ITEMS, FILINGS_PACKAGE, FILINGS_TYPES, FILINGS_WORK, startFilings } from "@civicsmith/slice-filings";
import {
  LITIGATION_HOLDS_ITEMS,
  LITIGATION_HOLDS_PACKAGE,
  startLitigationHolds,
} from "@civicsmith/slice-litigation-holds";
import {
  PROJECT_JOURNAL_ITEMS,
  PROJECT_JOURNAL_PACKAGE,
  PROJECT_JOURNAL_TYPES,
  startProjectJournal,
} from "@civicsmith/slice-project-journal";
import { registerOwnActs } from "@civicsmith/slice-success-records";
import { registerTriggerSource } from "@civicsmith/substrate-obligations";
import { actor, at, START, starter, value, type World } from "@civicsmith/world";
import { acquiringOf, interpretingOf, textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { captureFamilyOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { lettersOf } from "@civicsmith/world/letters";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { citingOf, inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
import { looksOf } from "@civicsmith/world/slice-looks";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { casesOf } from "@civicsmith/world/stated-cases";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { calendarOf } from "@civicsmith/world/substrate-calendar";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { organisationsOf } from "@civicsmith/world/substrate-organisations";
import { normsOf } from "@civicsmith/world/substrate-policies";
import { timeOf } from "@civicsmith/world/substrate-time";
import {
  breachEffectsOf,
  determinationsOf,
  docketOf,
  importingOf,
  stancesOf,
  stepsOf,
  successesOf,
} from "@civicsmith/world-actions";
import { answersOf } from "@civicsmith/world-determinations";
import { publicReadOf } from "@civicsmith/world-drafts";
import { startFollowingFamily } from "@civicsmith/world-following";
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";
import { startStandingActsFamily } from "@civicsmith/world-standing-acts";

/** A handle of a package this world doesn't start yet: whoever asks anything of it is told so. */
export const absent = <T>(what: string): T =>
  new Proxy({}, { get: () => assertAbsent(what), has: () => assertAbsent(what) }) as T;
const assertAbsent = (what: string): never => {
  throw new Error(`this world starts no ${what}`);
};

/** The held actions, by whose writing a test states what an act of `slice/action` would. */
export const keepingOf = starter("slice-action-keeping", (w) => {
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
      passagesRemoved: () => null,
      sources: sourcesOf(w),
      cases: casesOf(w),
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

const templatesOf = starter("slice-filing-templates", (w) => {
  const own = w.holds(FILING_TEMPLATES_PACKAGE);
  return value(
    startFilingTemplates({
      ...{ store: own.store, ops: own.ops, record: own.record(FILING_TEMPLATES_TYPES), actions: actionsOf(w) },
      ...{ profiles: () => w.jurisdiction(), contribute: w.authority.contribute },
      ...{ jurisdiction: () => w.jurisdiction() as never, whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
});
/** The words the team sends. */
/** What the record gives for a letter, beneath the letters. */
const factsOf = starter("slice-filing-facts", (w) => {
  const own = w.holds(FILING_FACTS_PACKAGE);
  const { authority } = w;
  return startFilingFacts({
    ops: own.ops,
    record: own.record([]),
    actions: actionsOf(w),
    dates: datesOf(w),
    determinations: determinationsOf(w),
    answers: answersOf(w),
    effects: breachEffectsOf(w),
    stances: stancesOf(w),
    inquiries: inquiriesOf(w),
    reading: questionReadingOf(w),
    publication: publicationOf(w),
    importing: importingOf(w),
    publicRead: publicReadOf(w),
    capturing: captureFamilyOf(w).capturing,
    texts: textKeepingOf(w),
    contents: contentsOf(w),
    norms: normsOf(w),
    time: timeOf(w),
    analysis: analysisOf(w),
    likeCases: likeCasesOf(w),
    obligations: obligationsOf(w),
    entities: entitiesOf(w),
    organisations: organisationsOf(w),
    profiles: () => w.jurisdiction(),
    contribute: authority.contribute,
    stake: () => ({ stake: null, since: null }),
    cover: authority.cover as never,
    jurisdiction: () => w.jurisdiction() as never,
    whole: w.whole,
    clock: w.clock,
  });
});
export const filingsOf = starter("slice-filings", (w) => {
  const own = w.holds(FILINGS_PACKAGE);
  const { authority } = w;
  const { capturing, withholding } = captureFamilyOf(w);
  const filings = value(
    startFilings({
      facts: factsOf(w),
      store: own.store,
      ops: own.ops,
      record: own.record(FILINGS_TYPES),
      scheduler: own.scheduler,
      work: own.work([FILINGS_WORK]),
      items: own.items(FILINGS_ITEMS),
      templates: templatesOf(w),
      actions: actionsOf(w),
      dates: datesOf(w),
      holds: holdsOf(w),
      determinations: determinationsOf(w),
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      importing: importingOf(w),
      publicRead: publicReadOf(w),
      capturing,
      withholding,
      texts: textKeepingOf(w),
      contents: contentsOf(w),
      norms: normsOf(w),
      time: timeOf(w),
      entities: entitiesOf(w),
      organisations: organisationsOf(w),
      profiles: () => w.jurisdiction(),
      contribute: authority.contribute,
      ownMatter: authority.ownMatter,
      cover: authority.cover as never,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction() as never,
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  // No case here sends a letter by a filing: which documents are letters that stay is said by hand.
  lettersOf(w);
  return filings;
});

const ZONE = () => "America/Los_Angeles";
/** What fetches by itself and what members follow, over what the world captures: no test here follows anything. */
const standingOf = starter("slice-operations", (w) =>
  startStandingActsFamily({
    ...heldIn(w),
    capture: captureFamilyOf(w),
    acquisition: { text: textKeepingOf(w), interpreting: interpretingOf(w) },
    ...{ fetching: fetchingOf(w), safety: safetyOf(w), provenance: provenanceOf(w), looks: looksOf(w) },
    ...{ contribute: w.authority.contribute, position: w.authority.position, owners: w.authority.owners },
    ...{ custody: administered, activeMember: w.authority.activeMember, demandKnown: w.demandKnown },
    ...{ zone: ZONE, clock: w.clock },
  }),
);
const heldIn = (w: World) =>
  ({
    holds: (of: Declared) => w.holds(of),
    recordOf: (of: Declared, bundles: never) => w.holds(of).record(bundles),
    workOf: (of: Declared, kinds: never) => w.holds(of).work(kinds),
    itemsOf: (of: Declared, kinds: never) => w.holds(of).items(kinds),
  }) as unknown as Pick<
    Parameters<typeof startFollowingFamily>[0] & Parameters<typeof startStandingActsFamily>[0],
    "holds" | "recordOf" | "workOf" | "itemsOf"
  >;
type Declared = Parameters<World["holds"]>[0];
export const watchesOf = starter("slice-watches", (w) => {
  const { authority } = w;
  return startFollowingFamily({
    ...heldIn(w),
    capture: captureFamilyOf(w),
    acquisition: { text: textKeepingOf(w), acquiring: acquiringOf(w) },
    standingActs: standingOf(w),
    ...{ fetching: fetchingOf(w), safety: safetyOf(w), provenance: provenanceOf(w), looks: looksOf(w) },
    ...{ entities: entitiesOf(w), time: timeOf(w), calendar: calendarOf(w), norms: normsOf(w) },
    ...{ obligations: obligationsOf(w), view: () => w.jurisdiction().view as never, zone: ZONE },
    ...{ contribute: authority.contribute, position: authority.position, joined: authority.joined },
    ...{ owners: authority.owners, activeProject: authority.activeProject, custody: administered },
    ...{ activeMember: authority.activeMember, demandKnown: w.demandKnown, hidden: authority.hidden },
    ...{ everyProject: authority.everyProject, whole: w.whole, clock: w.clock, randomness: w.randomness },
  }).watches;
});
/** The journal of a project, for its milestones alone: nothing is found, understood or set running by it here. */
export const journalOf = starter("slice-project-journal", (w) => {
  const own = w.holds(PROJECT_JOURNAL_PACKAGE);
  const { authority } = w;
  return value(
    startProjectJournal({
      ...{ store: own.store as never, ops: own.ops, scheduler: own.scheduler },
      record: own.record(PROJECT_JOURNAL_TYPES),
      items: own.items(PROJECT_JOURNAL_ITEMS),
      ...{ stances: stancesOf(w), inquiries: inquiriesOf(w), steps: stepsOf(w), contents: contentsOf(w) },
      ...{ understanding: absent("slice/understanding"), finding: absent("slice/find"), acts: standingOf(w).acts },
      ...{ entities: entitiesOf(w), contribute: authority.contribute, joined: authority.joined },
      joinedSince: (project, member) => (authority.joined(project, member) ? at(START) : null),
      lastJoined: () => at(START),
      ...{ owners: authority.owners, activeMember: authority.activeMember, ownMatter: authority.ownMatter },
      ...{ everyProject: authority.everyProject, jurisdiction: w.jurisdiction, clock: w.clock },
      ...{ randomness: w.randomness, whole: w.whole },
    }),
  );
});

/** The pressing of a breach. */
export const escalationsOf = starter("slice-escalation", (w) => {
  const own = w.holds(ESCALATION_PACKAGE);
  const { authority } = w;
  return value(
    startEscalation({
      store: own.store,
      ops: own.ops,
      record: own.record(ESCALATION_TYPES),
      items: own.items(ESCALATION_ITEMS),
      stances: stancesOf(w),
      actions: actionsOf(w),
      dates: datesOf(w),
      effects: breachEffectsOf(w),
      determinations: determinationsOf(w),
      organisations: organisationsOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      profiles: () => w.jurisdiction(),
      contribute: authority.contribute,
      joined: authority.joined,
      owners: authority.owners,
      counselMatter: authority.counselMatter,
      demandKinds: w.demandKinds,
      jurisdiction: () => w.jurisdiction(),
      whole: w.whole,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});
