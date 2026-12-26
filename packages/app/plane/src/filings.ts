// What the packages beneath are given of `slice/filings`, once it and they have started. Words expunged in an action,
// or a publisher's, it empties here by slots it fills itself.
import { type AuthorityRoot, registerStakeCopied } from "@civicsmith/kernel-authority";
import { actionOfFiling, FILINGS_PACKAGE, type Filings, ownWordsChecker, stakeCopies } from "@civicsmith/slice-filings";
import { type LitigationHolds, registerBundleAction } from "@civicsmith/slice-litigation-holds";
import { type ProjectJournal, registerOwnWordsChecker } from "@civicsmith/slice-project-journal";

export type FilingsGiven = {
  readonly authority: AuthorityRoot;
  readonly holds: LitigationHolds;
  readonly journal: ProjectJournal;
};
/** Each with the slot it fills, as registrations the root makes one after another. What rests on a document, what a
 *  search finds, and what was removed under a hold are registered with every other package's (`RESTING`, the team's
 *  texts, `holdFeeds`). */
export const filingsReaders = (filings: Filings, { authority, holds, journal }: FilingsGiven) =>
  [
    // canon:6v3f9w — Nothing named in a litigation hold is purged
    () => registerBundleAction(holds, FILINGS_PACKAGE.name, (bundle) => actionOfFiling(filings, bundle)),
    // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
    () => registerStakeCopied(authority, FILINGS_PACKAGE.name, stakeCopies(filings)),
    // canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
    () => registerOwnWordsChecker(journal, ownWordsChecker(filings)),
  ] as const;
