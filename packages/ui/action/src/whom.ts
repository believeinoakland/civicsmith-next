// Whom an action speaks to, as it is chosen: an office, the press, an organization or another civic team from the registry;
// a described audience; or nobody yet, with why. As an action is started, and as one is changed.

import { codeWord } from "@civicsmith/edge-words";
import { called, field, layout, type Phrase, said, together, type View } from "@civicsmith/ui-shell";
import { choosingSubject, chosenShown, holderIn, officeStands, officesSuggested } from "./choosing.ts";
import { givenOf, type InLanguage, maybe, note, small, valueOf } from "./parts.ts";
import { paused, type Texted } from "./start-judged.ts";
import { type Memory, MOST, type StartView, type Whom } from "./start-seen.ts";
import { type ApartRead, apartHere, suggestedApart, tellsHolder } from "./told-apart.ts";

type Kept = Pick<Memory, "whom" | "to" | "about" | "looking" | "texts">;
/** What a screen on which somebody is chosen reads and keeps. */
export type WhomView = InLanguage & {
  readonly memory: Kept;
  readonly remember: (some: Partial<Kept>) => void;
  readonly readings: Pick<
    StartView["readings"],
    "court" | "subjects" | "suggested" | "suggestedApart" | "office" | "holder"
  > &
    ApartRead;
};

/** A field of words whose typing is kept as it pauses. */
export const textField = (
  view: Texted,
  name: keyof typeof MOST,
  label: Phrase,
  options: { readonly help?: Phrase; readonly takes?: "lines" } = {},
): View =>
  field({
    name,
    label,
    takes: options.takes ?? "line",
    most: MOST[name],
    ownWords: true,
    ...(options.help !== undefined && { help: options.help }),
    paused: (words) => paused(view, name, words),
  });

const WHOM = ["office", "press", "organization", "civic_team", "audience", "undetermined"] as const;
const isWhom = (given: string): given is Whom => (WHOM as readonly string[]).includes(given);
/** What each may be, as the registry has it, and as what a new one is entered. */
export const SOUGHT = {
  office: { kinds: ["office"], enters: ["office"], label: "screen.start-action.which-office" },
  press: {
    kinds: ["institution", "body", "movement", "source"],
    enters: ["institution", "source"],
    label: "screen.start-action.which-outlet",
  },
  organization: {
    kinds: ["institution", "body", "movement"],
    enters: ["institution", "body", "movement"],
    label: "screen.start-action.which-organization",
  },
  civic_team: {
    kinds: ["institution", "body", "movement"],
    enters: ["movement", "institution"],
    label: "screen.start-action.which-team",
  },
} as const;

// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export function whomTo(view: WhomView, among: readonly Whom[] = WHOM): View {
  const { memory, readings, remember } = view;
  const { whom, to, about } = memory;
  const sought = whom === "" || whom === "audience" || whom === "undetermined" ? null : SOUGHT[whom];
  const holder = holderIn(readings.holder);
  const take = (chosen: { readonly id: string; readonly name: string }): void =>
    remember({ to: chosen, about: null, looking: null });
  return layout(
    "stack",
    field({
      name: "whom",
      label: "screen.start-action.whom-kind",
      takes: {
        one: among.map((value) => ({
          value,
          words: said(
            value === "undetermined" ? "screen.start-action.whom-not-yet" : codeWord("action-keeping", value),
          ),
          ...(value === "undetermined" && { means: "screen.start-action.whom-not-yet-means" as const }),
        })),
      },
      atOnce: {
        stands: whom,
        choose: (value) => remember({ whom: isWhom(value) ? value : "", to: null, about: null, looking: null }),
      },
    }),
    small(said("screen.start-action.never-a-person")),
    sought === null
      ? null
      : to !== null
        ? chosenShown(
            "whom",
            sought.label,
            called(to.name),
            [
              whom !== "office"
                ? null
                : officeStands(view, {
                    stands: maybe(readings.office),
                    holder: givenOf(holder),
                    labels: valueOf(holder)?.each[0],
                    isHolderTold: tellsHolder(readings, to.id),
                  }),
              apartHere(readings, to.id),
            ],
            () => remember({ to: null }),
          )
        : choosingSubject({
            ...{ name: "whom", label: sought.label, kinds: sought.kinds, enters: sought.enters },
            help: whom === "office" ? "screen.start-action.office-help" : "screen.start-action.named-help",
            looking: memory.looking,
            look: (looking) => remember({ looking, about: null }),
            found: maybe(readings.subjects),
            court: readings.court,
            choose: take,
            ...(whom === "office" && { keeps: (chosen) => remember({ about: chosen }) }),
          }),
    about === null || to !== null || whom !== "office"
      ? null
      : officesSuggested(view, about, givenOf(readings.suggested), valueOf(readings.suggested)?.each[0], take, {
          about: apartHere(readings, about.id),
          office: (nth) => suggestedApart(readings.suggestedApart, nth),
        }),
    sought === null || whom === "office"
      ? null
      : textField(view, "role", "screen.start-action.role", { help: "screen.start-action.role-help" }),
    whom !== "press"
      ? null
      : textField(view, "holder", codeWord("action", "holder"), { help: "screen.start-action.reporter-help" }),
    whom !== "audience" ? null : textField(view, "described", codeWord("action", "described")),
    whom !== "undetermined"
      ? null
      : together(
          textField(view, "why", "screen.start-action.whom-why", { takes: "lines" }),
          note(said("screen.start-action.not-sent-while")),
        ),
  );
}
