// A member's own way back in: how many codes are left, and a new set, shown the one time it is made.

import type { RecoveryCode } from "@civicsmith/kernel-credentials";
import {
  act,
  heading,
  layout,
  look,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  together,
  toKeep,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { AT, space } from "./parts.ts";

type Reads = { readonly left: Answer<"recoveryCodesLeft"> };
/** The set made on this visit, which is answered this once. */
type Memory = { readonly codes: readonly RecoveryCode[] | null };

// canon:btggfk — Recovery codes
export const recoveryCodes: Screen<Reads, Memory> = {
  id: "recovery",
  at: AT.recoveryCodes,
  frame: "working",
  title: "screen.recovery.title",
  place: "settings",
  memory: { codes: null },
  asks: () => ({ left: look(OPS.recoveryCodesLeft, {}) }),
  draw: ({ me, memory, readings, remember }) =>
    together(
      heading("screen.recovery.purpose", "screen.recovery.title", said("screen.recovery.says")),
      section(
        "screen.recovery.yours",
        memory.codes !== null
          ? together(
              layout("note", said("screen.entry.codes-once")),
              toKeep({ text: memory.codes.join("\n"), file: "civicsmith-recovery-codes.txt" }),
            )
          : state(readings.left, ({ left }) =>
              together(
                layout(
                  "sheet",
                  left === 0
                    ? row({
                        mark: withIcon("flagged"),
                        words: [strong(said("screen.recovery.none")), space, said("screen.recovery.none-says")],
                      })
                    : row({
                        mark: withIcon("accepted"),
                        words: [
                          strong(said("screen.recovery.held")),
                          space,
                          said({ key: "screen.recovery.left", values: { count: left } }),
                        ],
                      }),
                ),
                left === 0 ? null : layout("note", said("screen.recovery.held-says")),
                act(OPS.issueRecoveryCodes, {
                  args: () => ({}),
                  ...(left === 0 && { tone: "primary" as const }),
                  then: ({ written }) => remember({ codes: written.codes }),
                }),
              ),
            ),
      ),
      section(
        "screen.recovery.lost-too",
        layout(
          "note",
          said("screen.recovery.lost-too-says"),
          me?.administrator === true ? [space, said("screen.recovery.lost-too-administrators")] : null,
        ),
      ),
    ),
};
