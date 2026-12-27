// An action, for whoever is invited to its project and has not joined it.

import { codeWord } from "@civicsmith/edge-words";
import { act, called, layout, said, strong, together, type View } from "@civicsmith/ui-shell";
import { type ActionView, outlinedTo } from "./action-seen.ts";
import { OPS } from "./ops.ts";
import { line, space, subjectNamed, valueOf } from "./parts.ts";
import { kindSaid } from "./shown.ts";

/** An action that can't be read, as whoever is invited to its project and has not joined finds it: its kind, whom it
 *  speaks to and how it stands, with joining; or that it can't be had. */
// canon:9k444v — Skeleton
// canon:xh9rrm — Action
export function fromOutside(
  view: { readonly readings: Pick<ActionView["readings"], "invited"> },
  id: string,
): View | null {
  const invited = valueOf(view.readings.invited);
  if (invited === null) return null;
  for (const { project, name } of invited.given) {
    const outlines = valueOf(invited.more[String(project)]);
    const one = outlines?.given.items.find(({ action }) => String(action) === id);
    if (one === undefined) continue;
    const to = outlinedTo(one.to);
    return layout(
      "box",
      strong(kindSaid(one.kind)),
      line(
        together(
          said("screen.action.to"),
          space,
          to !== null
            ? subjectNamed(outlines?.each[0], to)
            : one.to.is === "undetermined"
              ? said("screen.start-action.whom-not-yet")
              : said(codeWord("action-keeping", one.to.is)),
        ),
        said(codeWord("action", one.state)),
        called(name),
      ),
      said("screen.action.join-says"),
      joining(String(project)),
    );
  }
  return null;
}
/** Joining a project, for whoever is invited to it. */
export const joining = (project: string): View =>
  layout("acts", act(OPS.joinProject, { on: project, tone: "primary", args: () => ({ project }) }));
