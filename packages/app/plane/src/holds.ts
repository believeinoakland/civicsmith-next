// What litigation holds are given of the packages around them: which cases a call may see, and each package's feed of
// what it removed while a hold stood.
import { expungedUnderHold as inboxExpungedUnderHold } from "@civicsmith/intake-inbox";
import { readingWordsExpungedUnderHold } from "@civicsmith/intake-interpretation";
import { suggestedWordsExpungedUnderHold } from "@civicsmith/intake-review";
import { detailsExpungedUnderHold } from "@civicsmith/intake-sources";
import { expungedUnderHold as documentsExpungedUnderHold } from "@civicsmith/intake-withholding";
import { authorityWordsExpungedUnderHold, type EveryProjectReader } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { memberWordsExpungedUnderHold } from "@civicsmith/kernel-members";
import type { Actor } from "@civicsmith/kernel-store";
import { type Actions, actionsExpungedUnderHold } from "@civicsmith/slice-action";
import { type ActionDates, datesExpungedUnderHold } from "@civicsmith/slice-action-dates";
import { aspirationsExpungedUnderHold } from "@civicsmith/slice-aspirations";
import { type Assistant, assistantExpungedUnderHold } from "@civicsmith/slice-assistant";
import { checksExpungedUnderHold } from "@civicsmith/slice-case-checks";
import { draftingWordsExpungedUnderHold } from "@civicsmith/slice-case-drafts";
import { evidenceExpungedUnderHold } from "@civicsmith/slice-case-evidence";
import { type Preparing, preparationsExpungedUnderHold, preparedCaseSeen } from "@civicsmith/slice-case-preparation";
import { questionsExpungedUnderHold } from "@civicsmith/slice-citing";
import { observationsExpungedUnderHold } from "@civicsmith/slice-content";
import { contradictionsExpungedUnderHold } from "@civicsmith/slice-contradiction";
import { type CounselPackets, packetsExpungedUnderHold } from "@civicsmith/slice-counsel-packets";
import { comparisonWordsExpungedUnderHold, determinationsExpungedUnderHold } from "@civicsmith/slice-determinations";
import { docketExpungedUnderHold } from "@civicsmith/slice-docket";
import { docketInboxExpungedUnderHold } from "@civicsmith/slice-docket-inbox";
import { signingExpungedUnderHold } from "@civicsmith/slice-docket-signing";
import { type Escalations, escalationsExpungedUnderHold } from "@civicsmith/slice-escalation";
import { type Filings, filingsExpungedUnderHold } from "@civicsmith/slice-filings";
import { followWordsExpungedUnderHold } from "@civicsmith/slice-following";
import { guideWordsExpungedUnderHold } from "@civicsmith/slice-guides";
import { importsExpungedUnderHold } from "@civicsmith/slice-import";
import { entriesExpungedUnderHold } from "@civicsmith/slice-import-arrivals";
import { appliedExpungedUnderHold } from "@civicsmith/slice-import-lens";
import type { CaseReader, RemovedUnderHold, RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import { wordsExpungedUnderHold } from "@civicsmith/slice-looks";
import {
  optionWordsExpungedUnderHold,
  type PlanReplies,
  proposalsExpungedUnderHold,
} from "@civicsmith/slice-plan-replies";
import { type Plans, plansExpungedUnderHold, proposedWordsExpungedUnderHold } from "@civicsmith/slice-plans";
import { journalExpungedUnderHold } from "@civicsmith/slice-project-journal";
import { projectsExpungedUnderHold } from "@civicsmith/slice-project-stances";
import { projectWorkExpungedUnderHold } from "@civicsmith/slice-projects";
import type { PublishedPosition } from "@civicsmith/slice-public-docket";
import { type Publication, publishedCases, publishedRemovedUnderHold } from "@civicsmith/slice-publication";
import { raisedWordsExpungedUnderHold } from "@civicsmith/slice-question-keeping";
import { reevaluationExpungedUnderHold } from "@civicsmith/slice-reevaluation";
import { registerProposalsExpungedUnderHold, registerWordsExpungedUnderHold } from "@civicsmith/slice-register-imports";
import { rowsRemovedUnderHold } from "@civicsmith/slice-registers";
import { draftsExpungedUnderHold } from "@civicsmith/slice-review-copies";
import { standingWordsExpungedUnderHold } from "@civicsmith/slice-standing-acts";
import { stepsExpungedUnderHold } from "@civicsmith/slice-steps";
import { successesExpungedUnderHold } from "@civicsmith/slice-success-records";
import { proposedWordsExpungedUnderHold as standingProposalsExpungedUnderHold } from "@civicsmith/slice-sweeps";
import { understandingExpungedUnderHold } from "@civicsmith/slice-understanding";
import { notesExpungedUnderHold } from "@civicsmith/slice-watches";
import { scriptWordsExpungedUnderHold } from "@civicsmith/slice-wizard-scripts";
import { analysisExpungedUnderHold } from "@civicsmith/substrate-analysis";
import { analysisProposalsExpungedUnderHold } from "@civicsmith/substrate-analysis-proposals";
import { calendarExpungedUnderHold } from "@civicsmith/substrate-calendar";
import { contractsExpungedUnderHold } from "@civicsmith/substrate-contracts";
import { datasetsExpungedUnderHold } from "@civicsmith/substrate-datasets";
import { entitiesExpungedUnderHold } from "@civicsmith/substrate-entities";
import { judgmentsExpungedUnderHold } from "@civicsmith/substrate-judgments";
import { moneyExpungedUnderHold } from "@civicsmith/substrate-money";
import { moneySumsExpungedUnderHold } from "@civicsmith/substrate-money-sums";
import { bindingsExpungedUnderHold } from "@civicsmith/substrate-norm-binding";
import { normsExpungedUnderHold } from "@civicsmith/substrate-norms";
import { obligationsExpungedUnderHold } from "@civicsmith/substrate-obligations";
import { officeActsExpungedUnderHold } from "@civicsmith/substrate-office-acts";
import { linesExpungedUnderHold } from "@civicsmith/substrate-organisations";
import { peopleExpungedUnderHold } from "@civicsmith/substrate-people";
import { tiesExpungedUnderHold } from "@civicsmith/substrate-ties";
import { timeExpungedUnderHold } from "@civicsmith/substrate-time";

// ---- the cases ----

const CASES = 200;
/** A published case is the whole team's to see; one only prepared, its project's. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const casesOf =
  (publication: Publication, preparing: Preparing): CaseReader =>
  (ctx, project, id) => {
    if (typeof project !== "string" || typeof id !== "string") return null;
    const of = project as Id<string>;
    for (let after: Parameters<typeof publishedCases>[2] = null; ; ) {
      const { items, next } = publishedCases(publication, of, after, CASES);
      const found = items.find((one) => one.case === id);
      if (found !== undefined) return { case: found.case, project: of };
      if (next === null) return preparedCaseSeen(preparing, ctx, project, id);
      after = next;
    }
  };

// ---- what was removed under a hold ----

/** One line of a package's feed. What the hold was asked of is there as `over`, or is said by whoever reads the feed. */
type Line<P extends string | number> = {
  readonly position: P;
  readonly over?: Id<string> | null;
  readonly project?: Id<string> | null;
  readonly ground: RemovedUnderHold["ground"];
  readonly by: Actor | null;
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
};
/** A package's feed, as its contract offers it. */
type Feed<H, P extends string | number, L extends Line<P>> = (
  handle: H,
  after: P | null,
  limit: number,
) => { readonly expunged: readonly L[] } | { readonly removed: readonly L[] };

/** A feed read by its own position, which is kept as text; `over` says of a line what the hold was asked of. */
export const source =
  <H, P extends string | number, L extends Line<P>>(
    read: Feed<H, P, L>,
    handle: H,
    over: (line: L) => Id<string> | null = (line) => line.over ?? null,
  ): RemovedUnderHoldSource =>
  (after, limit) => {
    const found = read(handle, after === null ? null : (JSON.parse(after) as P), limit);
    const lines = "expunged" in found ? found.expunged : found.removed;
    const last = lines.at(-1);
    return {
      removed: lines.map((line) => ({
        over: over(line),
        project: line.project ?? null,
        ground: line.ground,
        by: line.by,
        at: line.at,
        hold: line.hold,
      })),
      next: last === undefined ? after : JSON.stringify(last.position),
    };
  };

/** Two feeds of one package as one, the second after the first: both positions together are the position. One kept from
 *  when the first stood alone is that one's. */
const both =
  (first: RemovedUnderHoldSource, second: RemovedUnderHoldSource): RemovedUnderHoldSource =>
  (after, limit) => {
    const kept: unknown = after === null ? [null, null] : JSON.parse(after);
    const [from, since]: readonly (string | null)[] = Array.isArray(kept) ? kept : [after, null];
    const one = first(from ?? null, limit);
    const left = limit - one.removed.length;
    const other = left > 0 ? second(since ?? null, left) : { removed: [], next: since ?? null };
    const removed = [...one.removed, ...other.removed];
    return { removed, next: removed.length === 0 ? after : JSON.stringify([one.next, other.next]) };
  };

/** The same of a package that keeps its feed by project: every project is gone through, each by a position of its own,
 *  and all of them together are the position. */
const byProject =
  <H, P extends string | number, L extends Line<P>>(
    read: (handle: H, project: Id<string>, after: P | null, limit: number) => { readonly expunged: readonly L[] },
    handle: H,
    projects: EveryProjectReader,
  ): RemovedUnderHoldSource =>
  (after, limit) => {
    const at: Record<string, string> = after === null ? {} : JSON.parse(after);
    const removed: RemovedUnderHold[] = [];
    for (const project of projects()) {
      if (removed.length >= limit) break;
      const feed = source((of: H, from: P | null, most: number) => read(of, project, from, most), handle);
      const one = feed(at[project] ?? null, limit - removed.length);
      removed.push(...one.removed.map((line) => ({ ...line, project })));
      if (one.next !== null) at[project] = one.next;
    }
    return { removed, next: removed.length === 0 ? after : JSON.stringify(at) };
  };
/** `slice/import` tells when of a line by another name than the rest, and what of by `at`. */
const importsRemoved = (...asked: Parameters<typeof importsExpungedUnderHold>) => ({
  expunged: importsExpungedUnderHold(...asked).expunged.map(({ when, ...line }) => ({ ...line, at: when })),
});

/** What was published names a deletion by the key that signed it, and is asked of no one thing. */
const publishedSource =
  (publication: Publication): RemovedUnderHoldSource =>
  (after, limit) => {
    const { removed, next } = publishedRemovedUnderHold(publication, after as PublishedPosition | null, limit);
    return {
      removed: removed.map(({ project, ground, by, at, hold }) => ({ over: null, project, ground, by, at, hold })),
      next: next ?? after,
    };
  };

type First<F> = F extends (first: infer A, ...rest: never[]) => unknown ? A : never;
export type HoldFeedsGiven = {
  readonly members: First<typeof memberWordsExpungedUnderHold>;
  readonly authority: First<typeof authorityWordsExpungedUnderHold>;
  readonly projects: EveryProjectReader;
  readonly looks: First<typeof wordsExpungedUnderHold>;
  readonly withholding: First<typeof documentsExpungedUnderHold>;
  readonly reviewing: First<typeof suggestedWordsExpungedUnderHold>;
  readonly interpreting: First<typeof readingWordsExpungedUnderHold>;
  readonly inbox: First<typeof inboxExpungedUnderHold>;
  readonly sources: First<typeof detailsExpungedUnderHold>;
  readonly calendar: First<typeof calendarExpungedUnderHold>;
  readonly contracts: First<typeof contractsExpungedUnderHold>;
  readonly entities: First<typeof entitiesExpungedUnderHold>;
  readonly judgments: First<typeof judgmentsExpungedUnderHold>;
  readonly money: First<typeof moneyExpungedUnderHold>;
  readonly norms: First<typeof normsExpungedUnderHold>;
  readonly organisations: First<typeof linesExpungedUnderHold>;
  readonly people: First<typeof peopleExpungedUnderHold>;
  readonly ties: First<typeof tiesExpungedUnderHold>;
  readonly time: First<typeof timeExpungedUnderHold>;
  readonly bindings: First<typeof bindingsExpungedUnderHold>;
  readonly obligations: First<typeof obligationsExpungedUnderHold>;
  readonly officeActs: First<typeof officeActsExpungedUnderHold>;
  readonly moneySums: First<typeof moneySumsExpungedUnderHold>;
  readonly datasets: First<typeof datasetsExpungedUnderHold>;
  readonly analysis: First<typeof analysisExpungedUnderHold>;
  readonly analysisProposals: First<typeof analysisProposalsExpungedUnderHold>;
  readonly contents: First<typeof observationsExpungedUnderHold>;
  readonly held: First<typeof raisedWordsExpungedUnderHold>;
  readonly citing: First<typeof questionsExpungedUnderHold>;
  readonly publication: Publication;
  readonly contradictions: First<typeof contradictionsExpungedUnderHold>;
  readonly steps: First<typeof stepsExpungedUnderHold>;
  readonly understanding: First<typeof understandingExpungedUnderHold>;
  readonly aspiring: First<typeof aspirationsExpungedUnderHold>;
  readonly acts: First<typeof standingWordsExpungedUnderHold>;
  readonly sweeping: First<typeof standingProposalsExpungedUnderHold>;
  readonly following: First<typeof followWordsExpungedUnderHold>;
  readonly watches: First<typeof notesExpungedUnderHold>;
  readonly registers: First<typeof rowsRemovedUnderHold>;
  readonly registerImports: First<typeof registerWordsExpungedUnderHold>;
  readonly importing: First<typeof importsExpungedUnderHold>;
  readonly lens: First<typeof appliedExpungedUnderHold>;
  readonly arrivals: First<typeof entriesExpungedUnderHold>;
  readonly docket: First<typeof docketExpungedUnderHold>;
  readonly docketInbox: First<typeof docketInboxExpungedUnderHold>;
  readonly signing: First<typeof signingExpungedUnderHold>;
  readonly reevaluating: First<typeof reevaluationExpungedUnderHold>;
  readonly stances: First<typeof projectsExpungedUnderHold>;
  readonly pursued: First<typeof projectWorkExpungedUnderHold>;
  readonly determining: First<typeof determinationsExpungedUnderHold>;
  readonly successes: First<typeof successesExpungedUnderHold>;
  readonly drafts: First<typeof draftingWordsExpungedUnderHold>;
  readonly copies: First<typeof draftsExpungedUnderHold>;
  readonly evidencing: First<typeof evidenceExpungedUnderHold>;
  readonly checking: First<typeof checksExpungedUnderHold>;
  readonly preparing: Preparing;
  readonly journal: First<typeof journalExpungedUnderHold>;
  readonly guides: First<typeof guideWordsExpungedUnderHold>;
  readonly scripts: First<typeof scriptWordsExpungedUnderHold>;
  readonly actions: Actions;
  readonly escalations: Escalations;
  readonly dates: ActionDates;
  readonly filings: Filings;
  readonly packets: CounselPackets;
  readonly plans: Plans;
  readonly planReplies: PlanReplies;
  readonly assistant: Assistant;
};

/** Every package's feed, by its name. Where a line doesn't say what the hold was asked of, it is said here, or `null`:
 *  of what is asked of the whole store, of a register's words, and of what was published, which is asked of no one
 *  thing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const holdFeeds = (given: HoldFeedsGiven): Readonly<Record<string, RemovedUnderHoldSource>> => ({
  "kernel/members": source(memberWordsExpungedUnderHold, given.members),
  "kernel/authority": source(authorityWordsExpungedUnderHold, given.authority, ({ project }) => project),
  "slice/looks": source(wordsExpungedUnderHold, given.looks),
  "intake/withholding": source(documentsExpungedUnderHold, given.withholding, ({ document }) => document),
  "intake/review": source(suggestedWordsExpungedUnderHold, given.reviewing),
  "intake/interpretation": source(readingWordsExpungedUnderHold, given.interpreting),
  "intake/inbox": source(inboxExpungedUnderHold, given.inbox),
  "intake/sources": source(detailsExpungedUnderHold, given.sources),
  "substrate/calendar": source(calendarExpungedUnderHold, given.calendar),
  "substrate/contracts": source(contractsExpungedUnderHold, given.contracts),
  "substrate/entities": source(entitiesExpungedUnderHold, given.entities),
  "substrate/judgments": source(judgmentsExpungedUnderHold, given.judgments),
  "substrate/money": source(moneyExpungedUnderHold, given.money),
  "substrate/norms": source(normsExpungedUnderHold, given.norms),
  "substrate/organisations": source(linesExpungedUnderHold, given.organisations),
  "substrate/people": source(peopleExpungedUnderHold, given.people),
  "substrate/ties": source(tiesExpungedUnderHold, given.ties),
  "substrate/time": source(timeExpungedUnderHold, given.time),
  "substrate/norm-binding": source(bindingsExpungedUnderHold, given.bindings),
  "substrate/obligations": source(obligationsExpungedUnderHold, given.obligations),
  "substrate/office-acts": source(officeActsExpungedUnderHold, given.officeActs),
  "substrate/money-sums": source(moneySumsExpungedUnderHold, given.moneySums),
  "substrate/datasets": source(datasetsExpungedUnderHold, given.datasets),
  "substrate/analysis": source(analysisExpungedUnderHold, given.analysis),
  "substrate/analysis-proposals": source(analysisProposalsExpungedUnderHold, given.analysisProposals),
  "slice/content": source(observationsExpungedUnderHold, given.contents, ({ observation }) => observation),
  "slice/question-keeping": source(raisedWordsExpungedUnderHold, given.held),
  "slice/citing": source(questionsExpungedUnderHold, given.citing),
  "slice/publication": publishedSource(given.publication),
  "slice/contradiction": source(contradictionsExpungedUnderHold, given.contradictions),
  "slice/steps": source(stepsExpungedUnderHold, given.steps),
  "slice/understanding": source(understandingExpungedUnderHold, given.understanding),
  "slice/aspirations": source(aspirationsExpungedUnderHold, given.aspiring),
  "slice/standing-acts": source(standingWordsExpungedUnderHold, given.acts),
  "slice/sweeps": source(standingProposalsExpungedUnderHold, given.sweeping),
  "slice/following": source(followWordsExpungedUnderHold, given.following),
  "slice/watches": source(notesExpungedUnderHold, given.watches),
  "slice/registers": source(rowsRemovedUnderHold, given.registers),
  "slice/register-imports": both(
    source(registerWordsExpungedUnderHold, given.registerImports),
    source(registerProposalsExpungedUnderHold, given.registerImports),
  ),
  "slice/import": source(importsRemoved, given.importing),
  "slice/import-lens": source(appliedExpungedUnderHold, given.lens),
  "slice/import-arrivals": source(entriesExpungedUnderHold, given.arrivals),
  "slice/docket": source(docketExpungedUnderHold, given.docket),
  "slice/docket-inbox": source(docketInboxExpungedUnderHold, given.docketInbox),
  "slice/docket-signing": source(signingExpungedUnderHold, given.signing),
  "slice/reevaluation": source(reevaluationExpungedUnderHold, given.reevaluating),
  "slice/project-stances": byProject(projectsExpungedUnderHold, given.stances, given.projects),
  "slice/projects": byProject(projectWorkExpungedUnderHold, given.pursued, given.projects),
  "slice/determinations": both(
    source(determinationsExpungedUnderHold, given.determining),
    source(comparisonWordsExpungedUnderHold, given.determining),
  ),
  "slice/success-records": source(successesExpungedUnderHold, given.successes),
  "slice/case-drafts": byProject(draftingWordsExpungedUnderHold, given.drafts, given.projects),
  "slice/review-copies": byProject(draftsExpungedUnderHold, given.copies, given.projects),
  "slice/case-evidence": byProject(evidenceExpungedUnderHold, given.evidencing, given.projects),
  "slice/case-checks": byProject(checksExpungedUnderHold, given.checking, given.projects),
  "slice/case-preparation": byProject(preparationsExpungedUnderHold, given.preparing, given.projects),
  "slice/project-journal": byProject(journalExpungedUnderHold, given.journal, given.projects),
  "slice/guides": source(guideWordsExpungedUnderHold, given.guides),
  "slice/wizard-scripts": source(scriptWordsExpungedUnderHold, given.scripts),
  "slice/action-keeping": (after, most) => actionsExpungedUnderHold(given.actions, after, most),
  "slice/escalation": (after, most) => escalationsExpungedUnderHold(given.escalations, after, most),
  "slice/action-dates": (after, most) => datesExpungedUnderHold(given.dates, after, most),
  "slice/filings": (after, most) => filingsExpungedUnderHold(given.filings, after, most),
  "slice/counsel-packets": (after, most) => packetsExpungedUnderHold(given.packets, after, most),
  "slice/plans": both(
    (after, most) => plansExpungedUnderHold(given.plans, after, most),
    source(proposedWordsExpungedUnderHold, given.plans),
  ),
  "slice/plan-replies": both(
    (after, most) => proposalsExpungedUnderHold(given.planReplies, after, most),
    source(optionWordsExpungedUnderHold, given.planReplies),
  ),
  "slice/assistant": (after, most) => assistantExpungedUnderHold(given.assistant, after, most),
});
