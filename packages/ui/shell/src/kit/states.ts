// The ordinary states of what a screen reads, a wait, and a refusal.

import type { MarkKey } from "@civicsmith/edge-words";
import { refusalWords } from "@civicsmith/edge-words";
import type { ProgramCode, Reading, RefusalShown, View, ViewPart, WaitShown } from "../../contract.ts";
import { type Content, element, icon, made, mark, type Phrase, parts, sayIt } from "../view.ts";

const space: Content = { is: "text", text: " " };

// canon:2g6e7b — The ordinary states share one vocabulary on every screen
export const loading: View = made(
  element("p", { class: "cs-state", "data-state": "loading", role: "status" }, [
    element("span", { class: "bar", "aria-hidden": "true" }),
    sayIt("screen.shell.loading"),
  ]),
);
// canon:rf46rp — An empty screen offers a next step only on something the member has just created
export const empty = (word: Phrase = "screen.shell.nothing-here", next?: ViewPart): View =>
  made(element("div", { class: "cs-state", "data-state": "empty" }, [sayIt(word), ...parts(next)]));

const unread = (what: Phrase, ...why: readonly Content[]): View =>
  made(element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [sayIt(what), space, ...why]));

/** What is said of a code of the program's own door, and what to do then. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
const OF_THE_PROGRAM: Readonly<Record<ProgramCode, readonly [says: Phrase, next: Phrase]>> = {
  request_malformed: ["screen.shell.request-malformed", "screen.shell.request-malformed-next"],
  request_too_large: ["screen.shell.request-too-large", "screen.shell.request-too-large-next"],
  origin_refused: ["screen.shell.origin-refused", "screen.shell.origin-refused-next"],
  path_unknown: ["screen.shell.path-unknown", "screen.shell.path-unknown-next"],
  page_undrawn: ["screen.shell.page-undrawn", "screen.shell.page-undrawn-next"],
  being_put_back: ["screen.shell.being-put-back", "screen.shell.being-put-back-next"],
  not_started: ["screen.shell.not-started", "screen.shell.not-started-next"],
  failed: ["screen.shell.failed", "screen.shell.failed-next"],
};

/** Whether a code is one the program's door gives whoever asks: nothing was asked of a package, so it says nothing of the
 *  caller. */
export const isOfTheProgram = (code: string): boolean => Object.hasOwn(OF_THE_PROGRAM, code);

const list = (each: readonly (readonly Content[])[]): readonly Content[] =>
  each.length === 0
    ? []
    : [
        element(
          "ul",
          { class: "mk-list" },
          each.map((one) => element("li", {}, one)),
        ),
      ];

/** What a refusal tells after its sentence: why, with its facts, the items it names, what to do next, and from when the
 *  same may be asked again. */
const said = (given: RefusalShown): { readonly says: Content; readonly rest: readonly Content[] } => {
  const { refusal, op, names } = given;
  const own = isOfTheProgram(refusal.code) ? OF_THE_PROGRAM[refusal.code as ProgramCode] : null;
  const words =
    own === null
      ? refusalWords({ ...refusal, op: op ?? null })
      : { says: own[0], facts: [], next: own[1], nothingWritten: null };
  const items = refusal.items ?? [];
  return {
    says: sayIt(words.says),
    rest: [
      ...list(words.facts.map((fact) => [sayIt(fact)])),
      ...(names === undefined ? [] : list(items.map((item) => parts(names(item))))),
      ...parts(given.also),
      element("span", { class: "next" }, [space, sayIt(words.next)]),
      ...(refusal.askAgain === undefined
        ? []
        : [space, sayIt("screen.shell.ask-again-from"), space, { is: "moment", at: refusal.askAgain } as const]),
      ...(given.act === true && words.nothingWritten !== null ? [space, sayIt(words.nothingWritten)] : []),
    ],
  };
};

/** Says that something could not be read, what it was, and why. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const couldNotRead = (
  what: Phrase,
  reading: Extract<Reading<unknown>, { readonly is: "refused" | "unreached" }>,
): View => {
  if (reading.is === "unreached") return unread(what, sayIt("screen.shell.no-answer"));
  const { says, rest } = said({ refusal: reading.refusal, op: reading.op });
  return unread(what, says, ...rest);
};

export const state = <T>(
  reading: Reading<T>,
  draw: (value: T) => ViewPart,
  options: { readonly none?: (value: T) => boolean; readonly empty?: View } = {},
): View => {
  if (reading.is === "waiting") return loading;
  if (reading.is !== "read") return couldNotRead("screen.shell.could-not-read", reading);
  if (options.none?.(reading.value) === true) return options.empty ?? empty();
  return made({ is: "several", parts: parts(draw(reading.value)) });
};

const REFUSED: readonly [name: MarkKey, means: MarkKey] = ["mark.gap.refused.name", "mark.gap.refused.means"];
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
export const refusal = (given: RefusalShown): View => {
  const { says, rest } = said(given);
  return made(
    element("div", { class: "cs-gap", "data-gap": "refused", role: "alert" }, [
      icon("refused"),
      element("span", {}, [
        element("b", {}, [sayIt(REFUSED[0])], { tip: mark(sayIt(REFUSED[1])) }),
        { is: "text", text: ". " },
        says,
        ...rest,
      ]),
    ]),
  );
};
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
export const turnedAway = (...says: readonly ViewPart[]): View =>
  made(
    element("div", { class: "cs-gap", "data-gap": "refused" }, [
      icon("refused"),
      element("span", {}, says.flatMap(parts)),
    ]),
  );

// canon:922p09 — Every wait names what is awaited, from whom, and the expected or legal date, or that none is set
export const wait = (given: WaitShown): View =>
  made(
    element("span", { class: "cs-wait" }, [
      icon("clock"),
      element("span", {}, [
        sayIt("screen.shell.waiting-for"),
        space,
        ...parts(given.what),
        { is: "text", text: ", " },
        sayIt("screen.shell.waiting-from"),
        space,
        ...parts(given.from),
        { is: "text", text: ", " },
        ...(given.by === null
          ? [sayIt("screen.shell.waiting-undated")]
          : [sayIt("screen.shell.waiting-by"), space, ...parts(given.by)]),
      ]),
    ]),
  );
