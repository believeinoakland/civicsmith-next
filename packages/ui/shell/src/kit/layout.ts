// How a screen is laid out: its heading, sections, lists and rows, and the numbered parts of a long task.

import type { IconName } from "@civicsmith/ui-assets";
import type {
  ArticleShown,
  DoorShown,
  LayoutName,
  PartState,
  RowParts,
  StepWalked,
  ThingShown,
  View,
  ViewPart,
} from "../../contract.ts";
import {
  type Content,
  contentOf,
  element,
  guidance,
  icon,
  made,
  mark,
  type Phrase,
  parts,
  placed,
  sayIt,
  several,
} from "../view.ts";

const CLASSES: Readonly<Record<LayoutName, string>> = {
  acts: "mk-acts",
  areas: "mk-ablocks",
  beside: "mk-frontgrid",
  box: "cs-sheet mk-box",
  cards: "mk-cards",
  card: "mk-card",
  columns: "mk-grid2",
  doors: "mk-doors",
  explain: "mk-explain",
  links: "mk-links",
  note: "mk-note",
  onscreen: "mk-screenonly",
  outside: "mk-outlinks",
  pagebar: "mk-pagebar",
  panel: "mk-signin",
  parts: "mk-parts",
  passage: "mk-passage rec",
  sheet: "cs-sheet",
  small: "mk-small",
  stack: "mk-stack",
  tiles: "mk-tiles",
  top: "mk-top",
  usage: "mk-usage",
  versions: "mk-versions",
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

export const quiet = (...given: readonly ViewPart[]): View =>
  made(element("span", { class: "muted" }, given.flatMap(parts)));

export const strong = (...given: readonly ViewPart[]): View => made(element("b", {}, given.flatMap(parts)));

export const checked = (good: boolean, ...given: readonly ViewPart[]): View =>
  made(
    element("span", { class: "cs-due", "data-due": good ? "met" : "near", role: "status" }, [
      icon(good ? "accepted" : "refused"),
      element("span", {}, given.flatMap(parts)),
    ]),
  );

/** A screen's heading with the line under it, where there is one. */
const headed = (heading: Content, says: ViewPart | undefined, large = false): View => {
  const under = parts(says);
  if (large)
    return made({
      is: "headed",
      heading: element("div", { class: "mk-pubtitle" }, [
        heading,
        ...(under.length === 0 ? [] : [element("p", {}, under)]),
      ]),
    });
  return made({
    is: "headed",
    heading:
      under.length === 0
        ? heading
        : element("div", { class: "mk-h" }, [heading, element("p", { class: "mk-sub" }, under)]),
  });
};
// canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
export const heading = (
  purpose: Phrase,
  named: Phrase | { readonly thing: View; readonly card: readonly ViewPart[] },
  says?: ViewPart,
  options: { readonly as?: "published" } = {},
): View => {
  const large = options.as === "published";
  const attributes = { class: large ? "rec" : "t-title" };
  return headed(
    typeof named === "object" && "thing" in named
      ? element("h1", attributes, parts(named.thing), {
          key: "heading",
          tip: mark(...named.card.flatMap(parts), sayIt(purpose)),
        })
      : element("h1", attributes, [sayIt(named)], { key: "heading", tip: guidance(sayIt(purpose)) }),
    says,
    large,
  );
};

export const article = ({ key, over, finds, body }: ArticleShown): View => {
  const found = parts(finds);
  return made(
    element(
      "article",
      { class: "mk-finding" },
      [
        element("h2", { class: "eyebrow" }, [sayIt(over)]),
        ...(found.length === 0 ? [] : [element("p", { class: "rec mk-fbody" }, found)]),
        ...parts(body),
      ],
      { key: `article-${key}` },
    ),
  );
};

/** The first letters of a name's first and last words. */
const lettersOf = (name: string): string => {
  const words = name.split(/\s+/).filter((word) => /\p{L}|\p{N}/u.test(word));
  return [...new Set([words[0], words.at(-1)])]
    .map((word) => [...(word ?? "")].find((one) => /\p{L}|\p{N}/u.test(one)) ?? "")
    .join("")
    .toUpperCase();
};
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
export const teamHead = (
  purpose: Phrase,
  { name, logo }: { readonly name: string; readonly logo: string | null },
  says?: ViewPart,
): View => {
  const under = parts(says);
  return made(
    element("header", { class: "mk-fronthead" }, [
      element("div", { class: "mk-flogo", "data-logo": logo !== null, "aria-hidden": "true" }, [
        logo === null ? { is: "text", text: lettersOf(name) } : element("img", { src: logo, alt: "" }),
      ]),
      element("div", {}, [
        element("h1", { class: "grp mk-grp" }, [{ is: "text", text: name }], {
          key: "heading",
          tip: guidance(sayIt(purpose)),
        }),
        ...(under.length === 0 ? [] : [element("p", { class: "mk-sub" }, under)]),
      ]),
    ]),
  );
};

export const walked = ({ where, says, ways, ...step }: StepWalked): View =>
  made(
    element("div", { class: "cs-wizard" }, [
      element("span", { class: "step" }, [icon("wizard"), element("span", {}, parts(where))]),
      "words" in step
        ? // Said as it changes, since the member's own press keeps the focus where it was.
          element("h2", { class: "what", "aria-live": "polite" }, parts(step.words))
        : element("h1", { class: "what" }, [sayIt(step.title)], { key: "heading", tip: guidance(sayIt(step.purpose)) }),
      // Before what the step says, so that they stay where they are however long that is.
      element("div", { class: "nav" }, parts(ways)),
      ...parts(says),
    ]),
  );

export const section = (
  title: Phrase | { readonly thing: View },
  body: ViewPart,
  options: { readonly means?: Phrase } = {},
): View =>
  made(
    element("section", { class: "cs-section mk-sec" }, [
      element("h2", {}, typeof title === "object" && "thing" in title ? parts(title.thing) : [sayIt(title)], {
        tip: options.means === undefined ? null : guidance(sayIt(options.means)),
      }),
      ...parts(body),
    ]),
  );

export const subsection = (title: Phrase, ...body: readonly ViewPart[]): View =>
  made(
    element("section", { class: "cs-section" }, [
      element("h3", { class: "mk-h3" }, [sayIt(title)]),
      ...body.flatMap(parts),
    ]),
  );

// canon:q9hq7y — On a desktop or laptop, the work sits in the middle and the dock on the right
export const row = (given: RowParts): View => {
  const marked = parts(given.mark);
  // What is given as several stands each by itself; anything else is one line.
  const beneath = (Array.isArray(given.beneath) ? given.beneath : [given.beneath ?? null])
    .map((one: ViewPart) => parts(one))
    .filter((one) => one.length > 0)
    .map((one) => element("span", {}, one));
  const says = parts(given.says);
  const drawn = element(
    "div",
    { class: "cs-row", "data-lead": marked.length === 0 ? "none" : null },
    [
      ...(marked.length === 0 ? [] : [element("span", {}, marked)]),
      element("span", {}, parts(given.words)),
      ...(beneath.length === 0 ? [] : [element("span", { class: "meta" }, beneath)]),
      ...(says.length === 0 ? [] : [element("span", { class: "mk-small" }, says)]),
      ...(given.end === undefined ? [] : [element("span", { class: "end" }, parts(given.end))]),
    ],
    { key: given.key },
  );
  return made(given.key === undefined ? drawn : placed(given.key, drawn));
};

export const lit = (given: View, options: { readonly brings?: "keyboard" } = {}): View => {
  const brought = options.brings === undefined ? {} : { tabindex: "-1", "data-brings": true };
  const lighten = (one: Content): Content =>
    one.is === "placed"
      ? { ...one, content: lighten(one.content) }
      : one.is === "several"
        ? { ...one, parts: one.parts.map(lighten) }
        : one.is === "element"
          ? { ...one, attributes: { ...one.attributes, "aria-current": "true", ...brought } }
          : one;
  return made(lighten(contentOf(given)));
};

// canon:ex0thw — Long tasks are drawn in numbered parts that open and close
export const part = (
  number: number,
  title: Phrase,
  why: Phrase,
  state: PartState,
  body: ViewPart,
  options: { readonly open?: boolean } = {},
): View => {
  const head = [
    element("span", { class: "n" }, [state === "done" ? icon("accepted") : { is: "figure", value: number }]),
    element("span", { class: "t" }, [sayIt(title)]),
    element("span", { class: "why" }, [sayIt(why)]),
  ];
  if (state === "later")
    return made(
      element("div", { class: "cs-part", "data-state": state }, [element("div", { class: "sum" }, head)], {
        key: `part-${number}`,
      }),
    );
  return made(
    element(
      "details",
      { class: "cs-part", "data-state": state, "data-opens": options.open === true },
      [
        element("summary", {}, [
          ...head,
          element("span", { class: "cs-due", "data-due": state === "done" ? "met" : null }, [sayIt(PART_WORDS[state])]),
          element("span", { class: "chev", "aria-hidden": "true" }),
        ]),
        element("div", { class: "body" }, parts(body)),
      ],
      { key: `part-${number}` },
    ),
  );
};

const PART_WORDS: Readonly<Record<Exclude<PartState, "later">, Phrase>> = {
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
      {
        class: options.firstVisit === true ? "mk-more" : "mk-details",
        "data-opens": false,
        "data-first-visit": options.firstVisit === true ? name : null,
      },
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
  options: { readonly as?: "button" | "primary" | "door" } = {},
): View =>
  made(
    element(
      "a",
      {
        href: address,
        class: options.as === undefined ? null : options.as === "door" ? "mk-door" : "cs-btn",
        "data-tone": options.as === "primary" ? "primary" : null,
      },
      parts(words),
    ),
  );

export const door = ({ name, says, open, does }: DoorShown): View =>
  made(
    element(
      "button",
      { type: "button", class: "mk-door", "aria-expanded": open ? "true" : "false" },
      [element("b", {}, [sayIt(name)]), element("span", {}, [sayIt(says)])],
      // Several may stand side by side that differ only in what is filled into their name.
      { key: `door-${typeof name === "string" ? name : JSON.stringify(name)}`, on: { click: does } },
    ),
  );

export const linkBeside = (address: string, words: ViewPart, options: { readonly as?: "button" } = {}): View =>
  made(
    element(
      "a",
      {
        href: address,
        target: "_blank",
        rel: "noopener noreferrer",
        class: options.as === undefined ? null : "cs-btn",
      },
      parts(words),
    ),
  );

export const withIcon = (name: IconName, ...given: readonly ViewPart[]): View =>
  made(element("span", { class: given.length === 0 ? null : "mk-iconed" }, [icon(name), ...given.flatMap(parts)]));

export const picture = (address: string, says: Phrase, options: { readonly small?: true } = {}): View =>
  made(
    element("img", {
      class: options.small === true ? "mk-thumb" : "mk-image",
      src: address,
      alt: { words: [sayIt(says)] },
      loading: "lazy",
    }),
  );

export const sealedPage = (address: string, says: Phrase): View =>
  made(element("iframe", { class: "mk-sealed", sandbox: "", src: address, title: { words: [sayIt(says)] } }));

// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
export const docked = (given: {
  readonly beside?: ViewPart;
  readonly body: ViewPart;
  readonly foot?: ViewPart;
}): View => {
  const foot = parts(given.foot);
  return made({
    is: "docked",
    beside: several(...parts(given.beside)),
    body: several(...parts(given.body)),
    foot: foot.length === 0 ? null : several(...foot),
  });
};
