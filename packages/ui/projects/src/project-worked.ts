// What was worked out for the project, on its page: each question, whether somebody accepted it, and the way to its own page
// (`ui/subjects`), where the result stands with what it rests on.

import {
  layout,
  link,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { CALCULATION, turning, wentFrom } from "./parts.ts";
import type { ProjectView } from "./project-seen.ts";

/** The calculations that name the project. No row gives a result: it would stand there without the doubt of the figures it
 *  counts. */
// canon:e7r034 — Project
export const workedOut = (view: ProjectView): View => {
  const { memory, readings, remember } = view;
  return section(
    "screen.project.worked",
    layout(
      "stack",
      state(readings.worked, ({ items, next, removed }) =>
        together(
          items.length > 0
            ? layout(
                "sheet",
                ...items.map(({ id, question, accepted }) =>
                  row({
                    key: String(id),
                    mark: withIcon("finding"),
                    words: strong(link(`${CALCULATION}/${encodeURIComponent(id)}`, written(question))),
                    beneath: said(accepted === null ? "screen.project.worked-open" : "screen.project.worked-accepted"),
                  }),
                ),
              )
            : memory.workedOn.length === 0 && next === null
              ? layout("note", said("screen.project.worked-none"))
              : null,
          wentFrom(view, removed),
          turning("worked", memory.workedOn, next, (workedOn) => remember({ workedOn })),
        ),
      ),
    ),
  );
};
