// Removing for good words that may not be held: the ground it rests on, asked as it is asked everywhere, and the button
// that opens it.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import {
  type Arguments,
  field,
  form,
  type Given,
  layout,
  type Missing,
  type Phrase,
  press,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { small } from "./parts.ts";

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;
export type Ground = (typeof GROUNDS)[number];

/** A screen that keeps which words are being removed, and on what ground, since two of the grounds have more to say. */
export type Removing = {
  readonly memory: { readonly removing: string | null; readonly ground: Ground | null };
  readonly remember: (change: { readonly removing: string | null; readonly ground: Ground | null }) => void;
};

/** The fields that say why something has to go. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function grounds({ memory: { removing, ground }, remember }: Removing): View {
  const more = (name: "order" | "kind" | "demand", label: Phrase): View =>
    field({ name: `${removing}-${name}`, label, takes: "line" });
  return together(
    field({
      name: `${removing}-ground`,
      label: "screen.intake.ground",
      help: "screen.intake.ground-help",
      takes: { one: GROUNDS.map((value) => ({ value, words: said(codeWord("store", value)) })) },
      choices: "plain",
      atOnce: {
        stands: ground ?? "",
        choose: (value) => remember({ removing, ground: GROUNDS.find((one) => one === value) ?? null }),
      },
    }),
    ground === "court_order" ? more("order", "screen.intake.which-order") : null,
    ground === "lawful_demand" ? more("kind", "screen.intake.which-kind") : null,
    ground === "lawful_demand" ? more("demand", "screen.intake.which-demand") : null,
  );
}

/** The ground as those fields give it, or what is missing of it. */
export function groundOf(
  { memory: { removing, ground } }: Pick<Removing, "memory">,
  { typed }: Given,
): { readonly ground: Arguments<ExpungeGround> } | Missing {
  const given = (name: string): string => typed(`${removing}-${name}`).trim();
  const more: Missing = { missing: "screen.intake.ground-more" };
  switch (ground) {
    case null:
      return { missing: "screen.intake.ground-needed" };
    case "court_order":
      return given("order") === "" ? more : { ground: { ground, order: given("order") } };
    case "lawful_demand":
      return given("kind") === "" || given("demand") === ""
        ? more
        : { ground: { ground, demandKind: given("kind"), demand: given("demand") } };
    default:
      return { ground: { ground } };
  }
}

/** The way to removing one thing: closed, a button; open, the ground, what else goes with it, and the act. `of` tells it
 *  from the others here. */
// canon:2fvj3r — Expunging
export function removing(
  view: Removing,
  of: string,
  given: { readonly act: View; readonly label?: Phrase; readonly says?: Phrase },
): View {
  const { memory, remember } = view;
  if (memory.removing !== of)
    return press({
      key: `remove-${of}`,
      label: given.label ?? "screen.project.remove-words",
      means: "screen.project.remove-words-means",
      tone: "quiet",
      does: () => remember({ removing: of, ground: null }),
    });
  return form(
    grounds(view),
    given.says === undefined ? null : small(said(given.says)),
    small(said("screen.intake.reason-stays")),
    layout(
      "acts",
      given.act,
      press({
        key: `keep-${of}`,
        label: "screen.project.remove-not",
        means: "screen.project.remove-not-means",
        tone: "quiet",
        does: () => remember({ removing: null, ground: null }),
      }),
    ),
  );
}
