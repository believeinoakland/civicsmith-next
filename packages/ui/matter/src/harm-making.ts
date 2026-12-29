// The form for one part of what came of an act: whom or what it reached, in what it is measured, how much, when, and by
// which question it came of the act. What the form can't take from the record a member writes, and it says whose word it is.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  said,
  strong,
  subsection,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { choosingPiece, chosenRow, lookingFor } from "./choosing.ts";
import { answeredIn, evidenceGiven, evidenceToChoose } from "./evidence.ts";
import { leavingForm } from "./laying.ts";
import { fieldOf, remakeOf } from "./laying-seen.ts";
import { type MatterView, wording } from "./matter-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { asked, choicesOf, choosingAtOnce, courtBefore, small, valueIn } from "./parts.ts";
import type { HarmMade } from "./telling-seen.ts";

type States = Taken<"recordConsequence">["states"];

const AFFECTED = ["class", "fund", "program", "service", "body", "person"] as const;
const MEASURES = ["money", "time", "people", "benefits", "services", "count"] as const;
const UNITS = ["hours", "days", "business days", "months", "years"] as const;
const KNOWN = ["computed", "assessed", "undetermined"] as const;
/** What an entity of the registry has to be to stand for each. */
const isFit = (affected: HarmMade["affected"], kind: string): boolean =>
  affected === "person" ? kind === "person" : affected !== "body" || kind !== "person";

/** One of several codes of this package's owner, by its words. */
const choosing = <Code extends string>(
  name: string,
  label: Phrase,
  codes: readonly Code[],
  stands: Code | null,
  choose: (code: Code) => void,
  word: (code: Code) => Phrase,
): View =>
  choosingAtOnce({
    name,
    label,
    all: codes.map((value) => ({ value, words: said(word(value)) })),
    stands,
    choose: (value) => {
      const code = codes.find((one) => one === value);
      if (code !== undefined) choose(code);
    },
  });

/** Whom or what it reached. A person is one that a passage of a document names. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
function whom(view: MatterView, made: HarmMade): readonly (View | null)[] {
  const remake = remakeOf(view, made);
  const { affected, entity, namedIn } = made;
  const isNamed = affected === "person" || affected === "body";
  return [
    choosing(
      fieldOf(made, "harm-whom"),
      "screen.matter.whom-it-reached",
      AFFECTED,
      affected,
      (to) => remake({ affected: to, ...(to !== affected && { entity: null, namedIn: null, looking: null }) }),
      (code) => codeWord("breach-effects", code),
    ),
    affected === null || isNamed
      ? null
      : field({
          name: fieldOf(made, "harm-says"),
          label: "screen.matter.harm-who",
          help: "screen.matter.harm-who-help",
          takes: "line",
          ownWords: true,
          starts: made.was.says,
          most: 500,
        }),
    affected === null
      ? null
      : entity !== null
        ? chosenRow("who", entity.shown, () => remake({ entity: null }))
        : lookingFor({
            slot: "who",
            label: isNamed ? "screen.matter.look-who" : "screen.matter.look-who-held",
            looking: made.looking,
            look: (looking) => remake({ looking }),
            found: view.readings.subjects,
            all: ({ items, next }) => ({
              offered: items
                .filter(({ kind }) => isFit(affected, String(kind)))
                .map(({ id, label, kind }) => ({
                  key: String(id),
                  shown: strong(called(label)),
                  says: said(codeWord("entities", kind)),
                  take: () => remake({ looking: null, entity: { id: String(id), shown: called(label) } }),
                })),
              isWhole: next === null,
            }),
          }),
    affected !== "person"
      ? null
      : namedIn !== null
        ? chosenRow("named-in", namedIn.shown, () => remake({ namedIn: null }))
        : choosingPiece(view, made, remake, {
            slot: "named-in",
            label: "screen.matter.look-named-in",
            take: (piece) => ({ namedIn: piece }),
          }),
  ];
}

/** In what it is measured, with its currency, its unit or what one of them is. */
function measured(view: MatterView, made: HarmMade): readonly (View | null)[] {
  const remake = remakeOf(view, made);
  const { measure, unit, was } = made;
  return [
    choosing(
      fieldOf(made, "harm-measure"),
      "screen.matter.harm-measure",
      MEASURES,
      measure,
      (to) => remake({ measure: to }),
      (code) => codeWord("breach-effects", code),
    ),
    measure === "money"
      ? field({
          name: fieldOf(made, "harm-currency"),
          label: "screen.matter.harm-currency",
          takes: "line",
          starts: was.currency,
          most: 3,
        })
      : null,
    measure === "time"
      ? choosing(
          fieldOf(made, "harm-unit"),
          "screen.matter.harm-unit",
          UNITS,
          unit,
          (to) => remake({ unit: to }),
          (code) => codeWord("breach-effects", code),
        )
      : null,
    measure === "benefits" || measure === "services" || measure === "count"
      ? field({
          name: fieldOf(made, "harm-each"),
          label: "screen.matter.harm-each",
          takes: "line",
          ownWords: true,
          starts: was.each,
          most: 500,
        })
      : null,
  ];
}

const howField = (made: HarmMade): View =>
  field({
    name: fieldOf(made, "harm-how"),
    label: "screen.matter.assessed-how",
    help: "screen.matter.say-what-happened",
    takes: "lines",
    ownWords: true,
    most: 2000,
  });
/** How much: by a calculation of the record, as a member assesses it, or not known. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
function howMuch(view: MatterView, made: HarmMade): readonly (View | null)[] {
  const remake = remakeOf(view, made);
  const { how, was, isNothing } = made;
  const evidence = evidenceToChoose(view, made, remake, {
    slot: "harm-by",
    label: "screen.matter.assessed-on",
    look: "screen.matter.look-left-by",
    ticks: fieldOf(made, "harm-questions"),
    held: made.shownByQuestions,
  });
  if (isNothing) return [howField(made), evidence];
  const amount = (name: "least" | "most"): View =>
    field({
      name: fieldOf(made, `harm-${name}`),
      label: `screen.matter.harm-${name}`,
      takes: "line",
      starts: was[name],
      most: 40,
    });
  return [
    choosing(
      fieldOf(made, "harm-known"),
      "screen.matter.harm-known",
      KNOWN,
      how,
      (to) => remake({ how: to }),
      (code) => `screen.matter.harm-${code}`,
    ),
    how === "computed" ? calculationToChoose(view, made) : null,
    ...(how === "assessed" ? [amount("least"), amount("most"), howField(made), evidence] : []),
    how === "undetermined"
      ? field({
          name: fieldOf(made, "harm-unknown"),
          label: "screen.matter.harm-unknown",
          takes: "lines",
          ownWords: true,
          most: 2000,
        })
      : null,
  ];
}
function calculationToChoose(view: MatterView, made: HarmMade): View {
  const { figure } = made;
  const reading = asked(view.readings.calculations);
  const { items = [], next = null } = valueIn(reading) ?? {};
  const { beside, instead } = choicesOf([reading, next !== null]);
  const chosen =
    figure !== null && figure.state === "computed" && "calculation" in figure.from ? figure.from.calculation : null;
  // A fact about money that an earlier part goes by stays until another figure is chosen.
  const isFact = figure !== null && chosen === null;
  return layout(
    "stack",
    isFact ? small(said("screen.matter.harm-by-fact")) : null,
    items.length === 0
      ? (instead ?? small(said("screen.matter.no-calculation")))
      : choosingAtOnce({
          name: fieldOf(made, "harm-calculation"),
          label: "screen.matter.which-calculation",
          all: items.map(({ id, question }) => ({ value: String(id), words: called(question) })),
          stands: chosen,
          choose: (calculation) => remakeOf(view, made)({ figure: { state: "computed", from: { calculation } } }),
          menu: true,
        }),
    items.length === 0 ? null : beside,
  );
}

const NO_QUESTION = "none";
/** By which question it came of the act: one with an answer, or none yet, which leaves that unproven. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
function cameBy(view: MatterView, made: HarmMade): readonly (View | null)[] {
  const { all, beside } = answeredIn(view);
  return [
    choosingAtOnce({
      name: fieldOf(made, "harm-came-by"),
      label: "screen.matter.came-by",
      help: "screen.matter.came-by-help",
      all: [
        { value: NO_QUESTION, words: said("screen.matter.came-by-none") },
        ...all.map(({ question, words }) => ({ value: String(question), words: written(words) })),
      ],
      stands: made.cameBy ?? NO_QUESTION,
      choose: (value) => remakeOf(view, made)({ cameBy: value === NO_QUESTION ? null : value }),
      menu: true,
    }),
    beside,
    made.cameBy === null || answerNow(view) === null ? null : small(written(answerNow(view)?.claim ?? "")),
  ];
}
/** The answer to the question that is chosen, as the member reads it here: the project's own where it has one, else the
 *  team's. */
function answerNow({
  readings,
}: MatterView): { readonly version: string | null; readonly claim: string | null } | null {
  const own = valueIn(readings.ownAnswer)?.stance ?? null;
  if (own !== null && own.conclusion !== null)
    return { version: own.stands?.version ?? null, claim: own.conclusion.claim };
  const team = valueIn(readings.teamAnswer)?.conclusion ?? null;
  return team === null ? null : { version: team.version ?? team.digest, claim: team.claim };
}

// ---- what is sent ----

const isMissing = (one: object): one is Missing => "missing" in one;
function affectedGiven(made: HarmMade, given: Given): States["affected"] | Missing {
  const { affected, entity, namedIn } = made;
  if (affected === null) return { missing: "screen.matter.whom-needed" };
  if (affected === "body" || affected === "person") {
    if (entity === null) return { missing: "screen.matter.who-needed" };
    if (affected === "body") return { is: affected, entity: entity.id };
    if (namedIn === null) return { missing: "screen.matter.named-in-needed" };
    const { document, address } = namedIn;
    return { is: affected, entity: entity.id, namedIn: { document, address } };
  }
  const says = wording(given, fieldOf(made, "harm-says"));
  return says === null
    ? { missing: "screen.matter.harm-who-needed" }
    : { is: affected, says, entity: entity?.id ?? null };
}
function measureGiven(made: HarmMade, given: Given): States["measure"] | Missing {
  const { measure, unit } = made;
  switch (measure) {
    case null:
      return { missing: "screen.matter.harm-measure-needed" };
    case "money":
      return { in: measure, currency: given.typed(fieldOf(made, "harm-currency")).trim().toUpperCase() };
    case "time":
      return unit === null ? { missing: "screen.matter.harm-unit-needed" } : { in: measure, unit };
    case "people":
      return { in: measure };
    default: {
      const each = wording(given, fieldOf(made, "harm-each"));
      return each === null ? { missing: "screen.matter.harm-each-needed" } : { in: measure, each };
    }
  }
}
function extentGiven(made: HarmMade, given: Given): States["extent"] | Missing {
  const { how, isNothing, figure } = made;
  if (how === null) return { missing: "screen.matter.harm-known-needed" };
  if (how === "computed") return figure ?? { missing: "screen.matter.which-calculation" };
  if (how === "undetermined") {
    const why = wording(given, fieldOf(made, "harm-unknown"));
    return why === null ? { missing: "screen.matter.harm-unknown-needed" } : { state: how, why };
  }
  const came = wording(given, fieldOf(made, "harm-how"));
  // A figure is typed with its thousands apart as well as without.
  const amount = (name: string): string => given.typed(fieldOf(made, `harm-${name}`)).replace(/[,\s]/g, "");
  const least = isNothing ? "0" : amount("least");
  if (least === "") return { missing: "screen.matter.harm-least-needed" };
  if (came === null) return { missing: "screen.matter.assessed-how-needed" };
  return {
    state: how,
    least,
    most: isNothing ? "0" : amount("most") || least,
    how: came,
    restsOn: evidenceGiven(made, fieldOf(made, "harm-questions"), given),
  };
}
const dayGiven = (made: HarmMade, given: Given, name: "from" | "to"): string | null =>
  given.typed(fieldOf(made, `harm-${name}`)).trim() || null;

function statesGiven(view: MatterView, made: HarmMade, given: Given): States | Missing {
  const affected = affectedGiven(made, given);
  if (isMissing(affected)) return affected;
  const measure = measureGiven(made, given);
  if (isMissing(measure)) return measure;
  const extent = extentGiven(made, given);
  if (isMissing(extent)) return extent;
  const { cameBy: question } = made;
  // The answer is named by the version that the member read, so it has to be here first.
  const { teamAnswer, ownAnswer } = view.readings;
  if (question !== null && [asked(teamAnswer), asked(ownAnswer)].some(({ is }) => is === "waiting"))
    return { missing: "screen.matter.came-by-reading" };
  return {
    ...made.rule,
    affected,
    measure,
    extent,
    period: { from: dayGiven(made, given, "from"), to: dayGiven(made, given, "to") },
    followsBy: question === null ? null : { question, answer: answerNow(view)?.version ?? null },
  };
}

/** The form for a new part, for one in another's place, or for saying that one came to nothing. */
// canon:cyhzyr — Matter
export function harmForm(view: MatterView, made: HarmMade): View {
  const { revises, isNothing, was } = made;
  const op = revises === null ? "record_consequence" : "revise_consequence";
  const court = courtBefore(view.readings.court, op);
  const then = (): void => view.remember({ open: null });
  const day = (name: "from" | "to"): View =>
    field({
      name: fieldOf(made, `harm-${name}`),
      label: `screen.matter.harm-${name}`,
      takes: "day",
      starts: was[name],
    });
  return subsection(
    isNothing
      ? "screen.matter.came-to-nothing"
      : revises === null
        ? "screen.matter.tell-harm"
        : "screen.matter.revise-part",
    form(
      layout("note", said(isNothing ? "screen.matter.came-to-nothing-says" : "screen.matter.tell-harm-says")),
      ...whom(view, made),
      ...measured(view, made),
      ...howMuch(view, made),
      day("from"),
      day("to"),
      ...(isNothing ? [] : cameBy(view, made)),
      court.note,
      layout(
        "acts",
        revises === null
          ? act(OPS.recordConsequence, {
              key: fieldOf(made, "harm"),
              tone: "primary",
              ...court.after,
              args: (given) => {
                const states = statesGiven(view, made, given);
                return isMissing(states) ? states : { determination: made.determination, states };
              },
              then,
            })
          : act(OPS.reviseConsequence, {
              key: fieldOf(made, "harm"),
              tone: "primary",
              ...court.after,
              args: (given) => {
                const states = statesGiven(view, made, given);
                return isMissing(states)
                  ? states
                  : { consequence: revises, states, reason: { words: given.reason, drafted: null } };
              },
              then,
            }),
        leavingForm(view),
      ),
    ),
  );
}
