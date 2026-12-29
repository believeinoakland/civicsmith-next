// What the packages beneath are given of `slice/filings`, once it and they have started. Words expunged in an action,
// or a publisher's, it empties here by slots it fills itself. Here too is which documents are letters that were sent, and
// what is said of one that a passage was taken out of.
import { asItCame, registerSentLetters, type WithholdingActs } from "@civicsmith/intake-withholding";
import { type AuthorityRoot, registerStakeCopied } from "@civicsmith/kernel-authority";
import type { ActionKeepingStart } from "@civicsmith/slice-action-keeping";
import {
  actionOfFiling,
  FILINGS_PACKAGE,
  type Filings,
  lettersAsSent,
  ownWordsChecker,
  stakeCopies,
} from "@civicsmith/slice-filings";
import { type LitigationHolds, registerBundleAction } from "@civicsmith/slice-litigation-holds";
import { type ProjectJournal, registerOwnWordsChecker } from "@civicsmith/slice-project-journal";

export type FilingsGiven = {
  readonly authority: AuthorityRoot;
  readonly holds: LitigationHolds;
  readonly journal: ProjectJournal;
  readonly withholding: WithholdingActs;
};
/** Each with the slot it fills, as registrations the root makes one after another. What rests on a document, what a
 *  search finds, and what was removed under a hold are registered with every other package's (`RESTING`, the team's
 *  texts, `holdFeeds`). */
export const filingsReaders = (filings: Filings, { authority, holds, journal, withholding }: FilingsGiven) =>
  [
    // canon:6v3f9w — Nothing named in a litigation hold is purged
    () => registerBundleAction(holds, FILINGS_PACKAGE.name, (bundle) => actionOfFiling(filings, bundle)),
    // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
    () => registerStakeCopied(authority, FILINGS_PACKAGE.name, stakeCopies(filings)),
    // canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
    () => registerOwnWordsChecker(journal, ownWordsChecker(filings)),
    // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
    () => registerSentLetters(withholding, lettersAsSent(filings)),
  ] as const;

/** What the entry of a sending says of the document it is held by: when a passage was taken out of what was sent, and the
 *  digest of that; nothing where the call may not see the document. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const passagesRemoved =
  (withholding: WithholdingActs): ActionKeepingStart["passagesRemoved"] =>
  (ctx, document) => {
    const came = asItCame(withholding, ctx, document);
    return came.ok && came.value !== null ? { came: came.value.came, removedOn: came.value.removedOn } : null;
  };
