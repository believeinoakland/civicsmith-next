// What an action states as it is started, whether by itself or from an option of a plan: its kind, what it asks, whether
// its text says that a rule was broken; and what is still lacking of that.

import { codeWord } from "@civicsmith/edge-words";
import type { ForOfficeUntold } from "@civicsmith/slice-action";
import {
  called,
  field,
  layout,
  type Phrase,
  said,
  section,
  state,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { asked, choicesOf, joined, small, space, valueOf, wordsOf } from "./parts.ts";
import { kindSaid } from "./shown.ts";
import type { StartView } from "./start-seen.ts";
import { SOUGHT, textField } from "./whom.ts";

type Kind = Answer<"actionKinds">["kinds"][number];
// ---- its kind ----

const because = (untold: ForOfficeUntold): View => undetermined(said(codeWord("action", untold)));
/** Where an action of a kind goes, or why that can't be told. */
export const venueSaid = (venue: NonNullable<Kind["venue"]>): View =>
  "name" in venue
    ? called(venue.name)
    : "undetermined" in venue
      ? together(
          undetermined(called(venue.undetermined)),
          venue.citation === null ? null : together(space, called(venue.citation)),
        )
      : together(
          because(venue.untold),
          venue.named === null ? null : together(called(" · "), called(venue.named.name)),
        );
/** What the places' rules say of a kind for whom it would speak to: its risk, where it goes and under which laws. What they
 *  don't say is said to be not known, and none of it recommends anything. */
// canon:ws0537 — See what actions are available against an office
export function kindTold({ venue, laws, recognition, guide }: Kind): View {
  return layout(
    "stack",
    venue === null ? null : small(said("screen.start-action.venue"), space, venueSaid(venue)),
    laws.length === 0
      ? null
      : small(
          said("screen.start-action.kind-laws"),
          space,
          joined(
            laws.map(({ name, citation, untold }) =>
              together(called(`${name}, ${citation}`), untold === null ? null : together(space, because(untold))),
            ),
            "; ",
          ),
        ),
    recognition ? small(said("screen.start-action.thanks")) : null,
    guide === null ? null : small(said("screen.start-action.guide")),
  );
}
export const chosenKind = ({ memory, readings }: StartView): Kind | undefined =>
  valueOf(readings.kinds)?.kinds.find(({ kind }) => String(kind) === memory.kind);

// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
export function ofKind(view: StartView): View {
  const { memory, readings, remember } = view;
  const chosen = chosenKind(view);
  return together(
    state(readings.kinds, ({ kinds }) =>
      field({
        name: "kind",
        label: "screen.start-action.kind",
        help: "screen.start-action.kind-help",
        takes: { one: kinds.map(({ kind }) => ({ value: String(kind), words: kindSaid(kind) })) },
        choices: "menu",
        atOnce: { stands: memory.kind, choose: (kind) => remember({ kind }) },
      }),
    ),
    chosen === undefined ? null : kindTold(chosen),
  );
}

// ---- what it asks, and what it claims ----

/** Whether its text says that a rule was broken: the member's own word for what they will write. */
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
const claiming = ({ memory, remember }: StartView): View =>
  field({
    name: "claims",
    label: "screen.start-action.claims",
    help: "screen.start-action.claims-help",
    takes: {
      one: [
        { value: "no", words: said("screen.start-action.claims-no") },
        { value: "yes", words: said("screen.start-action.claims-yes") },
      ],
    },
    choices: "plain",
    atOnce: {
      stands: memory.claims ? "yes" : memory.texts.claims === "no" ? "no" : "",
      choose: (value) =>
        remember({
          claims: value === "yes",
          ...(value !== "yes" && { ground: "" }),
          texts: { ...memory.texts, claims: value },
        }),
    },
  });

/** Whether whoever it goes to owes the team a reply, which only a member says. */
export const isOwed = (
  { memory, remember }: Pick<StartView, "memory" | "remember">,
  help: Phrase = "screen.start-action.reply-owed-help",
): View =>
  field({
    name: "owed",
    label: "screen.start-action.reply-owed",
    help,
    takes: {
      one: [
        { value: "yes", words: said("screen.start-action.reply-owed-yes") },
        { value: "no", words: said("screen.start-action.reply-owed-no") },
        { value: "unsaid", words: said("screen.start-action.reply-owed-unsaid") },
      ],
    },
    choices: "plain",
    atOnce: { stands: memory.owed, choose: (owed) => remember({ owed }) },
  });

export function whatItAsks(view: StartView): View {
  const { memory, remember, readings } = view;
  const earlier = valueOf(asked(readings.earlier));
  const { beside, instead } = choicesOf([readings.earlier, earlier !== null && earlier.next !== null]);
  return section(
    "screen.start-action.asks",
    layout(
      "stack",
      textField(view, "name", "screen.start-action.name", { help: "screen.start-action.name-help" }),
      textField(view, "asks", "screen.start-action.asks-line", { takes: "lines" }),
      isOwed(view),
      earlier === null || earlier.items.length === 0
        ? instead
        : together(
            field({
              name: "follows",
              label: "screen.start-action.follows",
              help: "screen.start-action.follows-help",
              takes: {
                one: [
                  { value: "", words: said("screen.start-action.follows-none") },
                  ...earlier.items.map(({ action, name }) => ({ value: String(action), words: wordsOf(name) })),
                ],
              },
              choices: "menu",
              atOnce: { stands: memory.follows, choose: (follows) => remember({ follows }) },
            }),
            beside,
          ),
      claiming(view),
    ),
  );
}
// ---- what is lacking ----

/** What is still to be given before it can be started, the first that is lacking. `hasWhom` says that whom it speaks to is
 *  known already. */
export function lacking(view: StartView, typed: (name: string) => string, hasWhom = false): Phrase | null {
  const { kind, whom, to, rests, claims, texts, ground } = view.memory;
  const isBlank = (name: string): boolean => typed(name).trim() === "";
  if (kind === "") return "screen.start-action.kind-needed";
  if (whom === "" && !hasWhom) return "screen.start-action.whom-needed";
  if (whom in SOUGHT && to === null) return "screen.start-action.to-needed";
  if (whom in SOUGHT && whom !== "office" && isBlank("role")) return "screen.start-action.role-needed";
  if (whom === "audience" && isBlank("described")) return "screen.start-action.described-needed";
  if (whom === "undetermined" && isBlank("why")) return "screen.start-action.why-needed";
  if (isBlank("name")) return "screen.start-action.name-needed";
  if (rests.some((rest) => rest.as === null)) return "screen.start-action.link-needed";
  if (!claims && texts.claims !== "no") return "screen.start-action.claims-needed";
  if (claims && ground !== "") {
    const wants = ground === "legal_deadline" ? ["cites", "ground-day"] : ["what", "when"];
    if ([...wants, "ground-reason"].some(isBlank)) return "screen.start-action.ground-needed";
  }
  return null;
}
