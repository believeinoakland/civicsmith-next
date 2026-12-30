// What supports the question and what cuts against it: each thing cited in its source's words, what it carries on each
// axis and why, what has become of it, what conflicts with it, and what the answer would be without it.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  changed,
  empty,
  fold,
  gap,
  grade,
  hunch,
  layout,
  list,
  lit,
  moment,
  origin,
  type Phrase,
  press,
  row,
  said,
  section,
  strong,
  tag,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { byWhom, joined, line, sentences, space, untold, valueIn } from "./parts.ts";
import { type Question, type QuestionView, type Shown, type Strength, shownOf } from "./seen.ts";
import { AXES, type Axis, effectShown, readingOn, strengthHere, structureStated } from "./strength.ts";
import { type Leg, saidOf, sideOf } from "./targets.ts";
import { marksRead, tensionsOn } from "./tension.ts";
import { bearingOn, removing, working } from "./working.ts";

/** The badges of a leg: its letter on each axis where it counts for something. */
const badges = (leg: Leg, strength: Strength | null): readonly View[] =>
  AXES.flatMap((axis) => {
    const reading = readingOn(strength, axis, leg.leg);
    return reading?.state === "counted" ? [grade({ scale: axis, letter: reading.letter, short: true })] : [];
  });
/** The axes on which it can't be told what a leg carries, each with why: too many words for the place of a badge. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
const untoldOn = (leg: Leg, strength: Strength | null): readonly View[] =>
  AXES.flatMap((axis) => {
    const reading = readingOn(strength, axis, leg.leg);
    return reading?.state === "undetermined"
      ? [together(said(codeWord("basis", axis)), space, undetermined(said(codeWord("basis", reading.why))))]
      : [];
  });

/** What a leg carries on one axis: its letter, with every bound behind it, and what lowered it further; that it carries
 *  nothing there; or that this can't be told. */
// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
function carriesOn(leg: Leg, strength: Strength, axis: Axis): View | null {
  const reading = readingOn(strength, axis, leg.leg);
  if (reading === null || (axis === "testimony" && reading.state === "inert")) return null;
  const name = said(codeWord("basis", axis));
  const bounds = axis === "testimony" ? [] : leg[axis].bounds;
  const behind = joined(
    bounds.map(({ kind, letter }) =>
      together(
        said(codeWord("basis", kind)),
        space,
        letter === null ? undetermined(said("screen.question.bound-untold")) : called(`(${letter})`),
      ),
    ),
  );
  const why = bounds.length === 0 ? null : together(said("screen.question.capped-by"), space, behind, called("."));
  switch (reading.state) {
    case "counted":
      return sentences(
        grade({ scale: axis, letter: reading.letter }),
        why,
        ...reading.loweredBy.map((lowered) =>
          together(said("screen.question.lowered"), space, said(codeWord("basis.lowered-by", lowered)), called(".")),
        ),
        reading.beneath.length === 0 ? null : said("screen.question.held-beneath-says"),
        reading.sourceWithheld ? said("screen.question.source-unnamed-here") : null,
      );
    case "inert":
      return sentences(together(name, called(":")), said(codeWord("basis", reading.why)), why);
    case "undetermined":
      return sentences(together(name, space, undetermined(said(codeWord("basis", reading.why)))), why);
  }
}

/** What happens to the answer should one leg prove wrong, as its sets of reasons have it. */
// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
function fallsWithout(leg: Leg, { basis }: Shown): View | null {
  if (leg.role !== "supports") return null;
  const others = basis.grounds.filter(({ label }) => label !== leg.ground);
  return together(
    said("screen.question.if-wrong"),
    space,
    strong(
      leg.ground === null || others.length === 0
        ? said("screen.question.answer-falls")
        : together(
            said("screen.question.answer-holds"),
            space,
            joined(others.map(({ label }) => called(`“${label}”`))),
            called("."),
          ),
    ),
  );
}

/** By what a passage is connected with what the question is about, or why it isn't. */
const connectedBy = ({ through }: Leg): View | null =>
  through.length === 0
    ? null
    : together(
        said("screen.question.connected"),
        space,
        joined(
          through.map(({ by, letter, why }) =>
            letter === null
              ? said(codeWord("question-reading", why))
              : together(said(codeWord("question-reading", by)), space, called(`(${letter})`)),
          ),
        ),
        called("."),
      );

/** What a bias statement did to a leg. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
const appliedTo = ({ applied }: Leg): readonly View[] =>
  applied.map(({ effect, by, at }) => together(effectShown(effect), called(" · "), byWhom(by, at)));

/** One thing cited, as a row. Its marks say what it carries; its words are its source's own. */
// canon:cz5tcg — Leg
// canon:bxd3z6 — Every ungraded leg is named
function legRow(view: QuestionView, question: Question, shown: Shown, legs: readonly Leg[], leg: Leg): View {
  const strength = valueIn(shown.strength);
  const stated = strength === null ? null : structureStated(strength, shown.basis);
  const letters = stated === true && strength !== null ? strengthHere(view, shown, strength) : null;
  const { words, from, notes, went = [] } = saidOf(leg, shown.known, question.question);
  const marks = badges(leg, letters);
  const without = untoldOn(leg, letters);
  const ungraded = letters?.ungraded.includes(leg.leg) ?? false;
  const sets =
    letters === null
      ? []
      : AXES.filter((axis) => letters.axes[axis].setBy === leg.leg && letters.axes[axis].state === "graded");
  const carries = letters === null ? [] : AXES.flatMap((axis) => carriesOn(leg, letters, axis) ?? []);
  const inside: readonly View[] = [
    ...carries,
    ...[connectedBy(leg)].filter((one) => one !== null),
    ...(leg.stated.capture === null && leg.stated.connection === null
      ? []
      : [
          together(
            said("screen.question.letter-stated"),
            space,
            joined([
              leg.stated.capture === null
                ? null
                : together(said(codeWord("basis", "capture")), space, called(leg.stated.capture)),
              leg.stated.connection === null
                ? null
                : together(said(codeWord("basis", "connection")), space, called(leg.stated.connection)),
            ]),
            called("."),
          ),
        ]),
    ...appliedTo(leg),
  ];
  const drawn = row({
    key: leg.leg,
    mark: marks.length > 0 ? joined(marks, " ") : letters === null || without.length > 0 ? null : gap("unrated"),
    words,
    beneath: [
      line(
        ...from,
        leg.by.by === "machine"
          ? origin({ by: "machine" })
          : together(said("screen.question.cited-by"), space, byWhom(leg.by.member, leg.at)),
      ),
      ...without,
      leg.hunch ? hunch(leg.by.by === "member" ? called(leg.by.member) : said("screen.question.the-assistant")) : null,
      leg.ground === null ? null : together(said("screen.question.in-set"), space, called(`“${leg.ground}”`)),
      sets.length === 0
        ? null
        : joined(sets.map((axis) => tag(`screen.question.sets-${axis}` as Phrase, { as: "attention" }))),
    ],
    says: layout(
      "stack",
      ...notes.map((note) => layout("small", note)),
      // A note may be left out: an empty one of a reading taken up reads as none.
      leg.note === null || leg.note === ""
        ? null
        : layout(
            "small",
            together(
              said("screen.question.note"),
              space,
              written(`“${leg.note}”`),
              leg.drafted === null ? null : together(space, said("screen.question.drafted")),
            ),
          ),
      ...leg.conditions.map(({ what, since }) =>
        changed(codeWord("question-reading", what), since === null ? null : moment(since)),
      ),
      tensionsOn(
        { view, question: question.question, went: [...went, ...leg.removed] },
        shown,
        legs,
        sideOf(leg),
        leg.leg,
      ),
      ungraded ? layout("small", strong(said("screen.question.carries-nothing"))) : null,
      letters === null || ungraded || leg.hunch ? null : layout("small", fallsWithout(leg, shown)),
      inside.length === 0 ? null : fold(`carries-${leg.leg}`, "screen.question.what-it-carries", list(inside)),
      bearingOn(view, question, shown, leg),
      working(view, question, shown, leg),
    ),
    end: removing(view, question, shown, leg),
  });
  return view.memory.lit === leg.leg ? lit(drawn) : drawn;
}

/** What supports the question, or what cuts against it, in the reading shown. */
function legsOf(
  view: QuestionView,
  question: Question,
  shown: Shown,
  role: Leg["role"],
  over: View | null,
  foot: View | null,
): View {
  const { every } = view.memory;
  const legs = shownOf(shown.basis.legs, every);
  const all = shown.basis.legs.filter((leg) => leg.role === role);
  const here = legs.filter((leg) => leg.role === role);
  const missing = all.length - here.length;
  return section(
    role === "supports" ? "screen.question.supports" : "screen.question.cuts-against",
    layout(
      "stack",
      over,
      all.length === 0
        ? empty(role === "supports" ? "screen.question.supports-none" : "screen.question.cuts-none")
        : layout("sheet", ...here.map((leg) => legRow(view, question, shown, legs, leg))),
      missing === 0
        ? null
        : layout(
            "acts",
            press({
              key: role,
              label: { key: "screen.question.show-rest", values: { count: missing } },
              means: "screen.question.show-rest-means",
              tone: "quiet",
              does: () => view.remember({ every: true }),
            }),
          ),
      foot,
    ),
    { means: role === "supports" ? "screen.question.supports-means" : "screen.question.cuts-means" },
  );
}

/** Supports, with which reading is shown over it and what the answer rests on under it; another team's findings
 *  (`between`); and Cuts against. */
export function evidence(
  view: QuestionView,
  question: Question,
  shown: Shown,
  over: View | null,
  under: View | null,
  between: View | null,
): View {
  const legs = shownOf(shown.basis.legs, view.memory.every);
  const marks = marksRead(shown, legs);
  return together(
    legsOf(view, question, shown, "supports", over, under),
    between,
    legsOf(view, question, shown, "cuts_against", null, null),
    shown.basis.withheld ? layout("note", said("screen.question.basis-withheld")) : null,
    marks !== null && (marks.is === "refused" || marks.is === "unreached")
      ? layout("small", together(said("screen.question.marks-unread"), space, untold(marks)))
      : null,
    legs.length > 0 && (shown.bearing.is === "refused" || shown.bearing.is === "unreached")
      ? layout("small", together(said("screen.question.bias-unread"), space, untold(shown.bearing)))
      : null,
  );
}
