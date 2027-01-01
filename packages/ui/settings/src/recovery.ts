// A member's own way back in: how many codes are left, and a new set, shown the one time it is made.

import type { RecoveryCode } from "@civicsmith/kernel-credentials";
import {
  type Ask,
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
import { AT, asked, space } from "./parts.ts";

type Reads = {
  readonly left: Answer<"recoveryCodesLeft">;
  /** Whether two administrators hold codes, asked for one of them alone. */
  readonly two?: Answer<"twoHoldRecoveryCodes">;
};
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
  asks: (_address, _memory, me): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    left: look(OPS.recoveryCodesLeft, {}),
    ...(me?.administrator === true && { two: look(OPS.twoHoldRecoveryCodes, {}) }),
  }),
  draw: ({ me, memory, readings, remember }) =>
    together(
      heading("screen.recovery.purpose", "screen.recovery.title", said("screen.recovery.says")),
      section(
        "screen.recovery.yours",
        memory.codes !== null
          ? together(
              layout("note", said("screen.entry.codes-once")),
              toKeep({ text: memory.codes.join("\n"), file: "civicsmith-recovery-codes.txt", once: true }),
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
        together(
          layout(
            "note",
            said("screen.recovery.lost-too-says"),
            me?.administrator === true ? [space, said("screen.recovery.lost-too-administrators")] : null,
          ),
          me?.administrator === true
            ? state(asked(readings.two), ({ two }) =>
                layout("note", said(two ? "screen.recovery.two-hold" : "screen.recovery.two-hold-not")),
              )
            : null,
        ),
      ),
    ),
};
