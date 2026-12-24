// How a screen is laid out: its heading, sections, lists and rows, and the numbered parts of a long task.

import type { IconName } from "@civicsmith/ui-assets";
import type { LayoutName, PartState, RowParts, ThingShown, View, ViewPart } from "../../contract.ts";
import { contentOf, element, guidance, icon, made, mark, type Phrase, parts, placed, sayIt } from "../view.ts";

const CLASSES: Readonly<Record<LayoutName, string>> = {
  acts: "mk-acts",
  areas: "mk-areas",
  beside: "mk-frontgrid",
  cards: "mk-cards",
  card: "mk-card",
  columns: "mk-grid2",
  doors: "mk-doors",
  note: "mk-note",
  panel: "mk-signin",
  passage: "mk-passage rec",
  sheet: "cs-sheet",
  stack: "mk-stack",
  step: "cs-wizard",
  tiles: "mk-tiles",
  welcome: "mk-welcome",
};

export const layout = (name: LayoutName, ...given: readonly ViewPart[]): View =>
  made(element("div", { class: CLASSES[name] }, given.flatMap(parts)));

export const paragraph = (...given: readonly ViewPart[]): View => made(element("p", {}, given.flatMap(parts)));

export const list = (items: readonly ViewPart[], options: { readonly numbered?: boolean } = {}): View =>
  made(
    element(
      options.numbered ? "ol" : "ul",
      { class: "mk-list" },
      items.map((item) => element("li", {}, parts(item))),
    ),
  );

export const facts = (rows: readonly (readonly [Phrase, ViewPart])[]): View =>
  made(
    element(
      "dl",
      { class: "mk-dl" },
      rows.flatMap(([name, value]) => [element("dt", {}, [sayIt(name)]), element("dd", {}, parts(value))]),
    ),
  );

// canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
export const heading = (
  purpose: Phrase,
  named: Phrase | { readonly thing: View; readonly card: readonly ViewPart[] },
): View =>
  typeof named === "object" && "thing" in named
    ? made(
        element("h1", { class: "t-title t-record" }, parts(named.thing), {
          key: "heading",
          tip: mark(...named.card.flatMap(parts), sayIt(purpose)),
        }),
      )
    : made(element("h1", { class: "t-title" }, [sayIt(named)], { key: "heading", tip: guidance(sayIt(purpose)) }));

export const section = (title: Phrase, body: ViewPart, options: { readonly means?: Phrase } = {}): View =>
  made(
    element("section", { class: "cs-section" }, [
      element("h2", {}, [sayIt(title)], { tip: options.means === undefined ? null : guidance(sayIt(options.means)) }),
      ...parts(body),
    ]),
  );

// canon:q9hq7y — On a desktop or laptop, the work sits in the middle and the dock on the right
export const row = (given: RowParts): View => {
  const marked = parts(given.mark);
  const beneath = parts(given.beneath);
  const drawn = element(
    "div",
    { class: "cs-row", "data-lead": marked.length === 0 ? "none" : null },
    [
      ...(marked.length === 0 ? [] : [element("span", {}, marked)]),
      element("span", {}, parts(given.words)),
      ...(given.end === undefined ? [] : [element("span", {}, parts(given.end))]),
      ...(beneath.length === 0 ? [] : [element("span", { class: "meta" }, beneath)]),
    ],
    { key: given.key },
  );
  return made(given.key === undefined ? drawn : placed(given.key, drawn));
};

// canon:ex0thw — Long tasks are drawn in numbered parts that open and close
export const part = (
  number: number,
  title: Phrase,
  why: Phrase,
  state: PartState,
  body: ViewPart,
  options: { readonly open?: boolean } = {},
): View =>
  made(
    element(
      "details",
      { class: "cs-part", "data-state": state, "data-opens": options.open === true },
      [
        element("summary", {}, [
          element("span", { class: "n" }, [state === "done" ? icon("accepted") : { is: "figure", value: number }]),
          element("span", { class: "t" }, [sayIt(title)]),
          element("span", { class: "why" }, [sayIt(why)]),
          element("span", { class: "cs-due" }, [sayIt(PART_WORDS[state])]),
          element("span", { class: "chev", "aria-hidden": "true" }),
        ]),
        element("div", { class: "body" }, parts(body)),
      ],
      { key: `part-${number}` },
    ),
  );

const PART_WORDS: Readonly<Record<PartState, Phrase>> = {
  needed: "screen.shell.part-needed",
  done: "screen.shell.part-done",
  optional: "screen.shell.part-optional",
};

// canon:0ggwx5 — An explanation that frames a screen folds to one line
export const fold = (
  name: string,
  title: Phrase,
  body: ViewPart,
  options: { readonly firstVisit?: boolean } = {},
): View =>
  made(
    element(
      "details",
      { class: "mk-more", "data-opens": false, "data-first-visit": options.firstVisit === true ? name : null },
      [element("summary", {}, [sayIt(title)]), element("div", { class: "mk-stack" }, parts(body))],
      { key: `fold-${name}` },
    ),
  );

// canon:d6accz — Names of people, offices and documents carry a dotted underline and open a card
export const thing = (given: ThingShown): View =>
  made({
    is: "thing",
    kind: given.kind,
    id: given.id,
    name: contentOf(given.name),
    card: mark(...given.card.flatMap(parts)),
  });

export const link = (
  address: string,
  words: ViewPart,
  options: { readonly as?: "button" | "primary" } = {},
): View =>
  made(
    element(
      "a",
      {
        href: address,
        class: options.as === undefined ? null : "cs-btn",
        "data-tone": options.as === "primary" ? "primary" : null,
      },
      parts(words),
    ),
  );

export const withIcon = (name: IconName, ...given: readonly ViewPart[]): View =>
  made(element("span", {}, [icon(name), { is: "text", text: " " }, ...given.flatMap(parts)]));
