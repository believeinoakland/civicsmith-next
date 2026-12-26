// The bounds that the contract states.
import type * as C from "../contract.ts";

export const DOCKET_PAGE_MAX: typeof C.DOCKET_PAGE_MAX = 200;
export const DOCKET_TEXT_MAX: typeof C.DOCKET_TEXT_MAX = Object.freeze({
  reason: 2000,
  summary: 600,
  says: 2000,
  name: 200,
  origin: 500,
  note: 2000,
});
