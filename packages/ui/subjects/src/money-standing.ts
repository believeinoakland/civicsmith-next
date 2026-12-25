// How settled its source says that a figure is: shown in the source's own words with the passage, and asked for, as a
// figure is read in and of one held already.

import { codeWord } from "@civicsmith/edge-words";
import type { FactStanding, MoneyFact, StandingAsked } from "@civicsmith/substrate-money";
import {
  act,
  called,
  field,
  form,
  type Given,
  layout,
  moment,
  type Phrase,
  press,
  said,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { chooseSource } from "./choosing.ts";
import type { Known } from "./money-graph.ts";
import { type FactAsked, type MoneyView, settledAgain } from "./money-page.ts";
import { OPS } from "./ops.ts";
import { atTimes, gapless, inLine, menuAtOnce, type Names, note, passageNamed } from "./parts.ts";

export const STANDINGS = ["partial", "preliminary", "final", "amended"] as const;
const UNDETERMINED = "undetermined";

/** A standing in the word for it and the source's own words, for a line where the passage would not fit; or `null` where
 *  nothing is known of it. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const standingBrief = (is: FactStanding): View | null =>
  is.standing === UNDETERMINED ? null : inLine(said(codeWord("calc.standing", is.standing)), quoted(is.words));
const quoted = (words: string): View => together(called("“"), written(words), called("”"));

/** The same in full, with the passage that says so; or that it is undetermined, and why, never that it is final. */
export const standingSaid = (names: Names, is: FactStanding): View =>
  is.standing === UNDETERMINED
    ? undetermined(said(codeWord("money", is.why)))
    : inLine(
        strong(said(codeWord("calc.standing", is.standing))),
        quoted(is.words),
        is.passage === null ? said("screen.money.standing-in-row") : passageNamed(names, is.passage),
      );

/** The fields for it, and what is said of where the passage may be left out: nothing is chosen for the member, and where
 *  they leave it so as a figure is read in, nobody has looked. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const standingFields = ({ memory, remember, readings }: MoneyView, where: Phrase): View =>
  together(
    menuAtOnce(
      `settled-${memory.made}`,
      "screen.money.standing",
      [...STANDINGS, UNDETERMINED].map((value) => ({
        value,
        words: said(codeWord("calc.standing", value as (typeof STANDINGS)[number] | typeof UNDETERMINED)),
      })),
      memory.settled,
      (settled) => remember({ settled }),
      memory.settling === "" ? "screen.money.standing-help" : "screen.money.standing-help-held",
    ),
    STANDINGS.every((one) => one !== memory.settled)
      ? null
      : together(
          field({
            name: `settled-words-${memory.made}`,
            label: codeWord("money", "standing_words"),
            help: "screen.money.standing-words-help",
            takes: "line",
          }),
          note(where),
          chooseSource({
            key: "settled-by",
            label: codeWord("money", "standing_passage"),
            stands: memory.settledBy,
            change: (settledBy) => remember({ settledBy }),
            found: atTimes(readings["settled-by"]),
          }),
        ),
  );
/** What was given there, as the acts take it, `null` where nothing was chosen; or what is missing of it. Where no passage
 *  is chosen for it, the figure's own is the one that says so (`own`), or the row that the figure stands in. */
export function standingGiven(
  { memory }: MoneyView,
  { typed }: Given,
  own: MoneyFact["source"] | { readonly passage: object },
): { readonly standing: StandingAsked | null } | { readonly missing: Phrase } {
  if (memory.settled === "") return { standing: null };
  if (memory.settled === UNDETERMINED) return { standing: { standing: UNDETERMINED } };
  const words = typed(`settled-words-${memory.made}`).trim();
  if (words === "") return { missing: "screen.money.standing-words-needed" };
  const passage = memory.settledBy.chosen?.passage ?? ("passage" in own ? own.passage : null);
  if (passage === null && !("tableRow" in own)) return { missing: "screen.money.standing-passage-needed" };
  return {
    standing: {
      standing: memory.settled,
      words,
      ...(passage !== null && { passage: passage as NonNullable<StandingAsked["passage"]> }),
    },
  };
}

/** Saying it of a figure held already, or correcting what was said, beneath the figure. */
export function settle(view: MoneyView, fact: MoneyFact): ViewPart {
  if (fact.withdrawn !== null) return null;
  const { memory, remember } = view;
  const isOpen = memory.settling === fact.id;
  return together(
    layout(
      "acts",
      press({
        key: "settle",
        label: isOpen ? "screen.timeline.close-form" : "screen.money.standing-say",
        means: isOpen ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
        does: () => remember(settledAgain(memory, isOpen ? "" : fact.id)),
      }),
    ),
    isOpen
      ? form(
          standingFields(
            view,
            "tableRow" in fact.source
              ? "screen.money.standing-passage-row"
              : "passage" in fact.source
                ? "screen.money.standing-passage-own"
                : "screen.money.standing-passage-any",
          ),
          layout(
            "acts",
            act(OPS.stateStanding, {
              tone: "primary",
              args: (given) => {
                const told = standingGiven(view, given, fact.source);
                if ("missing" in told) return told;
                if (told.standing === null) return { missing: "screen.money.standing-needed" };
                return { fact: fact.id, standing: told.standing };
              },
              then: () => remember(settledAgain(memory, "")),
            }),
          ),
        )
      : null,
  );
}

/** What members said of it since it was recorded, whose word each is, the first first. */
export const standingsSaid = ({ names }: Known, all: FactAsked["given"]["standings"] | undefined): ViewPart =>
  all === undefined || all.length === 0
    ? null
    : subsection(
        "screen.money.standing-history",
        ...all.map(({ standing, by, at }) =>
          layout(
            "small",
            inLine(
              together(said({ key: "screen.money.said-by", values: { member: by } }), gapless, moment(at)),
              standingSaid(names, standing),
            ),
          ),
        ),
      );
