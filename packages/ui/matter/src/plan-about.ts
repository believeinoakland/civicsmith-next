// Choosing what a plan is about: a question the team asks, or a rule beside which an act was set. Whether a rule was
// followed is told as the evidence shows it, and nobody chooses that here.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  type Given,
  gap,
  layout,
  type Missing,
  type Phrase,
  said,
  strong,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Taken } from "./ops.ts";
import { asked, asText, choicesOf, choosingAtOnce, joined, line, small, valueIn } from "./parts.ts";
import { missing } from "./plan-parts.ts";
import { choosingIn, type Listed, type Matter, namedByListed, type PlanView } from "./plan-seen.ts";
import { speaksOf } from "./standing.ts";
import { eventTold, type Things, thingsOf, whenIt } from "./things.ts";

export type About = Taken<"openPlan">["matters"][number]["about"];
type Item = Listed["items"][number];
type Norm = Item["norms"][number];

// ---- in words that lead nowhere, as a choice needs them ----

/** A rule by its citation, and the part of it that is meant. */
export const rulePlain = (things: Things, { norm, portion }: Pick<Norm, "norm" | "portion">): View => {
  const name = valueIn(things.read("names"))?.find(({ id }) => String(id) === String(norm))?.name ?? null;
  return joined([
    name === null ? said("screen.question.a-rule") : called(asText(name.citation)),
    portion === null ? null : said({ key: "screen.standard.provision", values: { path: String(portion) } }),
  ]);
};
/** An act of an office: what it was, whose, and when. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function actPlain(things: Things, { event, office }: Item["act"]): View {
  const read = event === null ? null : valueIn(things.read("event", String(event)));
  const label = valueIn(things.read("labels"))?.find(({ id }) => String(id) === String(office))?.label ?? null;
  return line(
    event === null
      ? gap("withheld")
      : read === null
        ? said("screen.explore.an-event")
        : eventTold(read, things.read("about", String(event)), String(office)),
    label === null ? said("screen.matter.an-office") : called(label),
    read === null ? null : whenIt(read),
  );
}
/** How a rule reads now, in a word or two: what the evidence shows, or that no outcome is given and why. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const readsSaid = ({
  reads,
  part,
  withheld,
}: Pick<Norm, "reads" | "part"> & { readonly withheld: boolean }): View =>
  reads === null
    ? withheld
      ? gap("withheld")
      : said("screen.matter.none-stated")
    : reads === "undetermined"
      ? undetermined(said("screen.plan.because-open"))
      : together(strong(said(codeWord("rule-questions", reads))), called(" – "), speaksOf(part));

// ---- choosing ----

/** What was chosen, as a value of a field holds it. */
const valueOf = (about: object): string => JSON.stringify(about);
const actOf = (determination: unknown, { norm, portion }: Pick<Norm, "norm" | "portion">): object => ({
  ...{ determination: String(determination), norm: String(norm) },
  portion: portion === null ? null : String(portion),
});
const chosenIn = (value: string): { readonly question: string } | Extract<About, { readonly determination: string }> =>
  JSON.parse(value);

/** The questions a plan may be about, each once: those its project draws on, then those only asked in it, which say so
 *  once every question that it draws on was read. */
// canon:k78vkr — The member opens a plan while the inquiry is still young, and sees what it rests on
function questionsToChoose({ readings }: PlanView): readonly { readonly value: string; readonly words: View }[] {
  const [drawn, there] = [valueIn(readings.questions), valueIn(readings.askedThere)];
  const drawnOn = (drawn?.items ?? []).map(({ question }) => String(question));
  const isWhole = drawn !== null && drawn.next === null;
  const as = (question: unknown, words: View) => ({ value: valueOf({ question: String(question) }), words });
  return [
    ...(drawn?.items ?? []).map(({ question, words }) => as(question, written(words))),
    ...(there?.items ?? [])
      .filter(({ question }) => !drawnOn.includes(String(question)))
      .map(({ question, words }) =>
        as(question, line(written(words), isWhole ? said("screen.plan.asked-not-drawn") : null)),
      ),
  ];
}
const actsToChoose = ({ readings }: PlanView): readonly { readonly value: string; readonly words: View }[] => {
  const read = valueIn(readings.determinations);
  if (read === null) return [];
  const things = thingsOf(read, namedByListed);
  return read.given.items.flatMap(({ determination, act, norms, withheld }) =>
    norms.map(({ norm, portion, reads, part }) => ({
      value: valueOf(actOf(determination, { norm, portion })),
      words: together(
        actPlain(things, act),
        called(" · "),
        rulePlain(things, { norm, portion }),
        called(" · "),
        readsSaid({ reads, part, withheld }),
      ),
    })),
  );
};

/** Whether a question is one of something that may be a violation: a field, by the name `infraction-<of>`. It says what the
 *  team looks into. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export const infractionField = (of: string): View =>
  field({
    name: `infraction-${of}`,
    label: "screen.plan.infraction",
    help: "screen.plan.infraction-help",
    takes: {
      one: [
        { value: "yes", words: said("screen.plan.infraction-yes") },
        { value: "no", words: said("screen.plan.infraction-no") },
      ],
    },
    choices: "plain",
  });
const infractionIn = ({ chosen }: Given, of: string): boolean | null =>
  chosen(`infraction-${of}`) === null ? null : chosen(`infraction-${of}`) === "yes";

/** Choosing one thing for a plan to be about: `of` tells the form from another. `question` is the one it is from the
 *  start, where a page names it. `actsOnly` leaves the questions out, and `without` what a plan is about already, which it
 *  can't be about twice. What the form then gives is `about`. */
export function choosingAbout(
  view: PlanView,
  of: string,
  {
    question = null,
    actsOnly = false,
    without = [],
  }: {
    readonly question?: string | null;
    readonly actsOnly?: boolean;
    readonly without?: readonly Matter["about"][];
  } = {},
): { readonly shown: View; readonly about: (given: Given) => About | Missing } {
  const { memory, readings, remember } = view;
  const acts = asked(readings.determinations);
  const questions = [asked(readings.questions), ...(choosingIn(view) === null ? [] : [asked(readings.askedThere)])].map(
    (read) => [read, valueIn(read)?.next != null] as const,
  );
  const stands = memory.choosing?.for === of ? memory.choosing.value : "";
  const from =
    question ?? (stands === "" ? null : ((chosenIn(stands) as { readonly question?: string }).question ?? null));
  const about = (given: Given): About | Missing => {
    if (from === null) return stands === "" ? missing("screen.plan.about-needed") : (chosenIn(stands) as About);
    const infraction = infractionIn(given, of);
    return infraction === null ? missing("screen.plan.infraction-needed") : { question: from, infraction };
  };
  if (question !== null) return { shown: infractionField(of), about };
  const there = without.map((one) =>
    "question" in one ? valueOf({ question: String(one.question) }) : valueOf(actOf(one.determination, one)),
  );
  const isNew = ({ value }: { readonly value: string }): boolean => !there.includes(value);
  const everyQuestion = actsOnly ? [] : questionsToChoose(view);
  const asQuestions = everyQuestion.filter(isNew);
  const { beside, instead } = choicesOf(...(actsOnly ? [] : questions), [acts, valueIn(acts)?.given.next != null]);
  const choosing = (name: string, label: Phrase, all: readonly { readonly value: string; readonly words: View }[]) =>
    all.length === 0
      ? null
      : choosingAtOnce({
          ...{ name: `${name}-${of}`, label, all, stands },
          choose: (value) => remember({ choosing: { for: of, value } }),
        });
  const everyAct = actsToChoose(view);
  const byAct = everyAct.filter(isNew);
  const isAnyThere = everyQuestion.length + everyAct.length > 0;
  return {
    shown: layout(
      "stack",
      asQuestions.length + byAct.length === 0
        ? (instead ??
            small(
              said(
                actsOnly
                  ? "screen.plan.no-acts"
                  : isAnyThere
                    ? "screen.plan.all-planned"
                    : "screen.plan.nothing-to-plan",
              ),
            ))
        : together(
            choosing("question", "screen.plan.which-question", asQuestions),
            choosing("act", "screen.plan.which-act", byAct),
            beside,
          ),
      from === null ? null : infractionField(of),
    ),
    about,
  };
}
