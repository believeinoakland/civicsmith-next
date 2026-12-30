// What changed for the better, as members recorded it: what and when, what shows it, figures from the record, the order of
// events, and what brought it about where something shows that. It rates nothing, says nothing of how a rule reads, and is no
// part of what the act did.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  changed,
  day,
  field,
  fold,
  form,
  layout,
  list,
  origin,
  press,
  row,
  said,
  section,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { carriedIn, carrying } from "./carrying.ts";
import { figureShown } from "./figure-from.ts";
import { goneForm } from "./laying.ts";
import { harmOn, type Judged, type Known, type MatterView, readOf, showsOf } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { byWhom, small, space, untold, valueIn, wordsOf } from "./parts.ts";
import { groundOf, grounds } from "./removing.ts";
import { valueShown } from "./rule.ts";
import { isTold } from "./rule-seen.ts";
import { isGoneSince, NEW_SUCCESS, openSuccess, successForm, successPlace } from "./success-making.ts";
import { namedBySuccess, type Records, recordsIn, type Success } from "./successes-seen.ts";
import { shownBy, type Things, thingsOf } from "./things.ts";

const knownOf = (one: Records["now"]): { readonly success: Success; readonly things: Things } => ({
  success: one.given.success,
  things: thingsOf(one, namedBySuccess),
});

/** Its figures, each by its label, with where it comes from. */
// canon:m0pr7j — A success record may carry figures computed from cited sources
const figuresShown = (view: MatterView, { figures }: Success): View | null =>
  figures.length === 0
    ? null
    : layout(
        "sheet",
        ...figures.map(({ label, value, ...from }, nth) =>
          row({
            key: `figure-${nth}`,
            words: wordsOf(label),
            end: value === null ? null : strong(valueShown(value)),
            beneath: figureShown(view, from),
          }),
        ),
      );

/** One record, whole, with what may be done about it. */
// canon:fnwdmj — Success record
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function successShown(view: MatterView, one: Records["now"], beside: View | null): View {
  const { success, things } = knownOf(one);
  const { says, on, sequence, cause, figures, replaces, stirred, withheld, by, at } = success;
  const isDrafted = [says, sequence, cause?.says, ...figures.map(({ label }) => label)].some((text) => text?.drafted);
  return layout(
    "box",
    layout("sheet", row({ key: String(success.success), words: strong(wordsOf(says)), beneath: day(on) })),
    isDrafted ? small(origin({ by: "machine" }), said("screen.case.began-machine")) : null,
    strong(said("screen.matter.success-shown-by")),
    ...shownBy(things, showsOf(success.shownBy)),
    figuresShown(view, success),
    sequence === null
      ? null
      : together(
          strong(said("screen.matter.sequence")),
          wordsOf(sequence),
          small(said("screen.matter.sequence-no-cause")),
        ),
    cause === null
      ? null
      : together(
          strong(said("screen.matter.brought-about")),
          wordsOf(cause.says),
          ...shownBy(things, showsOf(cause.shownBy)),
        ),
    stirred.length === 0 ? null : list(stirred.map((code) => changed(codeWord("success-records", code)))),
    small(
      together(said("screen.matter.recorded-by"), space, byWhom(String(by), at)),
      replaces === null ? null : together(said("screen.matter.revised-because"), space, wordsOf(replaces.why)),
      withheld ? said("screen.projects.some-withheld") : null,
    ),
    beside,
  );
}
/** One that stands, with the ways to set it out anew and to carry it, and those it took the place of. */
function recordShown(
  view: MatterView,
  known: Known,
  { now, earlier }: Records,
  takesPart: boolean,
  mayAct: boolean,
): View {
  const { success, things } = knownOf(now);
  const { open } = view.memory;
  // Once somebody set this one right meanwhile, the form stays with what was typed in it, though nothing can be sent.
  const made = open?.does === "success" ? open : null;
  const begun = [now, ...earlier].find(({ given }) => made?.place === successPlace(given.success));
  const into = (one: Success, may: boolean): View | null =>
    carrying(view, known, { success: String(one.success) }, { may, takesPart });
  return layout(
    "stack",
    successShown(
      view,
      now,
      together(
        made !== null && begun !== undefined
          ? isGoneSince(made, begun.given.success)
            ? goneForm(view)
            : together(begun === now ? null : small(said("screen.matter.revised-meanwhile")), successForm(view, made))
          : !mayAct
            ? null
            : layout(
                "acts",
                press({
                  key: `revise ${successPlace(success)}`,
                  label: "screen.matter.revise-success",
                  means: "screen.matter.opens-form-means",
                  does: () => openSuccess(view, known.judged, { success, things }),
                }),
              ),
        into(success, mayAct),
      ),
    ),
    earlier.length === 0
      ? null
      : fold(
          `earlier ${successPlace(success)}`,
          "screen.matter.earlier-parts",
          layout("stack", ...earlier.map((one) => successShown(view, one, into(one.given.success, false)))),
        ),
  );
}

/** What members recorded as changed for the better since this act, and recording it. On a determination that a later one
 *  replaced nothing is recorded: it is on the page of the later one, with all that was recorded here. */
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
// canon:cyhzyr — Matter
export function whatGotBetter(view: MatterView, known: Known, takesPart: boolean): View | null {
  const { judged } = known;
  const { all, unread, isMore } = recordsIn(readOf(view, "better"));
  const isReplaced = judged.standing.is === "superseded";
  const mayAct = takesPart && !isReplaced;
  const isSilent = unread === null || unread.is === "waiting";
  if (all.length === 0 && !mayAct && isSilent) return null;
  const { open } = view.memory;
  const isRecording = open?.does === "success" && open.place === NEW_SUCCESS;
  return section(
    "screen.matter.got-better",
    layout(
      "stack",
      small(said("screen.matter.got-better-says")),
      ...all.map((one) => recordShown(view, known, one, takesPart, mayAct)),
      unread === null
        ? all.length === 0
          ? small(said("screen.matter.got-better-none"))
          : null
        : small(untold(unread)),
      isMore ? small(said("screen.matter.successes-more")) : null,
      isReplaced ? small(said("screen.matter.successes-elsewhere")) : null,
      isRecording
        ? successForm(view, open)
        : !mayAct
          ? null
          : layout(
              "acts",
              press({
                key: NEW_SUCCESS,
                label: "screen.matter.record-success",
                means: "screen.matter.opens-form-means",
                does: () => openSuccess(view, judged, null),
              }),
            ),
      takesPart ? removingFromSuccesses(view, judged, all) : null,
    ),
  );
}

// ---- removing words for good ----

const TEXTS = "success-texts";
/** Whether that something was carried to a case may be told here: that a harm or a cure was tells how its rule reads. */
// canon:m3nb22 — A count is a disclosure
function mayTell(
  view: MatterView,
  judged: Judged,
  all: readonly Records[],
  what: ReturnType<typeof carriedIn>["carried"][number]["what"],
) {
  if ("success" in what)
    return all.some(({ now, earlier }) =>
      [now, ...earlier].some(({ given }) => String(given.success.success) === String(what.success)),
    );
  if ("cure" in what)
    return judged.curedBy.some((one) => String(one.cure) === String(what.cure) && isTold(judged, one));
  return (valueIn(harmOn(view))?.harm.parts ?? []).some(
    (part) => String(part.consequence) === String(what.addressed) && isTold(judged, part),
  );
}
/** Removing for good words of these records, and of what was carried to a case, also where it was taken back or an edition
 *  states it. One act wrote the words of a record, so they go together. What was carried and couldn't be read is told. */
// canon:2fvj3r — Expunging
function removingFromSuccesses(view: MatterView, judged: Judged, all: readonly Records[]): View | null {
  const records = all
    .flatMap(({ now, earlier }) => [now, ...earlier])
    .map(({ given: { success } }) => ({
      of: "screen.matter.success-says" as const,
      written: [
        success.says,
        ...success.figures.map(({ label }) => label),
        ...(success.sequence === null ? [] : [success.sequence]),
        ...(success.cause === null ? [] : [success.cause.says]),
        ...(success.replaces === null ? [] : [success.replaces.why]),
      ],
    }));
  const { carried: ofCases, reading } = carriedIn(view);
  const carried = ofCases
    .filter(({ what }) => mayTell(view, judged, all, what))
    .map(({ says }) => ({ of: "screen.matter.carry-says" as const, written: [says] }));
  const written = [...records, ...carried].flatMap(({ of, written: texts }) => {
    const left = texts.filter(({ words }) => words !== null);
    const [first] = left;
    return first === undefined ? [] : [{ of, act: String(first.act), left }];
  });
  if (written.length === 0) return null;
  const { ground } = view.memory;
  return fold(
    "removing-success",
    "screen.matter.remove-success-words",
    form(
      layout("note", said("screen.matter.removing-success-says")),
      field({
        name: TEXTS,
        label: "screen.matter.which-words",
        takes: {
          any: written.map(({ of, act: value, left }) => ({
            value,
            words: together(said(of), ...left.flatMap((one) => [space, wordsOf(one)])),
          })),
        },
      }),
      reading.is === "read" ? null : small(said("screen.matter.carried-unread"), untold(reading)),
      grounds(ground, TEXTS, (to) => view.remember({ ground: to })),
      small(said("screen.intake.reason-stays")),
      layout(
        "acts",
        act(OPS.expungeFromSuccessRecords, {
          reason: "asked",
          args: (given) => {
            const texts = given.ticked(TEXTS);
            if (texts.length === 0) return { missing: "screen.project.texts-needed" };
            const why = groundOf(ground, TEXTS, given);
            return "missing" in why ? why : { acts: texts, ...why, reason: given.reason };
          },
          then: () => view.remember({ ground: null }),
        }),
      ),
    ),
  );
}
