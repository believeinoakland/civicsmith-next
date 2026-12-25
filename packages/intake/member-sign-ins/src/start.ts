// Starting this package. Its items are `intake/fetch`'s, which reads its own state by the handle it is given: so the
// handle made here is that one, and no other would do.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { MemberSignIns, MemberSignInsStart } from "../contract.ts";

export const startMemberSignIns = ({ fetching }: MemberSignInsStart): Outcome<MemberSignIns, never> => ({
  ok: true,
  value: fetching,
});
