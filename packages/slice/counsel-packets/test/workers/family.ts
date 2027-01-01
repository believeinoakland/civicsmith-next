// The packages of actions, and `slice/filing-templates` and `slice/filings` above them, each started over `@civicsmith/world-actions`. Of the
// prepared cases only the package itself stands: nothing here prepares one, so what checks a case and copies it are empty handles.

import type { Id } from "@civicsmith/kernel-grammar";
import { ACTION_ITEMS, ACTION_PACKAGE, startActions } from "@civicsmith/slice-action";
import {
  ACTION_DATES_ITEMS,
  ACTION_DATES_PACKAGE,
  ACTION_WORK,
  startActionDates,
} from "@civicsmith/slice-action-dates";
import { ACTION_KEEPING_PACKAGE, ACTION_TYPES, startActionKeeping } from "@civicsmith/slice-action-keeping";
import { CASE_DRAFTS_PACKAGE, DRAFTING_WORK, startCaseDrafts } from "@civicsmith/slice-case-drafts";
import {
  CASE_PREPARATION_ITEMS,
  CASE_PREPARATION_PACKAGE,
  startCasePreparation,
} from "@civicsmith/slice-case-preparation";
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
import { starter, value, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { capturingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { sourcesOf } from "@civicsmith/world/intake-sources";
import { lettersOf } from "@civicsmith/world/letters";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { citingOf, inquiriesOf, openerOf, questionReadingOf } from "@civicsmith/world/slice-inquiry";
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
import { likeCasesOf } from "@civicsmith/world-stances/like-cases";

/** What every one of them is given alike. */
const alikeOf = (w: World) => ({
  determinations: determinationsOf(w),
  stances: stancesOf(w),
  contribute: w.authority.contribute,
  owners: w.authority.owners,
  joined: w.authority.joined,
  activeMember: w.authority.activeMember,
  counselMatter: w.authority.counselMatter,
  custody: () => ({ administrators: [], founder: null }),
  profiles: w.jurisdiction,
  jurisdiction: () => w.jurisdiction(),
  demandKinds: w.demandKinds,
  whole: w.whole,
  clock: w.clock,
  randomness: w.randomness,
});
const ownOf = (w: World, declaration: Parameters<World["holds"]>[0]) => {
  const { store, ops } = w.holds(declaration);
  return { store, ops } as never as { readonly store: never; readonly ops: typeof ops };
};

export const actionsOf = starter("slice-action", (w) => {
  const alike = alikeOf(w);
  const beneath = {
    ...{ successes: successesOf(w), steps: stepsOf(w) },
    ...{ entities: entitiesOf(w), organisations: organisationsOf(w) },
  };
  const { held, writing } = value(
    startActionKeeping({
      ...ownOf(w, ACTION_KEEPING_PACKAGE),
      ...alike,
      ...beneath,
      record: w.holds(ACTION_KEEPING_PACKAGE).record(ACTION_TYPES),
      obligations: obligationsOf(w),
      sources: sourcesOf(w),
      cases: casesOf(w),
      passagesRemoved: () => null,
    }),
  );
  const own = w.holds(ACTION_PACKAGE);
  return value(
    startActions({
      ...ownOf(w, ACTION_PACKAGE),
      ...alike,
      ...beneath,
      ...{ held, writing, record: own.record(), scheduler: own.scheduler, items: own.items(ACTION_ITEMS) },
      ...{ opener: openerOf(w, ACTION_PACKAGE.name), citing: citingOf(w), inquiries: inquiriesOf(w) },
      ...{ norms: normsOf(w), calendar: calendarOf(w), lastDeparture: () => null },
    }),
  );
});

/** The drafts of cases, whose reader of holds the holds themselves fill. */
const draftsOf = starter("slice-case-drafts", (w) => {
  const own = w.holds(CASE_DRAFTS_PACKAGE);
  return value(
    startCaseDrafts({
      ...ownOf(w, CASE_DRAFTS_PACKAGE),
      ...{ scheduler: own.scheduler, work: own.work([DRAFTING_WORK]), inquiries: inquiriesOf(w), bias: biasOf(w) },
      ...{ publication: publicationOf(w), contribute: w.authority.contribute, position: w.authority.position },
      ...{ projects: w.authority.everyProject, jurisdiction: w.jurisdiction },
      ...{ clock: w.clock, randomness: w.randomness },
    }),
  );
});
const preparingOf = starter("slice-case-preparation", (w) => {
  const own = w.holds(CASE_PREPARATION_PACKAGE);
  return value(
    startCasePreparation({
      ...ownOf(w, CASE_PREPARATION_PACKAGE),
      ...{ scheduler: own.scheduler, items: own.items(CASE_PREPARATION_ITEMS) },
      ...{ evidencing: {} as never, checking: {} as never, copies: {} as never },
      ...{ caseDrafts: draftsOf(w), publication: publicationOf(w) },
      ...{ citing: citingOf(w), away: ((member: string) => ({ away: member })) as never },
      ...{ contribute: w.authority.contribute, position: w.authority.position },
      ...{ activeMember: w.authority.activeMember, everyProject: w.authority.everyProject },
      ...{ owners: w.authority.owners, demandKinds: w.demandKinds, clock: w.clock, randomness: w.randomness },
    }),
  );
});

/** The litigation holds. Whether one stands over what is removed is still the world's own to say (`w.here.hold`). */
export const holdsOf = starter("slice-litigation-holds", (w) => {
  const own = w.holds(LITIGATION_HOLDS_PACKAGE);
  return value(
    startLitigationHolds({
      ...ownOf(w, LITIGATION_HOLDS_PACKAGE),
      ...alikeOf(w),
      ...{ record: own.record(), scheduler: own.scheduler, items: own.items(LITIGATION_HOLDS_ITEMS) },
      ...{ opener: openerOf(w, LITIGATION_HOLDS_PACKAGE.name), actions: actionsOf(w), docket: docketOf(w) },
      ...{ caseDrafts: draftsOf(w), preparing: preparingOf(w), cases: () => null, aloneIn: () => null },
    }),
  );
});

export const datesOf = starter("slice-action-dates", (w) => {
  const own = w.holds(ACTION_DATES_PACKAGE);
  return value(
    startActionDates({
      ...ownOf(w, ACTION_DATES_PACKAGE),
      ...alikeOf(w),
      ...{ record: own.record(), scheduler: own.scheduler, work: own.work([ACTION_WORK]) },
      ...{ items: own.items(ACTION_DATES_ITEMS), actions: actionsOf(w), holds: holdsOf(w), steps: stepsOf(w) },
      ...{ norms: normsOf(w), calendar: calendarOf(w), entities: entitiesOf(w), obligations: obligationsOf(w) },
      ...{ time: timeOf(w), contents: contentsOf(w) },
    }),
  );
});

/** What a project declares to be at stake for the team, which a test changes at any moment. */
export const stakesOf = starter("the stakes of projects", (): Map<Id<string>, string> => new Map());

const templatesOf = starter("slice-filing-templates", (w) => {
  const own = w.holds(FILING_TEMPLATES_PACKAGE);
  return value(
    startFilingTemplates({
      ...ownOf(w, FILING_TEMPLATES_PACKAGE),
      ...{ record: own.record(FILING_TEMPLATES_TYPES), actions: actionsOf(w), profiles: w.jurisdiction },
      ...{ contribute: w.authority.contribute, jurisdiction: () => w.jurisdiction() },
      ...{ whole: w.whole, clock: w.clock, randomness: w.randomness },
    }),
  );
});

/** What the record gives for a letter and a packet alike. */
export const factsOf = starter("slice-filing-facts", (w) => {
  const own = w.holds(FILING_FACTS_PACKAGE);
  const stakes = stakesOf(w);
  return startFilingFacts({
    ...{ likeCases: likeCasesOf(w), ops: own.ops, record: own.record([]), ...alikeOf(w) },
    ...{ actions: actionsOf(w), dates: datesOf(w), inquiries: inquiriesOf(w), reading: questionReadingOf(w) },
    ...{ publication: publicationOf(w), importing: importingOf(w), publicRead: publicReadOf(w) },
    ...{ capturing: capturingOf(w), texts: textKeepingOf(w), contents: contentsOf(w) },
    ...{ norms: normsOf(w), time: timeOf(w), analysis: analysisOf(w), obligations: obligationsOf(w) },
    ...{ entities: entitiesOf(w), organisations: organisationsOf(w) },
    stake: (project) => {
      const says = stakes.get(project);
      return w.here.projects.has(project) ? ({ stake: says ?? null, since: null } as never) : null;
    },
    ...{ cover: w.authority.cover, effects: breachEffectsOf(w), answers: answersOf(w) },
  });
});
export const filingsOf = starter("slice-filings", (w) => {
  const own = w.holds(FILINGS_PACKAGE);
  // Which documents are letters sent is a test's to say, and not read of any text sent.
  lettersOf(w);
  return value(
    startFilings({
      facts: factsOf(w),
      ...ownOf(w, FILINGS_PACKAGE),
      ...alikeOf(w),
      ...{ record: own.record(FILINGS_TYPES), work: own.work([FILINGS_WORK]), items: own.items(FILINGS_ITEMS) },
      ...{ scheduler: own.scheduler, withholding: withholdingOf(w), templates: templatesOf(w) },
      ...{ actions: actionsOf(w), dates: datesOf(w), holds: holdsOf(w), inquiries: inquiriesOf(w) },
      ...{
        importing: importingOf(w),
        publicRead: publicReadOf(w),
        capturing: capturingOf(w),
        texts: textKeepingOf(w),
        contents: contentsOf(w),
      },
      ...{ norms: normsOf(w), time: timeOf(w), entities: entitiesOf(w), organisations: organisationsOf(w) },
      ...{ ownMatter: w.authority.ownMatter, cover: w.authority.cover },
    }),
  );
});
