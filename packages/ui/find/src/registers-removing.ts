// Removing for good what the team must not hold: a row, or the older words of a register that a member named.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  field,
  fold,
  form,
  type Given,
  layout,
  list,
  type Missing,
  type Phrase,
  paragraph,
  said,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asText, documentAt, orNull } from "./parts.ts";
import { missing, type RegistersView } from "./registers-seen.ts";

type ExpungeGround = Answer<"removeRow">["ground"];
const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;

/** What removing it does, the fields for its ground, and the act, which asks for the reason and the password itself. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
const removing = (name: string, title: Phrase, says: Phrase, removes: View): View =>
  fold(
    `${name}-remove`,
    title,
    form(
      layout("note", said(says)),
      field({
        name: `${name}-ground`,
        label: "screen.intake.ground",
        help: "screen.intake.ground-help",
        takes: { one: GROUNDS.map((ground) => ({ value: ground, words: said(codeWord("store", ground)) })) },
        choices: "plain",
      }),
      field({ name: `${name}-order`, label: "screen.intake.which-order", takes: "line" }),
      field({ name: `${name}-kind`, label: "screen.intake.which-kind", takes: "line" }),
      field({ name: `${name}-demand`, label: "screen.intake.which-demand", takes: "line" }),
      layout("small", strong(said("screen.intake.reason-stays"))),
      removes,
    ),
  );

/** The ground a member gave, or what is missing of it. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundGiven(name: string, { chosen, typed }: Given): Missing | { readonly ground: ExpungeGround } {
  const ground = GROUNDS.find((one) => one === chosen(`${name}-ground`)) ?? null;
  if (ground === null) return missing("screen.intake.ground-needed");
  if (ground === "court_order") {
    const order = orNull(typed(`${name}-order`));
    return order === null ? missing("screen.intake.ground-more") : { ground: { ground, order } };
  }
  if (ground === "lawful_demand") {
    const [demandKind, demand] = [orNull(typed(`${name}-kind`)), orNull(typed(`${name}-demand`))];
    return demandKind === null || demand === null
      ? missing("screen.intake.ground-more")
      : { ground: { ground, demandKind, demand } };
  }
  return { ground: { ground } };
}

/** Removing a row in every version of it. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const removingRow = ({ offers, remember }: RegistersView, row: string): View | null =>
  !offers(OPS.removeRow)
    ? null
    : removing(
        row,
        "screen.registers.remove-row",
        "screen.registers.remove-row-says",
        act(OPS.removeRow, {
          key: row,
          label: "screen.registers.remove-row",
          reason: "asked",
          args: (given) => {
            const ground = groundGiven(row, given);
            return "missing" in ground ? ground : { row, ...ground, reason: given.reason };
          },
          then: ({ written: removed }) => remember({ removed, opened: null, matching: null }),
        }),
      );
/** What came of removing a row, and which documents hold it still. */
export const rowRemoved = ({ memory: { removed } }: RegistersView): View | null =>
  removed === null
    ? null
    : layout(
        "note",
        strong(said("screen.registers.row-removed")),
        removed.underHold ? paragraph(said("screen.document.removed-under-hold")) : null,
        removed.stillHeld.length === 0
          ? null
          : together(
              paragraph(said("screen.registers.row-still-in")),
              list(removed.stillHeld.map((one) => documentAt(asText(one)))),
            ),
      );

/** Removing the words that a member said of a register and that stand no more. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const removingWords = ({ offers, remember }: RegistersView, register: string): View | null =>
  !offers(OPS.expungeRegisterWords)
    ? null
    : removing(
        `words-${register}`,
        "screen.registers.remove-words",
        "screen.registers.remove-words-says",
        act(OPS.expungeRegisterWords, {
          key: register,
          label: "screen.registers.remove-words",
          reason: "asked",
          args: (given) => {
            const ground = groundGiven(`words-${register}`, given);
            return "missing" in ground ? ground : { of: { register }, ...ground, reason: given.reason };
          },
          then: ({ written: expunged }) => remember({ expunged }),
        }),
      );
export const wordsRemoved = ({ memory: { expunged } }: RegistersView): View | null =>
  expunged === null
    ? null
    : layout(
        "note",
        strong(said("screen.registers.words-removed")),
        expunged.underHold ? paragraph(said("screen.document.removed-under-hold")) : null,
      );
