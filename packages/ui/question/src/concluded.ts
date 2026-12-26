// What was concluded: by the project the question was opened from, or, where it was opened as the team's, outside any
// project. It is shown as it was made, with what would overturn it.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  changed,
  layout,
  moment,
  quiet,
  row,
  said,
  section,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { byWhom, line, space } from "./parts.ts";
import { type Question, type QuestionView, type Stance, stanceIn } from "./seen.ts";

type Own = NonNullable<Question["conclusion"]>;
type Projects = NonNullable<Stance["stance"]["conclusion"]>;

/** What would overturn a conclusion; that its member said nothing would; or that the words are gone, which is never
 *  taken for that. */
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
function overturns(falsifier: Own["falsifier"] | Projects["falsifier"], drafted: Own["drafted"]): View {
  if ("none" in falsifier)
    return together(
      said("screen.question.nothing-overturns"),
      space,
      byWhom(falsifier.acceptedBy, falsifier.acceptedAt),
    );
  return together(
    said("screen.question.overturns"),
    space,
    falsifier.stated === null
      ? "gone" in falsifier
        ? said(codeWord("project-stances", falsifier.gone))
        : null
      : written(`“${falsifier.stated}”`),
    drafted === null ? null : together(space, said("screen.question.drafted")),
  );
}

/** A conclusion that stands, `null` where there is none. */
// canon:gt4ndz — Question and finding are one object
export function concluded(view: QuestionView, question: Question): View | null {
  const project = view.address.within;
  const own = project === null ? question.conclusion : null;
  const theirs = stanceIn(view)?.stance.conclusion ?? null;
  const conclusion = own ?? theirs;
  if (conclusion === null) return null;
  const drafted = own?.drafted ?? theirs?.falsifierDrafted ?? null;
  const comment = theirs?.comment ?? null;
  return section(
    "screen.question.concluded",
    layout(
      "sheet",
      row({
        key: "concluded",
        mark: withIcon("accepted", called("")),
        words: [
          strong(
            together(said("screen.question.concluded-by"), space, byWhom(conclusion.by, conclusion.at), called(": ")),
          ),
          conclusion.claim === null ? said("screen.question.claim-removed") : written(`“${conclusion.claim}”`),
        ],
        beneath: line(
          together(said("screen.question.reading"), space, called(conclusion.version)),
          own?.adopted === false ? said("screen.question.claim-changed") : null,
        ),
        says: layout(
          "stack",
          layout("small", overturns(conclusion.falsifier, drafted)),
          comment === null
            ? null
            : layout(
                "small",
                together(
                  said("screen.question.comment"),
                  space,
                  comment.words === null
                    ? said(codeWord("project-stances", comment.gone))
                    : written(`“${comment.words}”`),
                ),
                quiet(said("screen.question.comment-no-evidence")),
              ),
          ...(own?.conditions ?? []).flatMap(({ conditions }) =>
            conditions.map(({ what, since }) =>
              changed(codeWord("question-reading", what), since === null ? null : moment(since)),
            ),
          ),
        ),
      }),
    ),
    {
      means: project === null ? "screen.question.concluded-means" : "screen.question.concluded-here-means",
    },
  );
}
