// Start an action: what it rests on or carries further, and what each of that is worth.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  layout,
  moment,
  press,
  type Reading,
  row,
  said,
  section,
  subsection,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { choosingHeld } from "./choosing.ts";
import type { Answer } from "./ops.ts";
import {
  asked,
  choicesOf,
  type InLanguage,
  isUnread,
  line,
  maybe,
  note,
  small,
  subjectNamed,
  valueOf,
  wentFrom,
  wordsOf,
} from "./parts.ts";
import { determinationsOf, type Memory, type Rest, type StartView } from "./start-seen.ts";
import { goneFrom, type StatedReads, standingSaid, statedIn, statesToCarry } from "./stating.ts";
import { determinedApart } from "./told-apart.ts";
import { strengthOf } from "./worth.ts";

type Kept = Pick<Memory, "rests" | "states" | "looking" | "texts">;
/** What a screen on which it is chosen reads and keeps. */
export type RestsView = InLanguage & {
  readonly memory: Kept;
  readonly remember: (some: Partial<Pick<Memory, "rests" | "states" | "looking">>) => void;
  readonly readings: Pick<
    StartView["readings"],
    "evidence" | "determined" | "determinedApart" | "successes" | "held"
  > & {
    readonly [K in keyof StatedReads]?: Reading<StatedReads[K]>;
  };
};

const KIND = {
  question: "screen.find.kind-question",
  document: "screen.find.kind-document",
  determination: "screen.start-action.a-determination",
  success: "screen.start-action.a-success",
} as const;
const nameOf = ({ id, kind, name }: Rest): View => {
  const shown =
    name === "" ? said(KIND[kind]) : kind === "question" || kind === "success" ? written(name) : called(name);
  return thing({ kind, id, name: shown, card: [shown, said(KIND[kind])] });
};

/** What one is worth as it stands: a question by the project's own reading; a determination by how it stands, since what
 *  Civicsmith states of its rules is chosen by itself, and by what went of what it was worked out from. What can't be told
 *  is said. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
function worthOf(view: RestsView, { kind, id }: Rest): ViewPart {
  const { readings } = view;
  if (kind === "question") {
    const drawn = valueOf(asked(readings.evidence))?.items.find(({ question }) => String(question) === id);
    if (drawn !== undefined) return strengthOf(drawn.reading);
    if (readings.evidence === undefined) return small(said("screen.start-action.worth-no-project"));
    if (readings.evidence.is === "waiting") return null;
    return isUnread(readings.evidence) || valueOf(asked(readings.evidence))?.next !== null
      ? undetermined(said("screen.start-action.worth-unread"))
      : small(said("screen.start-action.worth-not-drawn"));
  }
  if (kind !== "determination") return null;
  const told = statedIn(readings, id);
  const judged = valueOf(told);
  return judged !== null
    ? together(standingSaid(judged), wentFrom(view, goneFrom(judged)))
    : isUnread(told)
      ? undetermined(said("screen.start-action.worth-unread"))
      : null;
}

/** What there is of a determination in a line, which has no name of its own: of how many rules it is, and when it was made.
 *  What Civicsmith states of each has no room there, so no outcome is told. */
export const listedSaid = ({ norms, at }: Answer<"determinations">["items"][number]): View =>
  line(said({ key: "screen.start-action.of-rules", values: { count: norms.length } }), moment(at));

/** The project's determinations and success records, each to be taken with a press; whatever is there already is left out. */
function ofProject(view: RestsView, take: (rest: Omit<Rest, "as">) => void): View | null {
  const { readings, memory } = view;
  if (readings.determined === undefined) return null;
  const { determined, successes } = readings;
  const isIn = (id: string): boolean => memory.rests.some((rest) => rest.id === id);
  const taking = (rest: Omit<Rest, "as">): View =>
    press({
      key: `take-${rest.id}`,
      label: "screen.find.choose-it",
      means: "screen.find.choose-it-means",
      does: () => take(rest),
    });
  const found = valueOf(determined);
  const labels = found?.each[0];
  const rows = [
    ...(found?.given.items ?? []).map((one) => ({
      id: String(one.determination),
      kind: "determination" as const,
      name: valueOf(labels)?.find(({ id }) => String(id) === String(one.act.office))?.label ?? "",
      words: together(said(KIND.determination), called(": "), subjectNamed(labels, String(one.act.office))),
      beneath: layout("stack", determinedApart(readings.determinedApart, String(one.act.office)), listedSaid(one)),
    })),
    ...(valueOf(asked(successes))?.items ?? []).map((one) => ({
      id: String(one.success),
      kind: "success" as const,
      name: one.says.words ?? "",
      words: together(said(KIND.success), called(": "), wordsOf(one.says)),
      beneath: moment(one.at),
    })),
  ].filter(({ id }) => !isIn(id));
  const { beside, instead } = choicesOf(
    [determined, found !== null && found.given.next !== null],
    [successes, valueOf(asked(successes))?.next != null],
  );
  if (rows.length === 0) return instead;
  return subsection(
    "screen.start-action.of-project",
    together(
      layout(
        "sheet",
        ...rows.map(({ id, kind, name, words, beneath }) =>
          row({ key: id, words, beneath, end: taking({ id, kind, name }) }),
        ),
      ),
      beside,
    ),
  );
}

// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function restsOn(view: RestsView): View {
  const { memory, readings, remember } = view;
  const take = (rest: Omit<Rest, "as">): void =>
    remember({
      looking: null,
      rests: memory.rests.some(({ id }) => id === rest.id) ? memory.rests : [...memory.rests, { ...rest, as: null }],
    });
  return section(
    "screen.start-action.rests",
    layout(
      "stack",
      note(said("screen.start-action.rests-says")),
      memory.rests.length === 0
        ? null
        : layout(
            "sheet",
            ...memory.rests.map((rest) =>
              row({
                key: rest.id,
                words: nameOf(rest),
                beneath: together(small(said(KIND[rest.kind])), worthOf(view, rest)),
                says: field({
                  name: `as-${rest.id}`,
                  label: "screen.start-action.link",
                  takes: {
                    one: (["rests_on", "advances"] as const).map((value) => ({
                      value,
                      words: said(codeWord("action", value)),
                    })),
                  },
                  choices: "plain",
                  atOnce: {
                    stands: rest.as ?? "",
                    choose: (value) =>
                      remember({
                        rests: memory.rests.map((one) =>
                          one.id === rest.id ? { ...one, as: value === "advances" ? value : "rests_on" } : one,
                        ),
                      }),
                  },
                }),
                end: press({
                  key: `off-${rest.id}`,
                  label: "screen.start-action.take-off",
                  means: "screen.start-action.take-off-means",
                  tone: "quiet",
                  does: () => remember({ rests: memory.rests.filter(({ id }) => id !== rest.id) }),
                }),
              }),
            ),
          ),
      choosingHeld({
        name: "rests",
        label: "screen.start-action.rests-look",
        help: "screen.start-action.rests-look-help",
        looking: memory.looking,
        look: (looking) => remember({ looking }),
        found: maybe(readings.held),
        choose: ({ id, kind, name }) => take({ id, kind, name }),
      }),
      ofProject(view, take),
    ),
  );
}

/** Which of Civicsmith's statements it carries, of the determinations it rests on. */
export const whatItCarries = (view: RestsView): View =>
  statesToCarry({
    of: determinationsOf(view.memory),
    carried: view.memory.states,
    keep: (states) => view.remember({ states }),
    read: (determination) => statedIn(view.readings, determination),
  });
export const carries = (view: RestsView): View =>
  section("screen.start-action.states", whatItCarries(view), { means: "screen.start-action.states-means" });
