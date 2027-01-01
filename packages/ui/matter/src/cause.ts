// Why it happened: what a member said of it and what shows that, there only while a rule reads that it wasn't followed;
// and saying it, or taking it back.

import { act, field, form, layout, press, row, said, section, subsection, type View } from "@civicsmith/ui-shell";
import { choosingPiece } from "./choosing.ts";
import type { Picked } from "./making-seen.ts";
import { alsoKnown, type Judged, type Known, type MatterView, showsOf, wording } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { courtBefore, wordsOf } from "./parts.ts";
import { isWithheld } from "./rule-seen.ts";
import { shownBy } from "./things.ts";

/** Whether anything calls for a cause, as the reader is told it: none does where the statement that says so can't be
 *  read, since no outcome is given then. */
export const callsForCause = ({ norms }: Pick<Judged, "norms">): boolean =>
  norms.some((one) => one.reads === "not_followed" && one.says !== null && !isWithheld(one));

/** The cause in the member's words with what shows it, or that none is established. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export const causeSaid = ({ judged: { cause }, things }: Known): View =>
  cause === null
    ? said("screen.matter.cause-not-established")
    : layout("stack", wordsOf(cause.says), ...shownBy(things, showsOf(cause.shownBy)));

/** Passages chosen so far, each to be taken out again. */
export const pickedRows = (
  slot: string,
  all: readonly Picked[],
  keep: (all: readonly Picked[]) => void,
): View | null =>
  all.length === 0
    ? null
    : layout(
        "sheet",
        ...all.map((one) =>
          row({
            key: `${slot}-${one.document}-${one.address}`,
            words: one.shown,
            end: press({
              key: `out-${slot}-${one.document}-${one.address}`,
              label: "screen.matter.take-out",
              means: "screen.matter.take-out-means",
              tone: "quiet",
              does: () => keep(all.filter((other) => other !== one)),
            }),
          }),
        ),
      );

/** Adds a passage to those picked, each once. */
export const withPicked = (all: readonly Picked[], one: Picked): readonly Picked[] =>
  all.some(({ document, address }) => document === one.document && address === one.address) ? all : [...all, one];

/** Why it happened, with the ways to say it and to take it back for whoever takes part in the project. */
export function whyItHappened(view: MatterView, known: Known, mayAct: boolean): View | null {
  const { judged } = known;
  if (!callsForCause(judged)) return null;
  return section(
    "screen.matter.why-it-happened",
    layout("stack", causeSaid(known), mayAct ? statingCause(view, judged) : null),
  );
}

type Answered = { readonly written: { readonly determination: Judged } };
/** Saying a cause: only with something that shows it, and never by anything that stood there before. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function statingCause(view: MatterView, { determination, cause }: Judged): View {
  const { causing } = view.memory;
  const court = courtBefore(view.readings.court, "state_cause");
  const done = ({ written: { determination: now } }: Answered): void =>
    view.remember({ causing: null, opened: alsoKnown(view, now) });
  const takingBack =
    cause === null
      ? null
      : act(OPS.stateCause, {
          key: "take-back",
          label: "screen.matter.take-cause-back",
          ...court.after,
          args: ({ reason }) => ({
            determination: String(determination),
            cause: null,
            reason: { words: reason, drafted: null },
          }),
          then: done,
        });
  if (causing === null)
    return layout(
      "stack",
      takingBack === null ? null : court.note,
      layout(
        "acts",
        press({
          key: "cause",
          label: cause === null ? "screen.matter.say-cause" : "screen.matter.say-other-cause",
          means: "screen.matter.say-cause-means",
          does: () =>
            view.remember({
              causing: { nth: view.memory.count, by: [], looking: null },
              count: view.memory.count + 1,
              open: null,
            }),
        }),
        takingBack,
      ),
    );
  const words = `cause-${causing.nth}`;
  const change = (to: Partial<typeof causing>): void => view.remember({ causing: { ...causing, ...to } });
  return subsection(
    "screen.matter.say-cause",
    form(
      layout("note", said("screen.matter.cause-only-shown")),
      field({ name: words, label: "screen.matter.cause", takes: "lines", ownWords: true, most: 2000 }),
      pickedRows("cause", causing.by, (by) => change({ by })),
      choosingPiece(view, causing, change, {
        slot: "cause",
        label: "screen.matter.look-cause",
        take: (piece) => ({ by: withPicked(causing.by, piece) }),
      }),
      court.note,
      layout(
        "acts",
        act(OPS.stateCause, {
          key: words,
          tone: "primary",
          ...court.after,
          args: (given) => {
            const says = wording(given, words);
            if (says === null) return { missing: "screen.matter.cause-needed" };
            if (causing.by.length === 0) return { missing: "screen.matter.cause-shown-needed" };
            return {
              determination: String(determination),
              cause: {
                says,
                shownBy: causing.by.map(({ document, address }) => ({ piece: { document, address } })),
              },
              reason: { words: given.reason, drafted: null },
            };
          },
          then: done,
        }),
        press({
          key: "leave-cause",
          label: "screen.matter.leave-form",
          means: "screen.matter.leave-form-means",
          tone: "quiet",
          does: () => view.remember({ causing: null }),
        }),
      ),
    ),
  );
}
