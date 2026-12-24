// The addresses these screens stand at and lead to, all but the review copy's fixed for good by `publicPath` of
// `slice/public-read`: the function itself would bring that package's program here, so the test holds the two together.

import type { EditionRef, EntryRef } from "@civicsmith/slice-public-docket";
import { screenAddress } from "@civicsmith/ui-shell";

export const AT = {
  cases: ["public", "cases"],
  case: ["public", "cases", ":subject"],
  edition: ["public", "cases", ":subject", "editions", ":within"],
  docket: ["public", "cases", ":subject", "docket", ":within"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

export const caseAddress = (subject: string): string => screenAddress(AT.case, { subject });
export const editionAddress = ({ case: subject, edition }: EditionRef | { case: string; edition: number }): string =>
  screenAddress(AT.edition, { subject, within: String(edition) });
export const docketAddress = (subject: string): string => screenAddress(AT.docket, { subject });
export const entryAddress = ({ case: subject, entry }: EntryRef | { case: string; entry: number }): string =>
  screenAddress(AT.docket, { subject, within: String(entry) });
export const completeAddress = (subject: string, edition: number): string =>
  `${editionAddress({ case: subject, edition })}/complete`;
export const fileAt = (sha256: string): string => `/public/files/${sha256}`;
export const KEYS_FILE = "/public/keys";
export const CHECKER_PROGRAM = "/public/checker/program";
export const specificationAt = (format: string): string => `/public/specifications/${format}`;
