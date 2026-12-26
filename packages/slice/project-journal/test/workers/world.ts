// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. Find is
// started here by hand, since `tools/world` stands in for its index.
import type { View } from "@civicsmith/found-jurisdictions";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { openProjector } from "@civicsmith/kernel-record";
import { FIND_PACKAGE, startFind } from "@civicsmith/slice-find";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { at, world as begin, type Given, START, starter, value, type World } from "@civicsmith/world";
import { acquiringOf, interpretingOf, textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { capturingOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { stancesOf } from "@civicsmith/world-stances";
import { stepsOf } from "@civicsmith/world-stances/reevaluating";
import { PROJECT_JOURNAL_PACKAGE, PROJECT_JOURNAL_TYPES, startProjectJournal } from "../../contract.ts";

const findingOf = starter("slice-find", (w) => {
  const own = w.holds(FIND_PACKAGE);
  const scopes = ["corpus", "meaning", "project"] as const;
  return value(
    startFind({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      projector: value(openProjector(w.recordKernel, FIND_PACKAGE.name, scopes)),
      scopes,
      everyProject: w.authority.everyProject,
      dimensions: everyDimension(w),
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      withholding: withholdingOf(w),
      provenance: provenanceOf(w),
      text: textKeepingOf(w),
      interpreting: interpretingOf(w),
      acquiring: acquiringOf(w),
      contents: contentsOf(w),
      entities: entitiesOf(w),
      jurisdiction: w.jurisdiction,
      view: (): View => w.jurisdiction().view,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

const started = starter("slice-project-journal", (w) => {
  const own = w.holds(PROJECT_JOURNAL_PACKAGE);
  const { authority } = w;
  /** Since when a member is in a project, where they left it once and came back; everybody else since the start. */
  const back = new Map<string, Instant>();
  const made = value(
    startProjectJournal({
      store: own.store,
      ops: own.ops,
      record: own.record(PROJECT_JOURNAL_TYPES),
      items: null as never,
      stances: stancesOf(w),
      inquiries: inquiriesOf(w),
      steps: stepsOf(w),
      understanding: null as never,
      contents: contentsOf(w),
      finding: findingOf(w),
      entities: entitiesOf(w),
      acts: null as never,
      contribute: authority.contribute,
      joined: authority.joined,
      joinedSince: (project, member) =>
        authority.joined(project, member) ? (back.get(`${project} ${member}`) ?? at(START)) : null,
      owners: authority.owners,
      activeMember: authority.activeMember,
      ownMatter: authority.ownMatter,
      everyProject: authority.everyProject,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
  return { ...made, back };
});
export const journalOf = (w: World) => started(w).journal;
export const joiningOf = (w: World) => started(w).joining;
/** Has a member leave a project. */
export const leave = (w: World, project: Id<string>, member: string): void => {
  w.here.projects.get(project)?.joined.delete(member);
};
/** Has a member who left a project join it again, now. */
export const comeBack = (w: World, project: Id<string>, member: string): void => {
  w.here.projects.get(project)?.joined.add(member);
  started(w).back.set(`${project} ${member}`, at(w.clock.now()));
};

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}): World {
  const w = begin(state, env, { ...given, finds: true });
  journalOf(w);
  return w;
}
