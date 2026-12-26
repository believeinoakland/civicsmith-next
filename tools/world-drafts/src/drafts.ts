// The drafts of a project's cases and their copies, `slice/case-drafts` and `slice/review-copies`, started over the
// shared world with what they rest on beside it: the copies that documents travel as, the public door and the network.
// The worlds of the packages that compose, prepare and sign a case take them from here by name, and start themselves.
// It starts none of those. It stands apart from `tools/world`, whose packages these two rest on.
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { openProjector } from "@civicsmith/kernel-record";
import {
  CASE_DRAFTS_PACKAGE,
  DRAFTING_WORK,
  draftsResting,
  readDraft,
  registerDraftHolds,
  startCaseDrafts,
  startDraft,
  writeDraft,
} from "@civicsmith/slice-case-drafts";
import { NETWORK_PACKAGE, startNetwork } from "@civicsmith/slice-network";
import { PUBLIC_READ_ITEMS, PUBLIC_READ_PACKAGE, startPublicRead } from "@civicsmith/slice-public-read";
import { RENDITIONS_PACKAGE, startRenditions } from "@civicsmith/slice-renditions";
import {
  CASE_DRAFTS_ITEMS,
  copiesResting,
  REVIEW_COPIES_PACKAGE,
  startReviewCopies,
} from "@civicsmith/slice-review-copies";
import { type ArgsOf, starter, TIPS, value, type Who, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { attestingOf } from "@civicsmith/world/intake-attestations";
import { capturingOf, reviewingOf, withholdingOf } from "@civicsmith/world/intake-capture";
import { fetchingOf } from "@civicsmith/world/intake-fetch";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { inboxOf, sourcesOf } from "@civicsmith/world/intake-sources";
import { biasOf } from "@civicsmith/world/slice-bias";
import { contentsOf } from "@civicsmith/world/slice-content";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf, publicDocketOf } from "@civicsmith/world/slice-publication";

/** What a world that starts these gives `world` as it begins, beside its own: the package that must give a document up,
 *  and those whose drafts and copies may rest on one. */
export const DRAFTS_FORGETTERS = [RENDITIONS_PACKAGE.name] as const;
export const DRAFTS_RESTING = [CASE_DRAFTS_PACKAGE.name, REVIEW_COPIES_PACKAGE.name] as const;

/** The copies that photos and documents travel as. */
export const renditionsOf = starter("slice-renditions", (w) => {
  const own = w.holds(RENDITIONS_PACKAGE);
  return value(
    startRenditions({
      store: own.store,
      derived: w.files("derived", RENDITIONS_PACKAGE.name),
      contents: contentsOf(w),
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      withholding: withholdingOf(w),
      safety: safetyOf(w),
      text: textKeepingOf(w),
      ops: own.ops,
      scheduler: own.scheduler,
      position: w.authority.position,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** The drafts of a project's cases. A hold on a project, or on anything in it, is the world's own (`w.here.hold`). */
export const caseDraftsOf = starter("slice-case-drafts", (w) => {
  const own = w.holds(CASE_DRAFTS_PACKAGE);
  const drafts = value(
    startCaseDrafts({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      work: own.work([DRAFTING_WORK]),
      inquiries: inquiriesOf(w),
      bias: biasOf(w),
      publication: publicationOf(w),
      contribute: w.authority.contribute,
      position: w.authority.position,
      projects: w.authority.everyProject,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  if (w.resting.includes(CASE_DRAFTS_PACKAGE.name))
    value(registerRestingReader(withholdingOf(w), CASE_DRAFTS_PACKAGE.name, draftsResting(drafts)));
  value(registerDraftHolds(drafts, () => (typeof w.here.hold === "string" ? true : w.here.hold)));
  return drafts;
});

/** The weeks of work, of which none is sealed. */
export const networkOf = starter("slice-network", (w) => {
  const its = w.holds(NETWORK_PACKAGE);
  return value(
    startNetwork({
      store: its.store,
      ops: its.ops,
      record: its.record(),
      projector: value(openProjector(w.recordKernel, NETWORK_PACKAGE.name, ["head", "corpus", "meaning", "project"])),
      scheduler: its.scheduler,
      publication: publicationOf(w),
      worked: {
        steps: () => [],
        drafts: () => () => [],
        preparations: () => ({ evidence: () => [], checks: () => [], prepared: () => [] }),
        understanding: () => [],
        aspirations: () => [],
        cures: () => [],
        actions: () => [],
        dates: () => [],
      },
      projects: () => null,
      team: w.team,
      attesting: attestingOf(w),
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
});

/** The address a world's public door answers at, for one that says it; else the team has none. */
export const DOORS = new WeakMap<World, string>();
/** The public door, of a team that claims no domain. */
export const publicReadOf = starter("slice-public-read", (w) => {
  const own = w.holds(PUBLIC_READ_PACKAGE);
  return value(
    startPublicRead({
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      clock: w.clock,
      items: own.items(PUBLIC_READ_ITEMS),
      docket: publicDocketOf(w),
      publication: publicationOf(w),
      network: networkOf(w),
      team: w.team,
      keys: { owners: () => [], revoked: () => false },
      fetching: fetchingOf(w),
      origin: () => DOORS.get(w) ?? null,
      checker: {} as never,
    }),
  );
});

/** The copies of a draft that readers are given. The world that has a composer registers it. */
export const reviewCopiesOf = starter("slice-review-copies", (w) => {
  const own = w.holds(REVIEW_COPIES_PACKAGE);
  const copies = value(
    startReviewCopies({
      drafts: caseDraftsOf(w),
      store: own.store,
      ops: own.ops,
      scheduler: own.scheduler,
      items: own.items(CASE_DRAFTS_ITEMS),
      withholding: withholdingOf(w),
      inbox: inboxOf(w),
      sources: sourcesOf(w),
      inquiries: inquiriesOf(w),
      publication: publicationOf(w),
      publicRead: publicReadOf(w),
      contribute: w.authority.contribute,
      position: w.authority.position,
      counselMatter: w.authority.counselMatter,
      projects: w.authority.everyProject,
      cover: w.authority.cover,
      jurisdiction: w.jurisdiction,
      demandKinds: w.demandKinds,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  if (w.resting.includes(REVIEW_COPIES_PACKAGE.name))
    value(registerRestingReader(withholdingOf(w), REVIEW_COPIES_PACKAGE.name, copiesResting(copies)));
  return copies;
});

/** Has a member start a draft whose case would rest on these questions, relied on unless said otherwise, or the next
 *  edition of a case, and answers its id. */
export async function draftOn(
  w: World,
  findings: readonly { readonly question: string; readonly role?: "relied_on" | "supporting" }[],
  of: string | null = null,
  who: Who = "ann",
): Promise<string> {
  const { draft } = await w.done(who, startDraft, { project: TIPS, case: of, title: null });
  await findingsOf(w, draft, findings, who);
  return draft;
}
/** Has a member write what a draft's case would rest on, in the place of what it says now. */
export async function findingsOf(
  w: World,
  draft: string,
  findings: readonly { readonly question: string; readonly role?: "relied_on" | "supporting" }[],
  who: Who = "ann",
): Promise<void> {
  const { parts } = await w.done(who, readDraft, { project: TIPS, draft });
  const words = findings.map(({ question, role = "relied_on" }) => ({ question, role }));
  const put = { part: "findings", words, over: parts.findings.stamp, began: null } as const;
  await w.done(who, writeDraft, { project: TIPS, draft, parts: [put] } as unknown as ArgsOf<typeof writeDraft>);
}
