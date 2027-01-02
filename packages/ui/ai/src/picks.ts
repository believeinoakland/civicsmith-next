// The menus of an answer that is made of the papers' own sentences. What an AI decided in it is changed where it stands: a sentence,
// or a line beneath it, is pressed and opens what can be done with it, with whose word it is first. What a member changed says so in
// its place, and the way back stands in the same fold.

import type { AnswerSentence, RunResult } from "@civicsmith/slice-answer-check";
import { fold, layout, type Phrase, paragraph, press, said, type View, withIcon, written } from "@civicsmith/ui-shell";
import { type Adjusted, adjusted, type MemberPick, type PickedFrom, picked, pickedFrom, unpicked } from "./adjusted.ts";
import type { Keeper } from "./keeper.ts";

type Answered = Extract<RunResult, { readonly is: "answer" }>;
/** An answer whose reader may change it: what its picks bear on and how it stands by them, `null` where there are none and it is shown
 *  as it came. `name` tells its folds and buttons from those of other answers. */
export type Picking = {
  readonly name: string;
  readonly from: PickedFrom;
  readonly picks: readonly MemberPick[];
  readonly how: Adjusted | null;
  readonly change: (change: (picks: readonly MemberPick[]) => readonly MemberPick[]) => void;
};
/** What of a turn says whether its answer may be changed yet. */
type Settled = {
  readonly key: string;
  readonly mark: string | null;
  readonly picks: readonly MemberPick[];
  readonly kept: number | null;
  readonly notKept: "shared" | "failed" | null;
};
/** The same of an answer, its places by the order in which `named` are, its sentences without what comes next in their papers. `null`
 *  where no AI named any of them, where its reader may no longer see all that was read, and until it is settled whether this device
 *  keeps it: what was changed before would be lost. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function pickingOf(
  named: readonly AnswerSentence[],
  { searched }: Pick<Answered, "searched">,
  { key, mark, picks, kept, notKept }: Settled,
  keeper: Pick<Keeper, "pick"> | null,
): Picking | null {
  if (searched === undefined || "withheld" in searched || named.length === 0) return null;
  if (mark === null || keeper === null || (kept === null && notKept === null)) return null;
  const from = pickedFrom(named, searched);
  const how = picks.length === 0 ? null : adjusted(from, picks);
  return { name: key, from, picks, how, change: (change) => void keeper.pick(mark, change) };
}

// ---- what is pressed ----

type Whose = "picked-by-ai" | "picked-by-you" | "counted-by-us" | "ai-unmarked";
const whose = (word: Whose): View => layout("small", said(`screen.assistant.${word}`));
/** A button by which a pick is made or taken back. */
const does = (
  { change }: Picking,
  key: string,
  label: Phrase,
  means: Phrase,
  by: (picks: readonly MemberPick[]) => readonly MemberPick[],
): View => press({ key, label, means, tone: "quiet", does: () => change(by) });
const putBack = (picking: Picking, key: string, pick: MemberPick): View =>
  does(picking, key, "screen.assistant.put-back", "screen.assistant.put-back-means", (picks) => unpicked(picks, pick));

/** What a menu holds: what is told first, and what can be pressed. Both always stand, each as one part of the page, and whatever stands
 *  above a menu is the same before a press and after. So its fold stays open, and the keyboard goes to what takes the place of the button
 *  that was pressed. */
const menuOf = (told: readonly (View | null)[], ...buttons: readonly View[]): View =>
  layout("stack", layout("stack", ...told), layout("acts", ...buttons));
/** One of Civicsmith's own lines, as what is pressed. Twice small: by that the style sheet knows it from a fold's heading. */
const pressed = (name: string, title: Phrase, menu: View): View =>
  layout("small", layout("small", fold(name, title, menu)));

/** The heading over some of the sentences, as what is pressed: by these two the style sheet leaves it a heading's weight. */
const headed = (name: string, title: Phrase, menu: View): View =>
  layout("note", layout("small", fold(name, title, menu)));

/** A sentence as it stands: what it says, which is pressed, with its papers beneath. One that was left out stays at its place as one
 *  line, which holds what it said and what went with it. `isGuard`: it may change what another one says that stands. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function sentenceShown(
  picking: Picking,
  at: number,
  rests: View | null,
  { gone, isGuard }: { readonly gone: readonly View[]; readonly isGuard: boolean },
): View {
  const { name, from, how } = picking;
  const line = from.lines[at] ?? { text: "", places: [] };
  const key = `line-${name}-${at}`;
  const words = { key: "screen.assistant.line-words", values: { words: line.text } } as const;
  // Left out or not it is one fold at one place.
  const opens = (title: Phrase, beneath: View | null, menu: View): View =>
    layout("stack", layout("passage", fold(key, title, menu)), beneath);
  switch (how?.lines[at]?.stands) {
    case "left_out":
      return opens(
        "screen.assistant.left-out-by-you",
        null,
        menuOf([paragraph(written(line.text)), rests, ...gone], putBack(picking, key, { does: "leave_out", line })),
      );
    case "put_in":
      return opens(
        words,
        rests,
        menuOf(
          [whose("picked-by-you")],
          does(picking, key, "screen.assistant.take-out-again", "screen.assistant.take-out-again-means", (picks) =>
            unpicked(picks, { does: "put_in", line }),
          ),
        ),
      );
    default:
      return opens(
        words,
        rests,
        menuOf(
          [whose("picked-by-ai")],
          from.first?.includes(at) === true
            ? does(
                picking,
                key,
                "screen.assistant.put-with-answer",
                "screen.assistant.put-with-answer-means",
                (picks) => picked(picks, { does: "put_in", line }),
              )
            : does(
                picking,
                key,
                "screen.assistant.leave-out",
                isGuard ? "screen.assistant.leave-out-guard-means" : "screen.assistant.leave-out-means",
                (picks) => picked(picks, { does: "leave_out", line }),
              ),
        ),
      );
  }
}

const linesAt = ({ from }: Picking, places: readonly number[]) => places.flatMap((at) => from.lines[at] ?? []);
const sayingSame = (picking: Picking, key: string, lines: readonly PickedFrom["lines"][number][]): View =>
  does(picking, `${key}-same`, "screen.assistant.say-same", "screen.assistant.say-same-means", (picks) =>
    picked(picks, { does: "same", lines }),
  );

/** That a sentence differs from others, by the set of that number in the answer: what an AI says goes once the member says that it
 *  doesn't; what is proved stays, with that behind it. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function differsShown(picking: Picking, at: number, nth: number, isProved: boolean, label: Phrase): View {
  const lines = linesAt(picking, picking.from.differ[nth] ?? []);
  const key = `differ-${picking.name}-${nth}-${at}`;
  const isSame = picking.how?.saidOfDiffer[nth] === "same";
  const button = isSame ? putBack(picking, `${key}-same`, { does: "same", lines }) : sayingSame(picking, key, lines);
  if (!isProved)
    return isSame
      ? pressed(key, "screen.assistant.you-said-same", menuOf([whose("picked-by-you"), toldBefore(label)], button))
      : pressed(key, label, menuOf([whose("picked-by-ai")], button));
  return layout(
    "stack",
    pressed(key, label, menuOf([whose("counted-by-us")], button)),
    isSame ? layout("small", said("screen.assistant.you-said-same")) : null,
  );
}
/** What stood in a line before its reader said otherwise, which also names the other sentences. */
const toldBefore = (label: Phrase): View => layout("small", said(label));

/** That two amounts stand for one thing asked, which no AI marked, by the pair of that number in the answer; `null` once one of the
 *  two has no sentence left. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function twoAmountsShown(picking: Picking, at: number, nth: number, label: Phrase): View | null {
  const word = picking.how?.saidOfTwo[nth] ?? null;
  if (word === "gone") return null;
  const lines = linesAt(picking, (picking.from.twoAmounts?.[nth] ?? []).flat());
  const key = `two-${picking.name}-${nth}-${at}`;
  if (word === null)
    return pressed(
      key,
      label,
      menuOf(
        [whose("ai-unmarked")],
        does(picking, `${key}-differ`, "screen.assistant.say-differ", "screen.assistant.say-same-means", (picks) =>
          picked(picks, { does: "differ", lines }),
        ),
        sayingSame(picking, key, lines),
      ),
    );
  return pressed(
    key,
    `screen.assistant.you-said-${word}`,
    menuOf([whose("picked-by-you"), toldBefore(label)], putBack(picking, `${key}-${word}`, { does: word, lines })),
  );
}

/** The heading of a contract's or case's number, over whose sentences alone the reader may let the answer stand. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function headShown(picking: Picking, number: string, label: Phrase): View {
  const key = `head-${picking.name}-${number}`;
  const isChosen = chosenOf(picking) === number;
  return headed(
    key,
    label,
    menuOf(
      isChosen ? [whose("picked-by-you")] : [],
      isChosen ? showingOthers(picking, key, number) : choosing(picking, key, number),
    ),
  );
}
const choosing = (picking: Picking, key: string, number: string): View =>
  does(picking, key, "screen.assistant.only-this", "screen.assistant.only-this-means", (picks) =>
    picked(picks, { does: "only", number }),
  );
const showingOthers = (picking: Picking, key: string, number: string): View =>
  does(picking, key, "screen.assistant.show-others", "screen.assistant.show-others-means", (picks) =>
    unpicked(picks, { does: "only", number }),
  );
/** The number that the reader lets stand alone, `null` where they chose none that the answer has. */
export function chosenOf({ picks, from: { heads = [] } }: Picking): string | null {
  const only = picks.findLast((pick) => pick.does === "only");
  return only?.does === "only" && heads.some(({ number }) => number === only.number) ? only.number : null;
}
/** In place of the heading and the sentences of a number that the reader didn't choose: one line, which holds them. Its fold has the
 *  heading's name, by which it stays open. */
export const othersFolded = (picking: Picking, number: string, chosen: string, its: readonly View[]): View =>
  headed(
    `head-${picking.name}-${number}`,
    { key: "screen.assistant.left-out-number", values: { number } },
    menuOf(its, showingOthers(picking, `head-${picking.name}-${number}`, chosen)),
  );

// ---- of the answer as a whole ----

/** Above an answer: that it can be changed, or that it was, and where the device couldn't keep the last change, that. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export const changedShown = ({ picks }: Picking, isNotPicked: boolean): View =>
  layout(
    "stack",
    layout("small", said(picks.length === 0 ? "screen.assistant.press-to-change" : "screen.assistant.you-changed")),
    isNotPicked ? paragraph(withIcon("hold", said("screen.assistant.not-picked"))) : null,
  );

/** How far an answer goes as its reader left it: `as_it_came` where no pick of theirs bears on that, as none by which a sentence was put
 *  in; `null` where only what they left
 *  out leaves a part open, of which each is told beneath. */
export function howFarLeft({ how, from }: Picking): Phrase | "as_it_came" | null {
  if (how === null) return "as_it_came";
  if (how.answered.length === 0 && how.lines.every(({ stands }) => stands === "as_it_came" || stands === "put_in"))
    return "as_it_came";
  switch (how.answers) {
    case "all":
      return "screen.assistant.as-left-all";
    case "untold":
      return "screen.assistant.as-left-untold";
    case "nothing_left":
      return "screen.assistant.as-left-nothing";
    case "some":
      // That an AI found no whole answer to a part is said of what it left open alone.
      return from.parts === undefined || how.open.some(({ byMember }) => !byMember) ? "as_it_came" : null;
    default:
      return "as_it_came";
  }
}

/** The parts of what was asked that no sentence answers wholly, the AI's own first and then those that its reader emptied. One that they
 *  said is answered stays where the AI left it open, and else comes last. Each is pressed, where a sentence stands that may answer it. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export function partsShown(picking: Picking): readonly View[] {
  const { from, how } = picking;
  const came = [...from.notAnswered, ...(from.isOpenUntold === true ? [null] : [])];
  const open = how?.open ?? came.map((asked) => ({ asked, byMember: false }));
  const answered = how?.answered ?? [];
  const far = how?.answers ?? from.answers;
  const isAnyThere = far !== null && far !== "none" && far !== "nothing_left";
  const openOf = (isMine: boolean) => open.flatMap(({ asked, byMember }) => (byMember === isMine ? [asked] : []));
  const shownUnder = (head: Phrase, all: readonly (string | null)[], isMine: boolean): readonly View[] => {
    const each = (asked: string | null): View =>
      answered.includes(asked) ? answeredShown(picking, asked) : partShown(picking, asked, isMine, isAnyThere);
    const told = all.filter((asked) => asked !== null);
    return [
      ...(told.length === 0 ? [] : [paragraph(said(head)), ...told.map(each)]),
      ...(told.length === all.length ? [] : [each(null)]),
    ];
  };
  const leftOpen = new Set((from.parts ?? []).flatMap(({ asked, isWhole }) => (isWhole ? [] : [asked])));
  const byAi = from.parts === undefined || how === null ? openOf(false) : [...leftOpen];
  return [
    ...shownUnder("screen.assistant.nothing-found-for", byAi, false),
    ...shownUnder("screen.assistant.as-left-open", openOf(true), true),
    ...answered.filter((asked) => !leftOpen.has(asked)).map((asked) => answeredShown(picking, asked)),
  ];
}
/** What a part's fold and its button are called, `null` where the answer doesn't have that part by itself, as an older one. */
function partKey({ name, from: { parts = [] } }: Picking, asked: string | null): string | null {
  const at = parts.findIndex((part) => part.asked === asked);
  return at === -1 ? null : `part-${name}-${at}`;
}
function partShown(picking: Picking, asked: string | null, isMine: boolean, isAnyThere: boolean): View {
  const untold = isMine ? "screen.assistant.as-left-part-open" : "screen.assistant.part-untold";
  const title: Phrase = asked === null ? untold : { key: "screen.assistant.part-words", values: { words: asked } };
  const key = partKey(picking, asked);
  if (key === null || !isAnyThere) return paragraph(said(title));
  return pressed(
    key,
    title,
    menuOf(
      [whose(isMine ? "picked-by-you" : "picked-by-ai")],
      does(picking, key, "screen.assistant.say-answered", "screen.assistant.say-answered-means", (picks) =>
        picked(picks, { does: "answered", asked }),
      ),
    ),
  );
}
function answeredShown(picking: Picking, asked: string | null): View {
  const key = partKey(picking, asked) ?? "part";
  return pressed(
    key,
    asked === null
      ? "screen.assistant.you-said-part-answered"
      : { key: "screen.assistant.you-said-answered", values: { words: asked } },
    menuOf([whose("picked-by-you")], putBack(picking, key, { does: "answered", asked })),
  );
}
