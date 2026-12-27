// Objective: removing for good words that may not be held, beside each text where every one is listed.

import { act, form, layout, press, said, type View } from "@civicsmith/ui-shell";
import type { ObjectiveView } from "./objective-seen.ts";
import { OPS } from "./ops.ts";
import { groundOf, grounds } from "./project-removing.ts";
import { projectOf } from "./project-seen.ts";

/** Removing one text by the act that wrote it. `of` says which package keeps it: the project's objective and condition,
 *  or an aspiration or a goal. The other texts that the same act wrote go with it. */
// canon:2fvj3r — Expunging
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export function removingText(
  view: ObjectiveView,
  { act: by, words }: { readonly act: string; readonly words: string | null },
  of: "project" | "aspirations",
): View | null {
  const { memory, remember } = view;
  const op = of === "project" ? OPS.expungeFromProject : OPS.expungeFromAspirations;
  if (words === null || words === "" || !view.offers(op)) return null;
  const done = (): void => remember({ removing: null, ground: null });
  const why = (given: Parameters<typeof groundOf>[2]) => groundOf(view, "text", given);
  if (memory.removing !== by)
    return press({
      key: `remove-${by}`,
      label: "screen.project.remove-words",
      means: "screen.project.remove-words-means",
      tone: "quiet",
      does: () => remember({ removing: by, ground: null }),
    });
  return form(
    grounds(view, "text"),
    layout("small", said("screen.objective.remove-says")),
    layout("small", said("screen.intake.reason-stays")),
    layout(
      "acts",
      of === "project"
        ? act(OPS.expungeFromProject, {
            key: by,
            reason: "asked",
            args: (given) => {
              const ground = why(given);
              return "missing" in ground
                ? ground
                : { project: projectOf(view.address), what: { acts: [by] }, ...ground, reason: given.reason };
            },
            then: done,
          })
        : act(OPS.expungeFromAspirations, {
            key: by,
            reason: "asked",
            args: (given) => {
              const ground = why(given);
              return "missing" in ground ? ground : { acts: [by], ...ground, reason: given.reason };
            },
            then: done,
          }),
      press({
        key: `keep-${by}`,
        label: "screen.project.remove-not",
        means: "screen.project.remove-not-means",
        tone: "quiet",
        does: done,
      }),
    ),
  );
}
