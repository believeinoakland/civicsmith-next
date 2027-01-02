// Removing words of an action for good: on which ground, and why; from its history, where every act that wrote something is
// listed, of one letter with its quoted words and names, or of a proposal.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import {
  type Arguments,
  act,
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
import type { ActionView, Memory } from "./action-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { note, small } from "./parts.ts";

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;
type Grounded = {
  readonly memory: Pick<Memory, "ground">;
  readonly remember: (change: Pick<Memory, "ground">) => void;
};

/** The fields that say why something has to go: `of` tells them from another's here. Two of the grounds have more to
 *  say, so which is chosen is kept in the screen's memory. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function grounds({ memory: { ground }, remember }: Grounded, of: string): View {
  const stands = ground?.of === of ? ground.is : null;
  const more = (name: "order" | "kind" | "demand", label: Phrase): View =>
    field({ name: `${of}-${name}`, label, takes: "line" });
  return together(
    field({
      name: `${of}-ground`,
      label: "screen.intake.ground",
      help: "screen.intake.ground-help",
      takes: { one: GROUNDS.map((value) => ({ value, words: said(codeWord("store", value)) })) },
      choices: "plain",
      atOnce: {
        stands: stands ?? "",
        choose: (value) => {
          const is = GROUNDS.find((one) => one === value);
          remember({ ground: is === undefined ? null : { of, is } });
        },
      },
    }),
    stands === "court_order" ? more("order", "screen.intake.which-order") : null,
    stands === "lawful_demand" ? more("kind", "screen.intake.which-kind") : null,
    stands === "lawful_demand" ? more("demand", "screen.intake.which-demand") : null,
  );
}
/** The ground as those fields give it, or what is missing of it. */
export function groundOf(
  { memory: { ground } }: Pick<Grounded, "memory">,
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

/** The act that removes them, with its ground: `what` says which, from what the member picked. */
// canon:2fvj3r — Expunging
export const removes = (
  view: ActionView,
  of: string,
  what: (given: Given) => Taken<"expungeFromAction">["what"],
): View =>
  together(
    grounds(view, of),
    small(said("screen.action.remove-hold")),
    act(OPS.expungeFromAction, {
      key: of,
      reason: "asked",
      args: (given) => {
        const all = what(given);
        if (all.length === 0) return { missing: "screen.action.remove-needed" };
        const why = groundOf(view, of, given);
        return "missing" in why ? why : { what: all, ...why, reason: given.reason };
      },
      then: () => view.remember({ ground: null, removing: null }),
    }),
  );

/** Removing all that one letter quotes and names, a proposal, or whatever was proposed for the action and names something
 *  since gone, which nobody is shown, behind a press. */
export const removingOne = (
  view: ActionView,
  of: string,
  what: { readonly entry: string } | { readonly proposal: string } | { readonly proposalsOfGone: string },
) =>
  !view.offers(OPS.expungeFromAction)
    ? null
    : view.memory.removing !== of
      ? press({
          key: `remove-${of}`,
          label: "proposalsOfGone" in what ? "screen.project.remove-gone" : "screen.project.remove-words",
          means: "screen.project.remove-words-means",
          tone: "quiet",
          does: () => view.remember({ removing: of, ground: null }),
        })
      : form(
          "entry" in what
            ? small(said("screen.action.remove-entry"))
            : "proposalsOfGone" in what
              ? note(said("screen.action.remove-gone-says"))
              : null,
          removes(view, of, () => [what]),
          layout(
            "acts",
            press({
              key: `keep-${of}`,
              label: "screen.project.remove-not",
              means: "screen.project.remove-not-means",
              tone: "quiet",
              does: () => view.remember({ removing: null, ground: null }),
            }),
          ),
        );
