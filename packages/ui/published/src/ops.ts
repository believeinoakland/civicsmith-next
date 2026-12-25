// Every op these screens ask, by its owner's name for it. Their types alone are imported: a value would bring the main
// program to the reader's browser. The docket's own two are in `docket-ops.ts`.

import type {
  checkFingerprint,
  listCases,
  readCase,
  readCheckerPage,
  readDocket,
  readDocketEntry,
  readOpenedSeals,
  readPublishedFinding,
  readTeamPage,
} from "@civicsmith/slice-public-read";
import type { openReviewCopy, sendReading } from "@civicsmith/slice-review-copies";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

export const OPS: {
  readonly checkFingerprint: RefOf<typeof checkFingerprint>;
  readonly listCases: RefOf<typeof listCases>;
  readonly openReviewCopy: RefOf<typeof openReviewCopy>;
  readonly readCase: RefOf<typeof readCase>;
  readonly readCheckerPage: RefOf<typeof readCheckerPage>;
  readonly readDocket: RefOf<typeof readDocket>;
  readonly readDocketEntry: RefOf<typeof readDocketEntry>;
  readonly readOpenedSeals: RefOf<typeof readOpenedSeals>;
  readonly readPublishedFinding: RefOf<typeof readPublishedFinding>;
  readonly readTeamPage: RefOf<typeof readTeamPage>;
  readonly sendReading: RefOf<typeof sendReading>;
} = {
  checkFingerprint: opRef("check_fingerprint"),
  listCases: opRef("list_cases"),
  openReviewCopy: opRef("open_review_copy"),
  readCase: opRef("read_case"),
  readCheckerPage: opRef("read_checker_page"),
  readDocket: opRef("read_docket"),
  readDocketEntry: opRef("read_docket_entry"),
  readOpenedSeals: opRef("read_opened_seals"),
  readPublishedFinding: opRef("read_published_finding"),
  readTeamPage: opRef("read_team_page"),
  sendReading: opRef("send_review_reading"),
};
