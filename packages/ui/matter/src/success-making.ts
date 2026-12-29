// The form for what changed for the better: what changed and when, what shows it, figures from the record, the order of
// events, and what brought it about, only with something that shows that. What the form can't take from the record a member
// writes.

import {
  act,
  field,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  press,
  row,
  said,
  strong,
  subsection,
  type View,
} from "@civicsmith/ui-shell";
import { evidenceGiven, evidenceToChoose } from "./evidence.ts";
import { figureAsItWas, figureToChoose } from "./figure-from.ts";
import { leavingForm } from "./laying.ts";
import { fieldOf, openForm, remakeOf } from "./laying-seen.ts";
import type { Judged, MatterView } from "./matter-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { courtBefore, small } from "./parts.ts";
import type { Success } from "./successes-seen.ts";
import { NO_FIGURE, type SuccessMade, type Was } from "./telling-seen.ts";
import { pieceShown, plain, type Things } from "./things.ts";

type Asked = Taken<"recordSuccess">;

export const NEW_SUCCESS = "success";
export const successPlace = ({ success }: Pick<Success, "success">): string => `success ${String(success)}`;
/** Opens the form, for a new record or for one in the place of `was`: it begins with the facts of that one, and with none of
 *  its reasons, nor what it says brought the change about. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function openSuccess(
  view: MatterView,
  { determination, project }: Judged,
  was: { success: Success; things: Things } | null,
): void {
  const { success = null, things = null } = was ?? {};
  const shows = success?.shownBy ?? [];
  const figures = (success?.figures ?? []).flatMap(({ label, ...one }, at) => {
    const figure = figureAsItWas(one);
    return figure === null ? [] : [{ ...figure, key: `f${at}`, label }];
  });
  openForm(view, {
    does: "success",
    place: success === null ? NEW_SUCCESS : successPlace(success),
    determination: String(determination),
    project: String(project),
    replaces: success === null ? null : String(success.success),
    shownBy:
      things === null
        ? []
        : shows.flatMap((one) =>
            "piece" in one ? [{ ...plain(one.piece), shown: pieceShown(things, plain(one.piece)) }] : [],
          ),
    shownByQuestions: shows.flatMap((one) => ("question" in one ? [String(one.question)] : [])),
    causeBy: [],
    figures,
    next: success?.figures.length ?? 0,
    was: { says: success?.says ?? null, on: success?.on ?? "", sequence: success?.sequence ?? null },
    ...NO_FIGURE,
  });
}

/** Whether the words that the form began with were removed for good since: those of one record go together. */
// canon:2fvj3r — Expunging
export const isGoneSince = ({ was }: SuccessMade, { says }: Pick<Success, "says">): boolean =>
  was.says !== null && was.says.words !== null && says.gone === "expunged";

/** What stands in a field, `null` for nothing. Words that a machine drafted, kept or changed, keep the mark of it; those
 *  written anew where the draft's were removed for good don't. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function wordsGiven({ typed }: Given, name: string, was: Was): Asked["says"] | null {
  const words = typed(name).trim();
  const mark = was === null || was.words === null ? null : was.drafted;
  return words === ""
    ? null
    : { words, drafted: mark && { draft: mark.draft, edited: mark.edited || words !== was?.words } };
}
const namesOf = (made: SuccessMade) => ({
  says: fieldOf(made, "success-says"),
  on: fieldOf(made, "success-on"),
  by: fieldOf(made, "success-questions"),
  sequence: fieldOf(made, "success-sequence"),
  cause: fieldOf(made, "success-cause"),
  causeBy: fieldOf(made, "success-cause-questions"),
  why: fieldOf(made, "success-why"),
  label: (key: string) => fieldOf(made, `success-label-${key}`),
});
const isMissing = (one: object): one is Missing => "missing" in one;

function figuresGiven(made: SuccessMade, given: Given): Asked["figures"] | Missing {
  const all: Asked["figures"][number][] = [];
  for (const { key, from, label } of made.figures) {
    const words = wordsGiven(given, namesOf(made).label(key), label);
    if (words === null) return { missing: "screen.matter.figure-label-needed" };
    all.push({ label: words, from });
  }
  return all;
}
/** What brought it about, `null` where the member says nothing of it. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
function causeGiven(made: SuccessMade, given: Given): Asked["cause"] | Missing {
  const names = namesOf(made);
  const says = wordsGiven(given, names.cause, null);
  const shownBy = evidenceGiven({ shownBy: made.causeBy }, names.causeBy, given);
  if (says === null) return shownBy.length === 0 ? null : { missing: "screen.matter.success-cause-needed" };
  return shownBy.length === 0 ? { missing: "screen.matter.success-cause-shown-needed" } : { says, shownBy };
}
function successGiven(made: SuccessMade, given: Given): Asked | Missing {
  const names = namesOf(made);
  const says = wordsGiven(given, names.says, made.was.says);
  if (says === null) return { missing: "screen.matter.success-says-needed" };
  const on = given.typed(names.on).trim();
  if (on === "") return { missing: "screen.matter.success-on-needed" };
  const shownBy = evidenceGiven(made, names.by, given);
  if (shownBy.length === 0) return { missing: "screen.matter.righted-shown-needed" };
  const figures = figuresGiven(made, given);
  if (isMissing(figures)) return figures;
  const cause = causeGiven(made, given);
  if (cause !== null && isMissing(cause)) return cause;
  const why = given.typed(names.why).trim();
  if (made.replaces !== null && why === "") return { missing: "screen.matter.success-why-needed" };
  return {
    project: made.project,
    matter: { determination: made.determination },
    says,
    on,
    shownBy,
    figures,
    sequence: wordsGiven(given, names.sequence, made.was.sequence),
    cause,
    replaces: made.replaces === null ? null : { success: made.replaces, why },
  };
}

/** The figures chosen so far, each with its label, and choosing one more. */
// canon:m0pr7j — A success record may carry figures computed from cited sources
function figuresAsked(view: MatterView, made: SuccessMade): View {
  const remake = remakeOf(view, made);
  const { figures, next } = made;
  return layout(
    "stack",
    strong(said("screen.matter.success-figures")),
    ...figures.map(({ key, shown, label }) =>
      layout(
        "box",
        layout(
          "sheet",
          row({
            key: `figure-${key}`,
            words: shown,
            end: press({
              key: `out-figure-${key}`,
              label: "screen.matter.take-out",
              means: "screen.matter.take-out-means",
              tone: "quiet",
              does: () => remake({ figures: figures.filter((one) => one.key !== key) }),
            }),
          }),
        ),
        field({
          name: namesOf(made).label(key),
          label: "screen.matter.figure-label",
          takes: "line",
          ownWords: true,
          starts: label?.words ?? "",
          most: 500,
        }),
      ),
    ),
    figureToChoose(view, made, remake, (figure, begunAnew) =>
      remake({ ...begunAnew, figures: [...figures, { ...figure, key: `f${next}`, label: null }], next: next + 1 }),
    ),
  );
}

// canon:fnwdmj — Success record
export function successForm(view: MatterView, made: SuccessMade): View {
  const remake = remakeOf(view, made);
  const names = namesOf(made);
  const court = courtBefore(view.readings.court, "record_success");
  const words = (name: string, label: Phrase, help: Phrase, starts: Was = null): View =>
    field({ name, label, help, takes: "lines", ownWords: true, starts: starts?.words ?? "", most: 2000 });
  const isAnew = made.replaces !== null;
  return subsection(
    isAnew ? "screen.matter.revise-success" : "screen.matter.record-success",
    form(
      layout("note", said("screen.matter.success-form-says")),
      isAnew ? small(said("screen.matter.revise-success-says")) : null,
      words(names.says, "screen.matter.success-says", "screen.matter.say-what-happened", made.was.says),
      field({ name: names.on, label: "screen.matter.success-on", takes: "day", starts: made.was.on }),
      evidenceToChoose(view, made, remake, {
        slot: "success-by",
        label: "screen.matter.success-shown-by",
        look: "screen.matter.look-left-by",
        ticks: names.by,
        held: made.shownByQuestions,
      }),
      figuresAsked(view, made),
      words(names.sequence, "screen.matter.success-sequence", "screen.matter.sequence-help", made.was.sequence),
      words(names.cause, "screen.matter.success-cause", "screen.matter.success-cause-help"),
      evidenceToChoose(
        view,
        { ...made, shownBy: made.causeBy },
        ({ shownBy: causeBy, ...rest }) => remake({ ...rest, ...(causeBy !== undefined && { causeBy }) }),
        {
          slot: "success-cause",
          label: "screen.matter.success-cause-shown-by",
          look: "screen.matter.look-left-by",
          ticks: names.causeBy,
        },
      ),
      isAnew
        ? field({ name: names.why, label: "screen.matter.success-why", takes: "lines", ownWords: true, most: 2000 })
        : null,
      court.note,
      layout(
        "acts",
        act(OPS.recordSuccess, {
          key: fieldOf(made, "success"),
          tone: "primary",
          ...court.after,
          args: (given) => successGiven(made, given),
          then: () => view.remember({ open: null }),
        }),
        leavingForm(view),
      ),
    ),
  );
}
