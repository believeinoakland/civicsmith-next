// What moved under the question since it was written, for the team and for the project that concluded on it: each cause by
// what it is and when, recording that a member looked again, and who did before.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  empty,
  grade,
  layout,
  list,
  moment,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  subsection,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { courtOver, isWorked, told } from "./acting.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, byWhom, line, space, turning, valueIn, wentFrom } from "./parts.ts";
import { knownIn, type Question, type QuestionView, type Stance, stanceIn } from "./seen.ts";
import { type Known, keyOf, nameOf, type Target } from "./targets.ts";

type Moves = Answer<"reevaluationOf">;
type Cause = Moves["causes"][number];
type Unread = Moves["unread"][number];
type Letter = Extract<Cause, { readonly why: "weakened" }>["now"];

/** What moved, by its name where that was read, else by its kind. */
const targetNamed = (target: unknown, known: Known, question: string): View => {
  const plain = target as Target;
  return known(keyOf(plain)).is === "read" ? nameOf(plain, known, question) : said(codeWord("basis", plain.kind));
};

const letterOf = (axis: "capture" | "connection" | "testimony", { letter, state: stands }: Letter): View =>
  stands === "graded" && letter !== null
    ? grade({ scale: axis, letter: String(letter) as "A" | "B" | "C" | "D", short: true })
    : said(stands === "unrated" ? "mark.gap.unrated.name" : "mark.gap.undetermined.name");
/** What a cause says beyond its kind: the letters before and now, the editions, the two that conflict. */
function details(cause: Cause): View | null {
  const fell = (was: Letter, now: Letter, axis: "capture" | "connection" | "testimony"): View =>
    together(letterOf(axis, was), called(" → "), letterOf(axis, now));
  const both = (candidate: string): View =>
    thing({
      kind: "contradiction",
      id: candidate,
      name: said("screen.question.see-both"),
      card: [said("screen.document.contradiction-card")],
    });
  switch (cause.why) {
    case "rests_on_weaker":
      return fell(cause.cited, cause.now, cause.axis);
    case "weakened":
      return fell(cause.frozen, cause.now, cause.axis);
    case "later_edition":
      return said({ key: "screen.question.edition-from-to", values: { cited: cause.cited, latest: cause.latest } });
    case "edition_withdrawn":
      return said({ key: "screen.question.edition-n", values: { edition: cause.cited } });
    case "found_wrong":
      return line(
        both(cause.candidate),
        together(said("screen.question.found-by"), space, called(cause.by)),
        cause.reason === null ? said("screen.question.reason-removed") : written(`“${cause.reason}”`),
      );
    case "conflict_found":
      return both(cause.candidate);
    default:
      return null;
  }
}

/** One cause in a line: what became of what, and since when. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
const causeShown = (cause: Cause, known: Known, question: string): View =>
  line(
    said(codeWord("reevaluation", cause.why)),
    cause.target === null ? null : targetNamed(cause.target, known, question),
    cause.since === null
      ? said("screen.question.since-untold")
      : together(said("screen.question.since"), space, moment(cause.since)),
    details(cause),
  );
/** What couldn't be read, so that whether it moved can't be told. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
const unreadShown = (one: Unread, known: Known, question: string): View =>
  layout(
    "small",
    "target" in one
      ? targetNamed(one.target, known, question)
      : said({ key: "screen.question.edition-n", values: { edition: one.edition.edition } }),
    called(": "),
    undetermined(said("screen.question.moved-untold")),
  );

/** Recording that a member looked again, with what they found: at one cause, or at all that are listed. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
const lookingAgain = (view: QuestionView, question: string, causes: Moves["causes"]): View =>
  act(OPS.recordReevaluation, {
    key: causes.map(({ cause }) => cause).join(),
    label: causes.length > 1 ? "screen.question.record-looked-all" : "screen.question.record-looked",
    args: ({ reason }) => ({
      question,
      causes: causes.map(({ cause }) => cause),
      note: { words: reason, drafted: null },
    }),
    ...told(view, OPS.recordReevaluation),
  });

/** What the project is to look at again, on the reading it stands on: where it concluded, with the act that says that its
 *  conclusion stands; else for whoever concludes next, by which it is settled. It closes nothing for the team. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
function forProject(view: QuestionView, question: string, { stance, lookAgain }: Stance): View | null {
  const { causes, unread, withheld, stamp } = lookAgain;
  const project = view.address.within;
  if (project === null || !isMoved(lookAgain)) return null;
  // What a cause names is called as the team's own causes have it, where those were read.
  const moved = valueIn(view.readings.moved);
  const known: Known = moved === null ? () => ({ is: "waiting" }) : knownIn("moved", moved);
  return subsection(
    "screen.question.moved-for-project",
    list(
      causes.map((one) =>
        one.is === "finding"
          ? together(
              causeShown(one.cause, known, question),
              // The team's own list, above, says it of the causes that are there too.
              moved?.given.causes.some(({ cause }) => cause === one.cause.cause)
                ? null
                : wentFrom(view, question, one.cause.removed ?? []),
            )
          : line(said(codeWord("project-stances", one.is)), one.at === null ? null : moment(one.at)),
      ),
    ),
    ...unread.map((one) =>
      typeof one === "string"
        ? layout("small", undetermined(said(codeWord("project-stances", one))))
        : unreadShown(one, known, question),
    ),
    withheld ? layout("small", said("screen.question.moved-withheld")) : null,
    stance.conclusion === null
      ? layout("small", said("screen.question.moved-settled"))
      : together(
          courtOver(view, OPS.lookedAgain),
          layout(
            "acts",
            act(OPS.lookedAgain, {
              label: "screen.question.still-stands",
              args: ({ reason }) => ({
                project,
                question,
                note: { words: reason, drafted: null },
                seen: stamp,
                was: stance.act,
              }),
              ...told(view, OPS.lookedAgain),
            }),
          ),
        ),
  );
}
const isMoved = ({ causes, unread, withheld }: Stance["lookAgain"]): boolean =>
  causes.length + unread.length > 0 || withheld;

/** Every finding that needs a second look, of the project or of the whole team, once a member asks. */
function elsewhere(view: QuestionView): View {
  const { memory, readings, remember, address } = view;
  const { elsewhere: turned } = memory;
  if (turned === null)
    return layout(
      "acts",
      press({
        key: "elsewhere",
        label: "screen.question.see-second-looks",
        means: "screen.question.see-second-looks-means",
        does: () => remember({ elsewhere: [] }),
      }),
    );
  return subsection(
    address.within === null ? "screen.question.second-looks" : "screen.question.second-looks-here",
    state(asked(readings.movedElsewhere), (read) => {
      const { given } = read;
      return [
        given.items.length === 0
          ? empty("screen.question.second-looks-none")
          : layout(
              "sheet",
              ...given.items.map(({ question, causes, unread }, at) => {
                const told = valueIn(read.each[at]);
                const name =
                  told?.of === "question"
                    ? written(told.question.claim ?? told.question.words)
                    : said("screen.question.a-question");
                return row({
                  key: `second-${question}`,
                  mark: withIcon("clock", called("")),
                  words: thing({ kind: "question", id: question, name, card: [name, said("screen.question.card")] }),
                  beneath: [
                    ...causes.map(({ why }) => layout("small", said(codeWord("reevaluation", why)))),
                    wentFrom(
                      view,
                      question,
                      causes.flatMap(({ removed = [] }) => removed),
                    ),
                  ],
                  says:
                    unread.length === 0 ? null : layout("small", undetermined(said("screen.question.moved-untold"))),
                });
              }),
            ),
        layout(
          "small",
          given.asOf === null
            ? said("screen.question.not-all-looked")
            : together(said("screen.question.all-looked"), space, moment(given.asOf)),
        ),
        turning("elsewhere", turned, given.next, (to) => remember({ elsewhere: to })),
      ];
    }),
  );
}

/** What needs a second look here. That nothing is listed says only that nothing of what was read has moved: whether a newer
 *  copy holds a cited passage is asked at the passage. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
export function secondLook(view: QuestionView, question: Question): View | null {
  if (!isWorked(question)) return null;
  const id = question.question;
  const stance = stanceIn(view);
  const nothing: Phrase = "screen.question.moved-none";
  return section(
    "screen.question.second-look",
    together(
      state(view.readings.moved, (read) => {
        const known = knownIn("moved", read);
        const { causes, unread, closed } = read.given;
        return [
          causes.length + unread.length === 0 && (stance === null || !isMoved(stance.lookAgain))
            ? layout("small", said(nothing))
            : null,
          causes.length === 0 ? null : courtOver(view, OPS.recordReevaluation),
          causes.length + closed.length === 0
            ? null
            : layout(
                "sheet",
                ...causes.map((cause) =>
                  row({
                    key: cause.cause,
                    mark: withIcon("clock", called("")),
                    words: said(codeWord("reevaluation", cause.why)),
                    beneath: line(
                      cause.target === null ? null : targetNamed(cause.target, known, id),
                      cause.since === null
                        ? said("screen.question.since-untold")
                        : together(said("screen.question.since"), space, moment(cause.since)),
                      details(cause),
                    ),
                    says: together(
                      wentFrom(view, id, cause.removed ?? []),
                      layout("acts", lookingAgain(view, id, [cause])),
                    ),
                  }),
                ),
                ...closed.slice(0, CLOSED).map(({ cause, by, at, note }) =>
                  row({
                    key: `closed-${cause.cause}-${at}`,
                    mark: withIcon("accepted", called("")),
                    words: together(
                      said("screen.question.looked-again-by"),
                      space,
                      byWhom(by, at),
                      called(": "),
                      note.words === null ? said("screen.question.words-removed") : written(`“${note.words}”`),
                    ),
                    beneath: together(causeShown(cause, known, id), wentFrom(view, id, cause.removed ?? [])),
                  }),
                ),
              ),
          ...unread.map((one) => unreadShown(one, known, id)),
          causes.length < 2 ? null : layout("acts", lookingAgain(view, id, causes)),
        ];
      }),
      // Concluding settles what is listed here (`conclude`), so it stands whatever came of the team's own.
      stance === null ? null : forProject(view, id, stance),
      elsewhere(view),
    ),
    { means: "screen.question.second-look-means" },
  );
}
/** How many of the second looks taken are shown, the newest first. */
const CLOSED = 10;
