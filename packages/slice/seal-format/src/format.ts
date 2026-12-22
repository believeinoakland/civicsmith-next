// The format's name and its fixed numbers.

import type { SealFormat } from "../contract.ts";

export const SEAL_FORMAT: SealFormat = "civicsmith-weekly-seal/1";

// canon:m3nb22 — A count is a disclosure
export const SEAL_DEPTH = 24;
export const OPENING_LINES = 100;
export const OPENING_BYTES = 524_288;
export const SEAL_TOKEN_BYTES = 65_536;
