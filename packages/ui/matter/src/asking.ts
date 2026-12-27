// Asking for what an outcome misses: the team's question for it, a new one or one that is open already. What it finds is
// brought to the rule's question like anything else.

import { act, field, form, layout, press, said, strong, subsection, type View, written } from "@civicsmith/ui-shell";
import { leavingForm } from "./laying.ts";
import {
  type AskingMade,
  actAndRule,
  fieldOf,
  missingPlace,
  type Needs,
  openForm,
  remakeOf,
  settled,
} from "./laying-seen.ts";
import { type Known, type MatterView, wording } from "./matter-seen.ts";
import { nowNaming, whomIn } from "./naming.ts";
import { OPS } from "./ops.ts";
import { asked, choicesOf, choosingAtOnce, courtBefore, small, valueIn } from "./parts.ts";
import type { Rule } from "./rule-seen.ts";

/** Asking for one thing that is missing. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export function askingPress(view: MatterView, { judged }: Known, rule: Rule, needs: Needs): View | null {
  const pair = actAndRule(judged, rule);
  const place = missingPlace(rule, needs);
  return pair === null
    ? null
    : press({
        key: `ask ${place}`,
        label: "screen.matter.ask-for-it",
        means: "screen.matter.opens-form-means",
        does: () => openForm(view, { of: pair, place, does: "ask", needs, by: null }),
      });
}

/** The project's open questions, one of which may be what is asked. */
function openQuestions(view: MatterView, made: AskingMade): View {
  const reading = asked(view.readings.open);
  const read = valueIn(reading);
  const all = read?.items ?? [];
  const { beside, instead } = choicesOf([reading, (read?.next ?? null) !== null]);
  return all.length === 0
    ? (instead ?? small(said("screen.matter.no-open-question")))
    : layout(
        "stack",
        field({
          name: fieldOf(made, "ask-which"),
          label: "screen.matter.ask-which",
          takes: { one: all.map(({ question, words }) => ({ value: String(question), words: written(words) })) },
          choices: "plain",
        }),
        beside,
      );
}

/** The form for it: what is missing stands above it, in its row. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export function askingForm(view: MatterView, made: AskingMade, wants: View): View {
  const remake = remakeOf(view, made);
  const naming = fieldOf(made, "ask");
  const whom = whomIn(view, naming);
  const court = courtBefore(view.readings.court, "ask_for_missing");
  const words = fieldOf(made, "ask-words");
  return subsection(
    "screen.matter.ask-for-it",
    form(
      layout("note", said("screen.matter.ask-says")),
      strong(wants),
      choosingAtOnce({
        name: fieldOf(made, "ask-by"),
        label: "screen.matter.ask-by",
        all: [
          { value: "new", words: said("screen.matter.ask-new-one") },
          { value: "held", words: said("screen.matter.ask-held") },
        ],
        stands: made.by,
        choose: (value) => remake({ by: value === "held" ? "held" : "new" }),
      }),
      made.by === "held" ? openQuestions(view, made) : null,
      made.by !== "new"
        ? null
        : field({
            name: words,
            label: "screen.matter.ask-words",
            takes: "lines",
            ownWords: true,
            most: 2000,
            paused: (now) => view.remember({ naming: nowNaming(view.memory.naming, naming, words, now) }),
          }),
      made.by === "new" ? whom.shown : null,
      court.note,
      layout(
        "acts",
        act(OPS.askForMissing, {
          key: naming,
          tone: "primary",
          ...court.after,
          ...whom.onRefused,
          args: (given) => {
            const { needs } = made;
            if (made.by === null) return { missing: "screen.matter.ask-by-needed" };
            if (made.by === "held") {
              const question = given.chosen(fieldOf(made, "ask-which"));
              return question === null
                ? { missing: "screen.matter.ask-which-needed" }
                : { ...made.of, needs, by: { question } };
            }
            const ask = wording(given, words);
            return ask === null
              ? { missing: "screen.matter.ask-words-needed" }
              : { ...made.of, needs, by: { ask, acknowledged: whom.meant(given) } };
          },
          then: settled(view),
        }),
        leavingForm(view),
      ),
    ),
  );
}
