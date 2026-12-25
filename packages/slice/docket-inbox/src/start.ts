// Starting this package. Its items are `slice/docket`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DocketInbox, DocketInboxStart } from "../contract.ts";

export const startDocketInbox = ({ docket }: DocketInboxStart): Outcome<DocketInbox, never> => ({
  ok: true,
  value: docket,
});
