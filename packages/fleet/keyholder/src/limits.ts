// The keyholder's own figures, and the limits a person is told.

import type { KeyholderLimit } from "../contract.ts";

export const keyholderLimits: readonly KeyholderLimit[] = Object.freeze([
  "written-by-civicsmith",
  "replaceable-by-hosting-account",
] as const);

const MINUTE = 60_000;

/** How long a connecting may take, and then how long its receipt waits: providers ask for 10 minutes at least. */
export const LAPSE_MS = 15 * MINUTE;
/** How near its end a token is renewed. */
export const RENEW_AHEAD_MS = 5 * MINUTE;
/** How long after a provider failed to answer the keyholder tries again by itself. */
export const RETRY_MS = 60 * MINUTE;
/** The same, where a renewal failed for what only the installation can mend. */
export const RETRY_REFUSED_MS = 24 * 60 * MINUTE;
/** How long a test's key is kept with no word from its tester, which looks at a running test each minute. */
export const TEST_SILENT_MS = 30 * MINUTE;
/** How long a test's key is kept at most: longer than any test runs. */
export const TEST_LONGEST_MS = 26 * 60 * MINUTE;
/** How long Cloudflare's own service is waited for, for each request made of it: far less than the five minutes after
 *  which telling the gateway of an AI makes nothing (`Keyholder.tellGateway`). */
export const STORE_WAIT_MS = 30_000;
/** How long a provider's sign-in service is waited for. Calls to an AI are not limited: the caller ends them. */
export const SIGN_IN_WAIT_MS = 30_000;

export const BODY_MAX_BYTES = 32 * 1024 * 1024;
/** The most a browser may send: a form whose secret is percent-encoded. */
export const FORM_MAX_BYTES = 32 * 1024;
export const TOKEN_MIN = 8;
export const TOKEN_MAX = 8192;
export const SEALING_KEY_MIN = 32;
/** The most the files of a program's sign-in may come to. A sign-in is some kilobytes; what is larger is not one. */
export const PROGRAM_FILES_MAX_BYTES = 512 * 1024;
export const PROGRAM_FILES_MAX = 64;
