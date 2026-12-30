// Project: another team's case, done again here under this project's own lens and set beside the original.

import { codeWord } from "@civicsmith/edge-words";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import {
  act,
  field,
  form,
  gap,
  grade,
  layout,
  list,
  press,
  row,
  said,
  section,
  state,
  strength,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asked, byAndWhen, choicesOf, joined, line, sentences, space, turning, wentFrom } from "./parts.ts";
import { isIn, type ProjectView, questionKnown } from "./project-seen.ts";

type Compared = Answer<"readRerun">;
type Finding = Compared["items"][number];
type Pair = Finding["paired"][number];

/** A strength as an edition froze it, or as this project reads it, testimony beside only where there is some. */
function strengthShown(one: FrozenStrength | "undetermined" | null, phrase: View): View {
  if (one === null) return together(phrase, space, said("screen.project.rerun-no-strength"));
  if (one === "undetermined") return together(phrase, space, undetermined(said("screen.project.strength-unread")));
  const axes = (["capture", "connection", "testimony"] as const).filter(
    (axis) => axis !== "testimony" || one[axis].state !== "unrated",
  );
  return strength({
    phrase,
    weakest: null,
    grades: axes.map((axis) => {
      const { state: how, letter } = one[axis];
      return how === "graded"
        ? grade({ scale: axis, letter })
        : how === "unrated"
          ? gap("unrated")
          : undetermined(said(codeWord("basis", "inherited")));
    }),
  });
}

/** Why the two part, as far as that can be told: by the lens alone where they no longer part under this project's. */
// canon:jkcfra — How regrade and rerun work
function parting({ parts, partsBeyondLens }: Pair): View {
  if (parts === "undetermined" || partsBeyondLens === "undetermined")
    return undetermined(said("screen.project.rerun-parts-untold"));
  if (parts.length === 0) return said("screen.project.rerun-same");
  if (partsBeyondLens.length === 0) return said("screen.project.rerun-lens");
  return together(
    said("screen.project.rerun-beyond"),
    space,
    joined(partsBeyondLens.map((axis) => said(codeWord("basis", axis)))),
  );
}

function pairs(view: ProjectView, rerun: string, isLive: boolean, { finding, paired }: Finding): View {
  const { drawn } = view.readings;
  const [ref, name] = [String(finding.finding), `pair-${finding.finding}`];
  const read = choicesOf([drawn, drawn.is === "read" && drawn.value.next !== null]);
  const others =
    drawn.is === "read"
      ? drawn.value.items.filter(
          ({ question, state: how }) => how !== "left" && !paired.some((one) => one.question === question),
        )
      : [];
  return together(
    ...paired.map((one) =>
      together(
        layout("small", strong(said("screen.project.rerun-ours"))),
        one.claim === null ? questionKnown(view, one.question) : written(one.claim),
        one.claim === null ? layout("small", said("screen.project.rerun-unconcluded")) : null,
        layout("small", strengthShown(one.own, said("screen.project.rerun-as-ours"))),
        wentFrom(view, one.removed),
        layout("small", sentences(parting(one), byAndWhen(one))),
        isLive
          ? act(OPS.pairFinding, {
              key: `${ref}-${one.question}`,
              label: "screen.project.rerun-unpair",
              tone: "quiet",
              args: () => ({ rerun, finding: ref, question: one.question, paired: false }),
            })
          : null,
      ),
    ),
    !isLive || others.length === 0
      ? isLive
        ? read.instead
        : null
      : form(
          field({
            name,
            label: "screen.project.rerun-which",
            takes: {
              one: others.map(({ question }) => ({ value: String(question), words: questionKnown(view, question) })),
            },
            choices: "menu",
          }),
          read.beside,
          act(OPS.pairFinding, {
            key: ref,
            label: "screen.project.rerun-pair",
            args: ({ chosen }) => {
              const question = chosen(name);
              return question === null
                ? { missing: "screen.objective.question-needed" }
                : { rerun, finding: ref, question, paired: true };
            },
          }),
        ),
  );
}

type Lenses = Exclude<Compared["lenses"], string>;
const statements = (
  title: "screen.project.rerun-only-theirs" | "screen.project.rerun-only-ours",
  all: Lenses["onlyOwn"],
) =>
  all.length === 0 ? null : together(layout("small", strong(said(title))), list(all.map(({ text }) => written(text))));

/** How the edition stands with its publisher, as far as its pages were read here. What was verified is told as so, and
 *  what those pages only list as their word; and where nobody read their docket whole, nothing seen says nothing. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:8ghvb1 — Undetermined is a first-class answer
function publisherSaid({
  lists,
  newer,
  unverified,
  withdrawn,
  listed,
  taken,
  laterMissing,
  readAt,
}: Compared["publisher"]): View {
  const note = (words: Parameters<typeof said>[0]): View => layout("note", said(words));
  return together(
    withdrawn !== null ? note("screen.project.rerun-withdrawn") : null,
    withdrawn === null && listed !== null ? note("screen.project.rerun-listed") : null,
    lists === "another_text" || lists === "no_such_edition" ? note(codeWord("import-keeping", lists)) : null,
    newer !== null
      ? note(newer.takenBack === null ? "screen.project.rerun-newer" : "screen.project.rerun-newer-back")
      : null,
    newer === null && unverified !== null ? note("screen.project.rerun-newer-listed") : null,
    taken !== null ? note("screen.project.rerun-taken") : null,
    laterMissing !== null ? note(codeWord("import-keeping", laterMissing.numbers)) : null,
    readAt === null ? note("screen.project.rerun-unread") : null,
  );
}

/** The original and this project's work, finding by finding, after how the two lenses differ. */
// canon:hdsv5x — Regrade a case under another lens, or rerun another team's work
function beside(view: ProjectView, { items, next, lenses, rerun, publisher }: Compared): View {
  const isLive = rerun.ended === null && isIn(view);
  const on = view.memory.comparing?.on ?? [];
  return together(
    publisherSaid(publisher),
    typeof lenses === "string"
      ? undetermined(said("screen.project.rerun-lens-untold"))
      : lenses.onlySource.length === 0 && lenses.onlyOwn.length === 0
        ? layout("small", said("screen.project.rerun-same-lens"))
        : together(
            statements("screen.project.rerun-only-theirs", lenses.onlySource),
            statements("screen.project.rerun-only-ours", lenses.onlyOwn),
          ),
    layout(
      "sheet",
      ...items.map((one) =>
        row({
          key: String(one.finding.finding),
          mark: withIcon("finding"),
          words: written(one.claim),
          says: together(
            layout("small", strengthShown(one.published, said("screen.project.rerun-published"))),
            layout("small", strengthShown(one.underOwnLens, said("screen.project.rerun-under-ours"))),
            pairs(view, rerun.rerun, isLive, one),
          ),
        }),
      ),
    ),
    turning("compared", on, next, (to) => view.remember({ comparing: { rerun: rerun.rerun, on: to } })),
    layout("small", said("screen.project.rerun-limit")),
  );
}

/** The cases of other teams that this project does again; nothing where it does none. */
export function reruns(view: ProjectView): View | null {
  const { memory, readings, remember } = view;
  const read = readings.reruns;
  if (read.is !== "read")
    return read.is === "waiting"
      ? null
      : section(
          "screen.project.reruns",
          state(read, () => null),
        );
  if (read.value.items.length === 0) return null;
  return section(
    "screen.project.reruns",
    together(
      layout(
        "sheet",
        ...read.value.items.map(({ rerun, of, ended, ...one }) =>
          row({
            key: rerun,
            mark: withIcon("case"),
            words: strong(said({ key: "screen.project.rerun-of", values: { number: of.edition } })),
            beneath: line(byAndWhen(one), ended === null ? null : said("screen.project.rerun-ended")),
            end:
              memory.comparing?.rerun === rerun
                ? null
                : press({
                    key: rerun,
                    label: "screen.project.rerun-compare",
                    means: "screen.project.rerun-compare-means",
                    does: () => remember({ comparing: { rerun, on: [] } }),
                  }),
          }),
        ),
      ),
      read.value.next === null ? null : layout("small", said("screen.project.since-more")),
      memory.comparing === null ? null : state(asked(readings.compared), (all) => beside(view, all)),
    ),
    { means: "screen.project.reruns-means" },
  );
}
