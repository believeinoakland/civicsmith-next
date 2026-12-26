// Starting: what is registered with the record and the catalog, every op provided, and the handle made with the hold of
// `slice/projects`; and the slots, filled after it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { type EdgeKind, registerEdgeKind, registerFileReferences } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import {
  accountsRun,
  keepInterviewRun,
  recordClaimRun,
  shareNoteRun,
  tieToClaimRun,
  withdrawAccountRun,
} from "./accounts.ts";
import { flagsConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { EDGE_KINDS, type EdgeName } from "./edges.ts";
import { eyesOf } from "./eyes.ts";
import { flagsShown, lookAt } from "./flags.ts";
import { registerItems } from "./items.ts";
import { ifTheyLeaveRun } from "./leaving.ts";
import { milestonesRun, remindMeOfMilestoneRun, setMilestoneRun, takeOffMilestoneRun } from "./milestones.ts";
import { keepOwnWordsRun, ownWordsRun } from "./own-words.ts";
import { keepReportRun, reportsRun } from "./reports.ts";
import {
  changeSelectionRun,
  projectSkeletonRun,
  selectionHistoryRun,
  selectionRun,
  undoSelectionRun,
} from "./selection.ts";
import { Joining, State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startProjectJournal: typeof C.startProjectJournal = (start) => {
  const state = new State(start);
  const kinds: Partial<Record<EdgeName, EdgeKind>> = {};
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ...Object.entries(EDGE_KINDS).map(([name, meaning]) => {
      const register = (): Registered => {
        const kind = registerEdgeKind(start.record, name, meaning);
        if (kind.ok) kinds[name as EdgeName] = kind.value;
        return kind;
      };
      return ["kernel/record", register] as const;
    }),
    // A file holds members' words as they were written, withdrawn ones among them, with what every reader may not see:
    // so nobody is given one but by this package's own reads.
    ...D.PROJECT_JOURNAL_TYPES.map(
      ({ name }) => ["kernel/record", () => registerFileReferences(start.record, name, () => null)] as const,
    ),
    ["kernel/scheduler", () => registerConsumer(start.scheduler, flagsConsumer(state))],
    ["kernel/notice", () => registerItems(state)],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  state.keepKinds(kinds as Record<EdgeName, EdgeKind>);

  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.changeSelection, PARSE.changeSelection, changeSelectionRun),
    provide(D.undoSelection, PARSE.undoSelection, undoSelectionRun),
    provide(D.selection, PARSE.selection, selectionRun),
    provide(D.selectionHistory, PARSE.selectionHistory, selectionHistoryRun),
    provide(D.projectSkeleton, PARSE.projectSkeleton, projectSkeletonRun),
    provide(D.setMilestone, PARSE.setMilestone, setMilestoneRun),
    provide(D.takeOffMilestone, PARSE.takeOffMilestone, takeOffMilestoneRun),
    provide(D.remindMeOfMilestone, PARSE.remindMeOfMilestone, remindMeOfMilestoneRun),
    provide(D.milestones, PARSE.milestones, milestonesRun),
    provide(D.keepReport, PARSE.keepReport, keepReportRun),
    provide(D.reports, PARSE.reports, reportsRun),
    provide(D.keepInterview, PARSE.keepInterview, keepInterviewRun),
    provide(D.shareNote, PARSE.shareNote, shareNoteRun),
    provide(D.withdrawAccount, PARSE.withdrawAccount, withdrawAccountRun),
    provide(D.recordClaim, PARSE.recordClaim, recordClaimRun),
    provide(D.tieToClaim, PARSE.tieToClaim, tieToClaimRun),
    provide(D.accounts, PARSE.accounts, accountsRun),
    provide(D.keepOwnWords, PARSE.keepOwnWords, keepOwnWordsRun),
    provide(D.ownWords, PARSE.ownWords, ownWordsRun),
    provide(D.ifTheyLeave, PARSE.ifTheyLeave, ifTheyLeaveRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept({
    journal: state as object as C.ProjectJournal,
    joining: new Joining(state) as object as C.JournalForProjects,
  });
};

// ---- the slots ----

export const registerOwnWordsChecker: typeof C.registerOwnWordsChecker = (journal, checker) => {
  const state = State.of(journal);
  if (state.checker !== null) return refuse("slot_filled");
  state.checker = checker;
  return accept(true);
};
export const registerConfidential: typeof C.registerConfidential = (journal, reader) => {
  const state = State.of(journal);
  if (state.confidential !== null) return refuse("slot_filled");
  state.confidential = reader;
  return accept(true);
};

// ---- for `slice/projects` alone ----

export const journalFlags: typeof C.journalFlags = (hold, ctx, project, after, limit) => {
  const eyes = eyesOf(State.joining(hold), ctx, project);
  if (!eyes.ok)
    throw new TypeError(`project-journal: flags were asked for a call that may not read them (${eyes.code})`);
  return flagsShown(eyes.value, after, limit);
};
export const lookAtJournalFlag: typeof C.lookAtJournalFlag = (hold, ctx, project, on, note, seen) =>
  lookAt(State.joining(hold), ctx, project, on, note, seen);
