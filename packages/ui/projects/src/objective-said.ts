// How far the record has come toward what an objective needs, and what is still missing, as the record works it out.

import { codeWord } from "@civicsmith/edge-words";
import type { Gap, NeedProgress, Progress } from "@civicsmith/slice-projects";
import { called, said, strong, together, undetermined, type View } from "@civicsmith/ui-shell";
import { joined, line, space } from "./parts.ts";

/** Whether a condition is met, with why where that isn't told. */
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
export const progressSaid = ({ state, why }: Progress): View => {
  const reason = why === null ? null : said(codeWord("projects", why));
  return state === "undetermined"
    ? undetermined(reason ?? said("screen.project.progress-untold"))
    : together(strong(said(codeWord("projects", state))), reason === null ? null : called(", "), reason);
};

const axes = (on: readonly ("capture" | "connection")[]): View =>
  together(said("screen.project.short-on"), space, joined(on.map((axis) => said(codeWord("basis", axis)))));

/** How one need stands: of a flow, how many hold what is asked out of how many, beside how many it takes; of a question,
 *  what its evidence is short on. */
export function needStands(need: NeedProgress): View {
  const stands =
    need.state === "undetermined"
      ? undetermined(
          said(
            need.needs === "flow" && need.why !== null
              ? codeWord("projects", need.why)
              : "screen.project.progress-untold",
          ),
        )
      : said(codeWord("projects", need.state));
  if (need.needs === "evidence")
    return line(
      stands,
      need.shortOn.length === 0 ? null : axes(need.shortOn),
      need.withheld ? said("screen.project.rests-on-unseen") : null,
    );
  const { matched, meeting, share, undetermined: untold } = need;
  return line(
    stands,
    said({ key: "screen.project.need-counts", values: { meeting, matched, share } }),
    untold === 0 ? null : said({ key: "screen.project.need-untold", values: { count: untold } }),
  );
}

/** One thing that is missing: `named` says whom or what a flow is about, `question` a question by its words. */
// canon:erj0js — A gap is a specific thing the condition needs that the record does not yet hold
export function gapSaid(gap: Gap, named: (id: string) => View, question: (id: string) => View): View {
  switch (gap.lacks) {
    case "stage":
      return together(
        strong(called(gap.stage.stage)),
        called(" · "),
        named(gap.of),
        called(" · "),
        said(codeWord("calendar.stage-reading.state", gap.stage.state)),
      );
    case "connection":
      return together(
        strong(said({ key: "screen.project.gap-connection", values: { wanted: gap.wanted } })),
        called(" · "),
        named(gap.of),
      );
    case "evidence":
      return together(question(gap.question), called(" · "), axes(gap.on));
    default:
      return together(strong(said("screen.project.gap-none-held")), called(" · "), named(gap.of));
  }
}
