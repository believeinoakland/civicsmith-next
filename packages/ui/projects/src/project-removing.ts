// Project: removing for good words that may not be held: a reason or a comment beside an act, where it is shown, and
// whatever else members wrote in the project, from one list of it all.

import { codeWord } from "@civicsmith/edge-words";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import {
  type Arguments,
  act,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  press,
  rows,
  said,
  state,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asked, byAndWhen, line, membersToChoose, remarkOf, turning, wordsOf } from "./parts.ts";
import { isIn, isOwner, type Memory, type ProjectView, projectOf } from "./project-seen.ts";

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;

/** A screen that keeps which ground was chosen, and for the words of which form. */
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
  const more = (
    name: "order" | "kind" | "demand",
    label: "screen.intake.which-order" | "screen.intake.which-kind" | "screen.intake.which-demand",
  ): View => field({ name: `${of}-${name}`, label, takes: "line" });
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

/** Removing the words beside an act for good, offered beside them while they are held to those who take part: `words` is
 *  their name, as the answer that showed them gave it. */
// canon:2fvj3r — Expunging
export function removingWords(view: ProjectView, words: string | null): View | null {
  if (words === null || words === "expunged" || !isIn(view) || !view.offers(OPS.expungeWords)) return null;
  const project = projectOf(view.address);
  const { memory, remember } = view;
  return memory.removing !== words
    ? press({
        key: `remove-${words}`,
        label: "screen.project.remove-words",
        means: "screen.project.remove-words-means",
        tone: "quiet",
        does: () => remember({ removing: words, ground: null }),
      })
    : form(
        grounds(view, words),
        layout(
          "acts",
          act(OPS.expungeWords, {
            key: words,
            reason: "none",
            args: (given) => {
              const why = groundOf(view, words, given);
              return "missing" in why ? why : { item: { project, words }, ...why };
            },
            then: () => remember({ removing: null, ground: null }),
          }),
          press({
            key: `keep-${words}`,
            label: "screen.project.remove-not",
            means: "screen.project.remove-not-means",
            tone: "quiet",
            does: () => remember({ removing: null, ground: null }),
          }),
        ),
      );
}

/** What a member wrote beside an act, with removing it for good; nothing where they wrote none. */
export function remarkShown(view: ProjectView, says: string | null, words: string | null): View | null {
  const shown = remarkOf(says, words);
  return shown === null ? null : layout("small", shown, removingWords(view, words));
}

type Kept = Answer<"wordsKept">["items"][number];
/** A text in the list, by its act and its place, since one act may have written several. */
const keyOf = ({ written }: Kept, at: number): string => `${written.act}/${at}`;

/** Every text members wrote in the project, those replaced since among them, to pick those that have to go. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function everyText(view: ProjectView): View {
  const { memory, readings, remember } = view;
  const project = projectOf(view.address);
  return state(asked(readings.kept), ({ items, next, withheld, sourceWithheld }) =>
    together(
      rows({
        name: "kept",
        rows: items.map((one, at) => {
          const { on, written, stands } = one;
          return {
            key: keyOf(one, at),
            words: wordsOf(written),
            beneath: line(
              said(codeWord("projects", on)),
              byAndWhen(one),
              stands ? null : said("screen.project.stands-no-longer"),
            ),
            ...(written.gone === null && { pick: said(codeWord("projects", on)) }),
          };
        }),
        empty: said("screen.project.texts-none"),
        hold: {
          acts: () =>
            together(
              grounds(view, "kept"),
              layout("small", said("screen.intake.reason-stays")),
              act(OPS.expungeFromProject, {
                reason: "asked",
                args: (given) => {
                  const why = groundOf(view, "kept", given);
                  const acts = [...new Set(given.picked("kept").map((key) => key.split("/")[0] ?? key))];
                  if (acts.length === 0) return { missing: "screen.project.texts-needed" };
                  return "missing" in why ? why : { project, what: { acts }, ...why, reason: given.reason };
                },
                then: () => remember({ ground: null }),
              }),
            ),
        },
      }),
      withheld || sourceWithheld ? layout("small", said("screen.projects.some-withheld")) : null,
      turning("kept", memory.keptOn ?? [], next, (keptOn) => remember({ keptOn })),
    ),
  );
}

/** The reasons given with the votes on an owner that still wait, which an owner can remove; but not the reader's own to
 *  choose while a vote to remove them is open, since another owner has to do that. */
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
const openVotes = (view: ProjectView): View => {
  const { given: all } = view.readings.who.is === "read" ? view.readings.who.value : { given: [] };
  const project = projectOf(view.address);
  const isOwnOpen = ({ member, owner, ownership }: (typeof all)[number]): boolean =>
    member === view.me?.member && owner && ownership !== null;
  return fold(
    "votes-words",
    "screen.project.votes-words",
    form(
      layout("small", said("screen.project.votes-words-says")),
      all.some(isOwnOpen) ? layout("small", said("screen.project.votes-words-own")) : null,
      membersToChoose(
        "votes-on",
        all.filter((one) => !isOwnOpen(one)),
      ),
      grounds(view, "votes"),
      act(OPS.expungeWords, {
        key: "votes",
        reason: "none",
        args: (given) => {
          const votesOn = given.chosen("votes-on");
          if (votesOn === null) return { missing: "screen.project.member-needed" };
          const why = groundOf(view, "votes", given);
          return "missing" in why ? why : { item: { project, votesOn }, ...why };
        },
        then: () => view.remember({ ground: null }),
      }),
    ),
  );
};

/** Finding words that may not be held, whoever wrote them, and removing them. */
export const removingTexts = (view: ProjectView): View | null =>
  !isIn(view)
    ? null
    : fold(
        "texts",
        "screen.project.texts",
        together(
          layout("note", said("screen.project.texts-says")),
          view.memory.keptOn === null
            ? layout(
                "acts",
                press({
                  label: "screen.project.texts-show",
                  means: "screen.project.texts-show-means",
                  does: () => view.remember({ keptOn: [] }),
                }),
              )
            : everyText(view),
          isOwner(view) ? openVotes(view) : null,
        ),
      );
