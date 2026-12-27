// Start an action: what it rests on or carries further, and what each of that is worth.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  layout,
  moment,
  press,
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
  isUnread,
  joined,
  line,
  maybe,
  note,
  small,
  subjectNamed,
  valueOf,
  wordsOf,
} from "./parts.ts";
import type { Memory, Rest, StartView } from "./start-seen.ts";
import { breachSaid, strengthOf } from "./worth.ts";

type Kept = Pick<Memory, "rests" | "looking" | "texts">;
/** What a screen on which it is chosen reads and keeps. */
export type RestsView = {
  readonly memory: Kept;
  readonly remember: (some: Partial<Pick<Memory, "rests" | "looking">>) => void;
  readonly readings: Pick<StartView["readings"], "evidence" | "judged" | "determined" | "successes" | "held">;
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

/** What one is worth as it stands: from the project's own reading of a question, and from what starting would find of a
 *  determination. What can't be told is said. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
function worthOf({ readings, memory }: RestsView, { kind, id }: Rest): ViewPart {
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
  const judged = valueOf(asked(readings.judged))?.given.rests.find(
    ({ on }) => "determination" in on && String(on.determination) === id,
  );
  if (judged !== undefined && "breach" in judged.on) return breachSaid(judged.on.breach.is);
  return memory.texts.name === undefined
    ? null
    : isUnread(readings.judged)
      ? undetermined(said("screen.start-action.worth-unread"))
      : null;
}

/** A determination in a line, which has no name of its own: how the act stood to each rule, whose act it was, and when it
 *  was found. */
type Listed = Answer<"determinations">["items"][number];
const outcomes = ({ norms }: Listed): View =>
  joined([...new Set(norms.map(({ outcome }) => outcome))].map((one) => said(codeWord("determinations", one))));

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
      beneath: line(outcomes(one), moment(one.at)),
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
