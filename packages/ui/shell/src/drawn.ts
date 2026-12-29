// From a view to what the page is to hold: every word said in the member's language, every act, field, table and name
// drawn for this member and this width, and each explanation on one element.

import { addressOf } from "@civicsmith/ui-assets";
import {
  type Attribute,
  type Content,
  type Element,
  type Listener,
  type Phrase,
  type Sizes,
  several,
  type Tip,
} from "./view.ts";

/** An element as the page is to hold it. */
export type Drawn = {
  readonly tag: string;
  readonly key: string | undefined;
  readonly attributes: Readonly<Record<string, string | true>>;
  readonly on: Readonly<Record<string, Listener>>;
  readonly children: readonly (Drawn | string)[];
  readonly tip: { readonly lines: readonly (readonly (Drawn | string)[])[]; readonly level: Tip["level"] } | null;
};

/** What drawing turns on. */
export type Drawing = {
  readonly phone: boolean;
  readonly say: (said: Phrase) => string;
  readonly figure: (value: number) => string;
  readonly day: (value: string) => string;
  readonly moment: (at: string) => string;
  readonly hour: (at: string) => string;
  readonly age: (at: string) => string;
  /** The place this stands in, from the outermost: what tells its acts and folds from those of another. */
  readonly place: string;
  readonly kept: Sizes["kept"];
  /** What an act, a field, a table or a name is drawn as, as things stand. */
  readonly made: (
    content: Extract<
      Content,
      { readonly is: "act" | "field" | "table" | "rows" | "press" | "thing" | "keep" | "headed" | "assistant" }
    >,
    place: string,
  ) => Content;
  /** A part or a fold, open or closed as the member left it. */
  readonly folded: (element: Element, place: string) => Element;
};

type Lines = (readonly (Drawn | string)[])[];
/** The explanation being gathered: inside an element that explains itself, what it holds says its own after it. */
type Within = { readonly lines: Lines } | null;

/** The elements the keyboard reaches by themselves. */
const REACHED = new Set(["a", "button", "input", "select", "textarea", "summary"]);

function drawEach(contents: readonly Content[], drawing: Drawing, within: Within): readonly (Drawn | string)[] {
  return contents.flatMap((one) => drawOne(one, drawing, within));
}

export function textOf(contents: readonly (Drawn | string)[]): string {
  return contents.map((one) => (typeof one === "string" ? one : textOf(one.children))).join("");
}

/** A letter that is as wide as it is tall, about two of the others; and one of the Latin letters, or a figure, a mark or a
 *  space. Those of other scripts are a little wider. */
const [SQUARE, LATIN] = [
  /[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Hangul}\p{Emoji_Presentation}\uff01-\uff60]/u,
  /[\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u,
];
const lettersOf = (words: string): number =>
  [...words].reduce((sum, one) => sum + (SQUARE.test(one) ? 2 : LATIN.test(one) ? 1 : 1.25), 0);

function attributeOf(value: Attribute, drawing: Drawing): string | true | null {
  if (value === null || value === false) return null;
  if (value === true) return true;
  return typeof value === "object" ? textOf(drawEach(value.words, drawing, null)) : String(value);
}

function drawOne(given: Content, drawing: Drawing, within: Within): readonly (Drawn | string)[] {
  const content = given.is === "element" && given.tag === "details" ? drawing.folded(given, drawing.place) : given;
  switch (content.is) {
    case "said":
      return [drawing.say(content.said)];
    case "text":
      return [content.text];
    case "figure":
      return [drawing.figure(content.value)];
    case "day":
      return [drawing.day(content.day)];
    case "moment":
      return [drawing.moment(content.at)];
    case "hour":
      return [drawing.hour(content.at)];
    case "age":
      return [drawing.age(content.at)];
    case "drawn":
      return content.drawn;
    case "several":
      return drawEach(content.parts, drawing, within);
    case "placed":
      return drawOne(content.content, { ...drawing, place: `${drawing.place}/${content.place}` }, within);
    case "narrow":
      return drawOne(drawing.phone ? content.phone : content.wide, drawing, within);
    case "docked":
      return drawEach([content.beside, content.body, content.foot ?? several()], drawing, within);
    case "letters": {
      const letters = [...textOf(drawOne(content.of, drawing, { lines: [] }))];
      return [letters.length > content.most ? `${letters.slice(0, content.most - 1).join("")}…` : letters.join("")];
    }
    case "sized": {
      const letters = (of: Content): number => lettersOf(textOf(drawOne(of, drawing, { lines: [] })));
      return drawOne(content.draw({ letters, kept: drawing.kept }), drawing, within);
    }
    case "act":
    case "field":
    case "table":
    case "rows":
    case "press":
    case "headed":
    case "thing":
    case "keep":
    case "assistant":
      return drawOne(drawing.made(content, drawing.place), drawing, within);
    case "element":
      break;
  }
  const attributes: Record<string, string | true> = {};
  for (const [name, value] of Object.entries(content.attributes)) {
    const drawn = attributeOf(value, drawing);
    if (drawn !== null) attributes[name] = drawn;
  }
  const icon = attributes["data-icon"];
  if (typeof icon === "string") {
    const { "data-icon": _, ...rest } = attributes;
    const use = { href: `${addressOf("icons.svg")}#i-${icon}` };
    // The mark's symbol is cut off unless the picture that uses it takes its proportions.
    const sized = icon === "mark" ? { ...rest, viewBox: "0 0 60 90" } : rest;
    return [plain("svg", sized, [plain("use", use, [])])];
  }

  // canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
  const lines = content.tip === null ? [] : content.tip.lines.map((line) => drawOne(line, drawing, { lines: [] }));
  const spoken = lines.filter((line) => textOf(line).trim() !== "");
  if (within !== null) {
    within.lines.push(...spoken);
    const children = drawEach(content.children, drawing, within);
    return [{ ...plain(content.tag, attributes, children), key: content.key, on: content.on }];
  }
  if (spoken.length === 0 || content.tip === null) {
    const children = drawEach(content.children, drawing, null);
    return [{ ...plain(content.tag, attributes, children), key: content.key, on: content.on }];
  }
  const own: Lines = [...spoken];
  const children = drawEach(content.children, drawing, { lines: own });
  // canon:zngj89 — Anything explained on hover is also reachable by keyboard and by touch
  if (!REACHED.has(content.tag)) attributes.tabindex ??= "0";
  return [
    {
      tag: content.tag,
      key: content.key,
      attributes,
      on: content.on,
      children,
      tip: { lines: own, level: content.tip.level },
    },
  ];
}

export const plain = (
  tag: string,
  attributes: Readonly<Record<string, string | true>>,
  children: readonly (Drawn | string)[],
): Drawn => ({ tag, key: undefined, attributes, on: {}, children, tip: null });

/** Drawing for what holds words alone, such as the frame around a screen. */
export const wordsAlone = (say: Drawing["say"], figure: Drawing["figure"] = String): Drawing => ({
  phone: false,
  say,
  figure,
  day: (value) => value,
  moment: (at) => at,
  hour: (at) => at,
  age: (at) => at,
  place: "",
  kept: (_, work) => work(),
  folded: (element) => element,
  made: ({ is }) => {
    throw new Error(`a frame holds no ${is}`);
  },
});

export const draw = (content: Content, drawing: Drawing): readonly (Drawn | string)[] =>
  drawOne(content, drawing, null);
