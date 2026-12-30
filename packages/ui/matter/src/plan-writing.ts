// Writing an option, new or again: what it is, of which kind, the matters it serves, whom it would address, the dates it
// hangs on, how careful to be with a legal one, and the rule it would restore where it lobbies.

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
  press,
  said,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { chosenRow } from "./choosing.ts";
import { OPS, type Taken } from "./ops.ts";
import { asked, asText, choosingAtOnce, courtBefore, small, valueIn } from "./parts.ts";
import { rulePlain } from "./plan-about.ts";
import { datesMade, datesOf } from "./plan-dates.ts";
import { lookedFor } from "./plan-looking.ts";
import { matterPlain } from "./plan-matters.ts";
import { missing, reasonOf, someWithheld, staleSaid, worded } from "./plan-parts.ts";
import {
  type Category,
  type Known,
  type Offer,
  type Option,
  optionStated,
  type PlanView,
  type Writing,
} from "./plan-seen.ts";
import { whomGiven, whomTo } from "./plan-whom.ts";

const CATEGORIES = [
  "mitigation",
  "legal",
  "awareness",
  "journalistic",
  "grassroots",
  "other",
] as const satisfies readonly Category[];
const TIERS = [
  "undetermined",
  "file_freely",
  "file_with_caution",
  "not_without_counsel",
] as const satisfies readonly NonNullable<Option["tier"]>[];

const BLANK: Omit<Writing, "nth"> = {
  ...{
    option: null,
    began: "",
    category: "",
    tier: "",
    serves: [],
    takesUp: null,
    whom: "",
    to: null,
    dates: [],
    dateFrom: "",
  },
  ...{ cites: null, lobbies: null, restores: null, sought: null },
};
/** Opens the form for a new option, from an offer of the plan's where one is given. */
export const beginOption = (
  { memory, remember }: PlanView,
  given: { readonly serves?: readonly string[]; readonly takesUp?: Offer },
): void => remember({ writing: { ...BLANK, ...given, nth: memory.count }, count: memory.count + 1, alone: null });

/** The way to write an option again, with all it states as it stands. */
export function rewriteOption({ memory, remember }: PlanView, { things }: Known, one: Option): View {
  const { option, category, serves, takesUp, to, dates, lobbies } = one;
  const label = (id: unknown): string =>
    valueIn(things.read("labels"))?.find((named) => String(named.id) === String(id))?.label ?? "";
  const rule = lobbies?.restores ?? null;
  const cited =
    rule === null
      ? ""
      : (valueIn(things.read("names"))?.find(({ id }) => String(id) === String(rule))?.name?.citation ?? "");
  const body =
    to === null || !("outlet" in to || "of" in to || "office" in to)
      ? null
      : "office" in to
        ? to.office
        : "of" in to
          ? to.of
          : to.outlet;
  return layout(
    "acts",
    press({
      key: `again-${option}`,
      label: "screen.plan.option-again",
      means: "screen.plan.option-again-means",
      tone: "quiet",
      does: () =>
        remember({
          count: memory.count + 1,
          alone: null,
          writing: {
            ...BLANK,
            ...{
              nth: memory.count,
              option: String(option),
              began: optionStated(one),
              category,
              tier: one.tier ?? "",
              serves: serves.map(String),
              takesUp,
            },
            whom: to === null ? "nobody" : to.is,
            to: body === null ? null : { id: String(body), name: label(body) },
            dates: datesOf(one),
            lobbies: lobbies !== null,
            restores:
              rule === null ? null : { id: String(rule), name: typeof cited === "string" ? cited : asText(cited) },
          },
        }),
    }),
  );
}

/** Whether it asks for a rule to be restored or enforced, and which: one of the plan's own, or one looked for. */
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
function lobbying(view: PlanView, { plan, things }: Known, writing: Writing, remake: Remake): View {
  const { lobbies, restores } = writing;
  const slot = "restores";
  const own = new Map(
    plan.about.flatMap(({ about }) =>
      "norm" in about ? [[String(about.norm), { ...about, portion: null }] as const] : [],
    ),
  );
  return together(
    choosingAtOnce({
      ...{ name: `lobbies-${writing.nth}`, label: "screen.plan.lobbies", help: "screen.plan.lobbies-help" },
      all: [
        { value: "no", words: said("screen.plan.lobbies-no") },
        { value: "yes", words: said("screen.plan.lobbies-yes") },
      ],
      stands: lobbies === null ? null : lobbies ? "yes" : "no",
      choose: (value) => remake({ lobbies: value === "yes", restores: null, sought: null }),
    }),
    !lobbies
      ? null
      : restores !== null
        ? together(
            strong(said("screen.plan.restores")),
            chosenRow(slot, restores.name === "" ? said("screen.question.a-rule") : called(restores.name), () =>
              remake({ restores: null }),
            ),
          )
        : lookedFor(writing, remake, {
            ...{ slot, label: "screen.plan.restores-which", found: asked(view.readings.laws) },
            near: [...own].map(([id, rule]) => ({
              key: id,
              shown: rulePlain(things, rule),
              take: () => remake({ restores: { id, name: nameOf(things, id) }, sought: null }),
            })),
            all: ({ items, next }) => ({
              isWhole: next === null,
              offered: items.map(({ id, citation }) => ({
                key: String(id),
                shown: called(citation),
                take: () => remake({ restores: { id: String(id), name: citation }, sought: null }),
              })),
            }),
          }),
  );
}
const nameOf = (things: Known["things"], id: string): string => {
  const name = valueIn(things.read("names"))?.find((one) => String(one.id) === id)?.name ?? null;
  return name === null ? "" : asText(name.citation);
};
export type Remake = (change: Partial<Writing>) => void;

type States = Taken<"writeOption">["states"];
/** All that the form states, or what is missing of it. */
function statesOf(writing: Writing, was: Option | undefined, given: Given): States | Missing {
  const { typed, ticked } = given;
  const { nth, category, takesUp, dates, lobbies, restores } = writing;
  const summary = worded(typed(`summary-${nth}`), was?.summary ?? null);
  if (summary.words === "") return missing("screen.plan.summary-needed");
  if (category === "") return missing("screen.plan.category-needed");
  const serves = ticked(`serves-${nth}`);
  // One that serves what the reader may not see goes on serving it, and may show none.
  if (serves.length === 0 && was?.withheld !== true) return missing("screen.plan.serves-needed");
  const to = whomGiven(writing, was, given);
  if (to !== null && "missing" in to) return to;
  if (lobbies === null) return missing("screen.plan.lobbies-needed");
  // Left out only where it stands and is withheld from the reader, and so stays.
  const isKept = was?.lobbies != null && was.lobbies.restores === null;
  if (lobbies && restores === null && !isKept) return missing("screen.plan.restores-needed");
  const tier = category === "legal" ? writing.tier || "undetermined" : null;
  const detail = worded(typed(`detail-${nth}`), was?.detail ?? null);
  const all = dates.map(({ key, nth: at, says, basis }) => {
    const old = was?.dates.find(({ date }) => date === key);
    const words = key === null ? says : typed(`date-${nth}-${at}`);
    return { date: key, says: worded(words, old?.says ?? null), basis };
  });
  if (all.some(({ says }) => says.words === "")) return missing("screen.action.what-is-due-needed");
  return {
    ...{ summary, detail: detail.words === "" ? null : detail, category, serves, to, dates: all, tier, takesUp },
    lobbies: lobbies ? { restores: restores?.id ?? null } : null,
  };
}

/** The form. Nothing in it is chosen beforehand; written again, it begins with what stands. */
// canon:d5dve9 — Option
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function writingForm(view: PlanView, known: Known): View | null {
  const { memory, readings, remember } = view;
  const { writing } = memory;
  if (writing === null) return null;
  const { plan } = known;
  const { nth, option, category, serves, takesUp } = writing;
  const was = plan.options.find((one) => String(one.option) === option);
  const remake: Remake = (change) => remember({ writing: { ...writing, ...change } });
  const isStale = optionStated(was) !== writing.began;
  const words = (name: string, label: Phrase, starts: string | null | undefined, lines: boolean, help?: Phrase): View =>
    field({
      ...{ name: `${name}-${nth}`, label, takes: lines ? "lines" : "line", most: lines ? 8_000 : 200, ownWords: true },
      ...(help !== undefined && { help }),
      ...(starts != null && { starts }),
    });
  const before = courtBefore(readings.court, OPS.writeOption.name);
  return layout(
    "box",
    form(
      strong(said(option === null ? "screen.plan.option-add" : "screen.plan.option-again")),
      small(said(option === null ? "screen.plan.option-new-says" : "screen.plan.option-again-says")),
      staleSaid(isStale),
      takesUp === null
        ? null
        : together(
            small(said("screen.plan.takes-up"), strong(said(codeWord("plans", takesUp)))),
            press({
              ...{ key: "takes-none", label: "screen.plan.takes-none", means: "screen.plan.takes-none-means" },
              tone: "quiet",
              does: () => remake({ takesUp: null }),
            }),
          ),
      words("summary", "screen.plan.summary", was?.summary.words, false),
      words("detail", "screen.plan.detail-more", was?.detail?.words, true),
      choosingAtOnce({
        ...{ name: `category-${nth}`, label: "screen.plan.category", stands: category },
        all: CATEGORIES.map((value) => ({ value, words: said(codeWord("plans", value)) })),
        choose: (value) => remake({ category: CATEGORIES.find((one) => one === value) ?? "" }),
      }),
      plan.about.length === 0
        ? small(said("screen.plan.matters-first"))
        : field({
            ...{ name: `serves-${nth}`, label: "screen.plan.serves", choices: "plain", held: serves },
            takes: {
              any: plan.about.map((one) => ({ value: String(one.matter), words: matterPlain(view, known, one) })),
            },
          }),
      whomTo(view, writing, was, remake),
      datesMade(view, writing, remake),
      category !== "legal"
        ? null
        : choosingAtOnce({
            ...{
              name: `tier-${nth}`,
              label: "screen.action.tier",
              help: "screen.plan.tier-help",
              stands: writing.tier,
            },
            all: TIERS.map((value) => ({
              value,
              words: said(value === "undetermined" ? "screen.plan.tier-none" : codeWord("case-facts", value)),
            })),
            choose: (value) => remake({ tier: TIERS.find((one) => one === value) ?? "" }),
          }),
      lobbying(view, known, writing, remake),
      someWithheld(was?.withheld === true),
      option === null
        ? null
        : field({
            ...{ name: `why-${nth}`, label: "screen.plan.again-why", takes: "lines", most: 2_000, ownWords: true },
          }),
      before.note,
      act(OPS.writeOption, {
        ...{ key: "write", tone: "primary" },
        ...(option !== null && { label: "screen.plan.again-do" as const }),
        args: (given) => {
          if (isStale) return missing("screen.plan.form-stale");
          const states = statesOf(writing, was, given);
          if ("missing" in states) return states;
          const reason = option === null ? null : reasonOf(given.typed(`why-${nth}`));
          if (option !== null && reason === null) return missing("screen.plan.again-why-needed");
          return { plan: String(plan.plan), seen: String(plan.seen), option, states, reason };
        },
        ...before.after,
        then: () => remember({ writing: null }),
      }),
      press({
        ...{ key: "write-none", label: "screen.plan.form-close", means: "screen.plan.form-close-means", tone: "quiet" },
        does: () => remember({ writing: null }),
      }),
    ),
  );
}
