// What passes between projects over a contradiction: asking that it be settled, and what each says to the others. Of one
// whose other side a member may not see, only their own side is drawn, and nothing of the other.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  empty,
  expunged,
  field,
  form,
  heading,
  layout,
  list,
  moment,
  type Phrase,
  paragraph,
  row,
  said,
  section,
  state,
  thing,
  together,
  turnedAway,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Candidate, Conflict, TensionView } from "./contradiction.ts";
import { sideShown, standingsIn } from "./contradiction.ts";
import { OPS } from "./ops.ts";
import { line, projectNamed, sentences, space, turning } from "./parts.ts";

type Asking = Pick<Candidate["asking"][number], "asked" | "askedByAnother" | "named" | "everyoneAsked">;

/** Each time that a project's own words were removed for good, as its members alone are told: by whom, when and why. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const removals = (all: NonNullable<Asking["asked"]>["expunged"]): View | null =>
  all.length === 0
    ? null
    : together(
        ...all.map(({ by, at, reason }) =>
          paragraph(
            sentences(
              together(said({ key: "screen.contradiction.words-removed", values: { member: by } }), space, moment(at)),
              reason === null ? expunged : written(reason),
            ),
          ),
        ),
      );

/** Asking for a project that the contradiction be settled. That the others are told so can't be taken back, and that
 *  every project is then named is said before the press; and `forGood`, what else it opens, by the act itself. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export function asking(
  view: TensionView,
  candidate: string,
  project: string,
  { asked, askedByAnother }: Asking,
  forGood: readonly Phrase[] = [],
): View {
  return asked !== null
    ? together(
        paragraph(
          said({ key: "screen.contradiction.asked-by", values: { member: asked.by } }),
          space,
          moment(asked.at),
        ),
        asked.words === null ? null : paragraph(written(asked.words)),
        removals(asked.expunged),
      )
    : form(
        layout("note", said("screen.contradiction.ask-says")),
        askedByAnother ? layout("small", said("screen.contradiction.asked-by-another")) : null,
        field({
          name: `ask-words-${project}`,
          label: "screen.contradiction.ask-words",
          help: "screen.contradiction.ask-words-help",
          takes: "lines",
          ownWords: true,
        }),
        view.offers(OPS.askToResolve) ? layout("small", said("screen.contradiction.ask-for-good")) : null,
        act(OPS.askToResolve, {
          key: project,
          forGood: () => forGood,
          args: ({ typed }) => ({ project, candidate, words: typed(`ask-words-${project}`).trim() || null }),
        }),
      );
}

/** The projects that are named, and what each said to the others. */
export function betweenProjects(
  view: TensionView,
  candidate: string,
  project: string,
  one: Asking,
  ended: boolean,
): View {
  const { memory, remember, readings, me } = view;
  const standings = standingsIn(view);
  if (one.asked === null) return together();
  return together(
    one.named.length === 0
      ? layout("small", said("screen.contradiction.not-yet-named"))
      : section(
          "screen.contradiction.projects",
          layout(
            "sheet",
            ...one.named.map((id) => row({ key: id, mark: withIcon("group"), words: projectNamed(id, standings) })),
          ),
        ),
    section(
      "screen.contradiction.responses",
      state(readings.responses, ({ items, next }) =>
        together(
          items.length === 0
            ? empty("screen.contradiction.no-responses")
            : layout(
                "sheet",
                ...items.map(({ project: from, text, cover, reach, at, by, expunged: removed }, index) =>
                  row({
                    key: `response-${at}-${index}`,
                    mark: withIcon("testimony"),
                    words: text === null ? expunged : written(text),
                    beneath: [
                      from === project ? said("screen.contradiction.your-project") : projectNamed(from, standings),
                      by === null ? null : called(by),
                      cover === null
                        ? null
                        : cover.name === null
                          ? said("screen.letter.cover-not-shown")
                          : said({ key: "screen.contradiction.under-cover", values: { cover: cover.name } }),
                      reach === null ? null : said({ key: "screen.contradiction.reach-at", values: { reach } }),
                      moment(at),
                    ],
                    ...(removed.length > 0 && { says: removals(removed) }),
                  }),
                ),
              ),
          turning("responses", memory.responses, next, (to) => remember({ responses: to })),
        ),
      ),
    ),
    ended || !view.offers(OPS.respondToConflict)
      ? null
      : section(
          "screen.contradiction.respond",
          form(
            field({
              name: "response",
              label: "screen.contradiction.response",
              help: "screen.contradiction.response-help",
              takes: "lines",
              ownWords: true,
            }),
            // Nothing of the member goes with it that they did not tick or write.
            // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
            me?.cover == null
              ? null
              : field({
                  name: "share",
                  label: "screen.contradiction.share",
                  help: "screen.letter.cover-compared",
                  takes: { any: [{ value: "cover", words: said("screen.contradiction.share-cover") }] },
                  choices: "plain",
                }),
            field({
              name: "reach",
              label: "screen.contradiction.reach",
              help: "screen.contradiction.reach-help",
              takes: "line",
            }),
            layout("note", said("screen.contradiction.respond-says")),
            act(OPS.respondToConflict, {
              key: project,
              phone: "larger",
              args: ({ typed, ticked }) => {
                const text = typed("response").trim();
                return text === ""
                  ? { missing: "screen.contradiction.response-needed" }
                  : {
                      project,
                      candidate,
                      text,
                      share: { cover: ticked("share").includes("cover"), reach: typed("reach").trim() || null },
                    };
              },
            }),
          ),
        ),
  );
}

/** Where the side lies in the project's own work. */
const lies = ({ liesAt, liesElsewhere }: Conflict): View =>
  together(
    list(
      liesAt.map(({ question, leg }) =>
        line(
          thing({
            kind: "question",
            id: question,
            name: said("screen.document.a-question"),
            card: [said("screen.document.question-card")],
          }),
          leg === null ? said("screen.contradiction.is-its-claim") : null,
        ),
      ),
    ),
    liesElsewhere ? layout("small", said("screen.contradiction.lies-elsewhere")) : null,
  );

/** The part of a project in a contradiction with a record the member may not see. */
// canon:8x26f7 — Two documents in tension
export function unseenConflict(view: TensionView, candidate: string, project: string): View {
  const { memory, remember, readings } = view;
  const { unseen } = readings;
  const found = unseen.is === "read" ? unseen.value.items.find((one) => one.candidate === candidate) : undefined;
  const known = found?.everyoneAsked === true;
  return together(
    heading(
      "screen.contradiction.purpose",
      known ? "screen.contradiction.between-title" : "screen.contradiction.unseen-title",
      said(known ? "screen.contradiction.between-says" : "screen.contradiction.unseen-says"),
    ),
    state(unseen, ({ next }) =>
      found === undefined
        ? together(
            turnedAway(said("screen.contradiction.not-found")),
            turning("unseen", memory.unseen, next, (to) => remember({ unseen: to })),
          )
        : together(
            sideShown(view, "screen.contradiction.your-side", found.side, true),
            section("screen.contradiction.where-it-lies", lies(found)),
            found.standing === "stands"
              ? null
              : layout("note", sentences(said(codeWord("contradiction", found.standing)))),
            found.standing !== "stands" && found.asked === null
              ? null
              : section("screen.contradiction.what-you-can-do", asking(view, candidate, project, found)),
            betweenProjects(view, candidate, project, found, found.standing !== "stands"),
          ),
    ),
  );
}
