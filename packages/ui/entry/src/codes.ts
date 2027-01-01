// A member's way back in: their recovery codes, offered where somebody has none left, and shown the one time they are
// answered.

import type { RecoveryCode } from "@civicsmith/kernel-credentials";
import { act, layout, type Reading, said, section, state, together, toKeep, type View } from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { wayTo } from "./parts.ts";

/** How many of theirs are left, as `recovery_codes_left` answers it. */
export type CodesLeft = { readonly left: number };

/** Takes how many are left; the set just answered, `null` before one is; and what keeps that set in the screen's memory. */
// canon:btggfk — Recovery codes
export const recoveryCodes = (
  left: Reading<CodesLeft> | undefined,
  codes: readonly RecoveryCode[] | null,
  keep: (codes: readonly RecoveryCode[]) => void,
): View =>
  section(
    "screen.entry.codes",
    codes !== null
      ? together(
          layout("note", said("screen.entry.codes-once")),
          toKeep({ text: codes.join("\n"), file: "civicsmith-recovery-codes.txt", once: true }),
        )
      : state(left ?? { is: "waiting" }, ({ left: count }) =>
          // Another set voids the one before it, so none is offered to somebody who still has theirs.
          count > 0
            ? together(layout("note", said({ key: "screen.entry.codes-left", values: { count } })), wayTo("account"))
            : together(
                layout("note", said("screen.entry.codes-why")),
                act(OPS.issueRecoveryCodes, {
                  args: () => ({}),
                  label: "screen.entry.codes-show",
                  tone: "primary",
                  then: ({ written }) => keep(written.codes),
                }),
              ),
        ),
  );
