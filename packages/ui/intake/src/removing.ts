// Removing something for good: the ground it is removed on, which the law or the material itself gives.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { type Arguments, field, type Given, layout, type Missing, said, type View } from "@civicsmith/ui-shell";

export type Ground = ExpungeGround["ground"];
const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const satisfies Ground[];

/** The fields that say on what ground something is removed, and what the reason must leave out, since it is kept. `key` tells them from another's on the same screen; `stands`
 *  is the ground chosen, kept in the screen's memory, since two of them have more to say. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const grounds = (
  key: string,
  stands: Ground | null,
  choose: (ground: Ground | null) => void,
): readonly (View | null)[] => {
  const line = (
    name: string,
    label: "screen.intake.which-order" | "screen.intake.which-kind" | "screen.intake.which-demand",
  ) => field({ name: `${name}-${key}`, label, takes: "line" });
  return [
    field({
      name: `ground-${key}`,
      label: "screen.intake.ground",
      help: "screen.intake.ground-help",
      takes: { one: GROUNDS.map((value) => ({ value, words: said(codeWord("store", value)) })) },
      choices: "plain",
      atOnce: { stands: stands ?? "", choose: (value) => choose(GROUNDS.find((one) => one === value) ?? null) },
    }),
    stands === "court_order" ? line("order", "screen.intake.which-order") : null,
    stands === "lawful_demand" ? line("kind", "screen.intake.which-kind") : null,
    stands === "lawful_demand" ? line("demand", "screen.intake.which-demand") : null,
    layout("note", said("screen.intake.reason-stays")),
  ];
};

/** The ground as those fields give it. */
export function groundOf(key: string, ground: Ground | null, { typed }: Given): Arguments<ExpungeGround> | Missing {
  const given = (name: string): string => typed(`${name}-${key}`).trim();
  switch (ground) {
    case null:
      return { missing: "screen.intake.ground-needed" };
    case "court_order":
      return given("order") === "" ? { missing: "screen.intake.ground-more" } : { ground, order: given("order") };
    case "lawful_demand":
      return given("kind") === "" || given("demand") === ""
        ? { missing: "screen.intake.ground-more" }
        : { ground, demandKind: given("kind"), demand: given("demand") };
    default:
      return { ground };
  }
}
