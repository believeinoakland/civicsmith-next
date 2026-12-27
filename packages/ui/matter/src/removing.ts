// Why words have to go for good, as whoever removes them says it.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import {
  type Arguments,
  field,
  type Given,
  type Missing,
  type Phrase,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { choosingAtOnce } from "./parts.ts";

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;
/** Which ground was chosen, for the words of which form. */
export type Ground = { readonly of: string; readonly is: (typeof GROUNDS)[number] } | null;

/** The fields that say why something has to go: `of` tells them from another's here. Two of the grounds have more to
 *  say, so which is chosen is kept in the screen's memory. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function grounds(ground: Ground, of: string, choose: (ground: Ground) => void): View {
  const stands = ground?.of === of ? ground.is : null;
  const more = (name: "order" | "kind" | "demand", label: Phrase): View =>
    field({ name: `${of}-${name}`, label, takes: "line" });
  return together(
    choosingAtOnce({
      name: `${of}-ground`,
      label: "screen.intake.ground",
      help: "screen.intake.ground-help",
      all: GROUNDS.map((value) => ({ value, words: said(codeWord("store", value)) })),
      stands,
      choose: (value) => {
        const is = GROUNDS.find((one) => one === value);
        choose(is === undefined ? null : { of, is });
      },
    }),
    stands === "court_order" ? more("order", "screen.intake.which-order") : null,
    stands === "lawful_demand" ? more("kind", "screen.intake.which-kind") : null,
    stands === "lawful_demand" ? more("demand", "screen.intake.which-demand") : null,
  );
}
/** The ground as those fields give it, or what is missing of it. */
export function groundOf(
  ground: Ground,
  of: string,
  { typed }: Given,
): { readonly ground: Arguments<ExpungeGround> } | Missing {
  const given = (name: string): string => typed(`${of}-${name}`).trim();
  const is = ground?.of === of ? ground.is : null;
  switch (is) {
    case null:
      return { missing: "screen.intake.ground-needed" };
    case "court_order":
      return given("order") === ""
        ? { missing: "screen.intake.ground-more" }
        : { ground: { ground: is, order: given("order") } };
    case "lawful_demand":
      return given("kind") === "" || given("demand") === ""
        ? { missing: "screen.intake.ground-more" }
        : { ground: { ground: is, demandKind: given("kind"), demand: given("demand") } };
    default:
      return { ground: { ground: is } };
  }
}
