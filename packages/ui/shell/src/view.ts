// What a view is made of, before it is drawn: words by their keys, what people wrote, and the elements around them. The
// kit makes these and `drawn.ts` turns them into what the page holds. A screen only ever holds them opaquely.

import type { Said, WordKey } from "@civicsmith/edge-words";
import type { OpDescription } from "@civicsmith/kernel-ops";
import type { IconName } from "@civicsmith/ui-assets";
import type {
  ActOptions,
  FieldOptions,
  PressOptions,
  RowsOptions,
  TableOptions,
  ToKeep,
  View,
  ViewPart,
} from "../contract.ts";
import type { Drawn } from "./drawn.ts";
import type { Picture } from "./kit/lines.ts";

/** A word of Civicsmith's, or one with its values. */
export type Phrase = WordKey | Said;

/** An explanation: what it says, one part to a line, and whether it is a mark's or a name's (`mark`), which opens as soon
 *  as any, or guidance, which waits longer where the member chose so. */
export type Tip = { readonly lines: readonly Content[]; readonly level: "mark" | "guidance" };

/** The value of an attribute: text a machine reads, whether it stands at all, or words a person is told. */
export type Attribute = string | number | boolean | null | { readonly words: readonly Content[] };

export type Listener = (event: Event, element: HTMLElement) => void;

/** An element of the page. `key` tells it from its neighbors across redraws. */
export type Element = {
  readonly is: "element";
  readonly tag: string;
  readonly key?: string | undefined;
  readonly attributes: Readonly<Record<string, Attribute>>;
  readonly on: Readonly<Record<string, Listener>>;
  readonly children: readonly Content[];
  readonly tip: Tip | null;
};

/** What a drawing whose places turn on its words is made by: about how many letters wide something's words are as the
 *  member reads them; and where everything stands, worked out only where it isn't kept under those words already. */
export type Sizes = {
  readonly letters: (of: Content) => number;
  readonly kept: (by: string, work: () => Picture) => Picture;
};

/** An act as a screen asked for it, whatever its op. */
export type AnyActOptions = ActOptions<never, never, never, never>;

export type Content =
  | { readonly is: "said"; readonly said: Phrase }
  | { readonly is: "text"; readonly text: string }
  | { readonly is: "figure"; readonly value: number }
  | { readonly is: "day"; readonly day: string }
  | { readonly is: "moment"; readonly at: string }
  /** The hour an instant is in, over a column that stands for it. */
  | { readonly is: "hour"; readonly at: string }
  | { readonly is: "age"; readonly at: string }
  | { readonly is: "act"; readonly op: string; readonly options: AnyActOptions }
  | { readonly is: "field"; readonly options: FieldOptions }
  | { readonly is: "table"; readonly options: TableOptions<unknown> }
  | { readonly is: "rows"; readonly options: RowsOptions }
  | { readonly is: "press"; readonly options: PressOptions }
  | { readonly is: "keep"; readonly given: ToKeep }
  /** What opens the assistant's panel, on the page of a thing or on this one. */
  | { readonly is: "assistant"; readonly beside: { readonly kind: string; readonly id: string } | null }
  /** A screen's heading, beside which stands the wizard's mark where a wizard walks through the screen. */
  | { readonly is: "headed"; readonly heading: Content }
  /** A panel of the dock: what stands beside its name, what it holds, and what stays at its foot. */
  | { readonly is: "docked"; readonly beside: Content; readonly body: Content; readonly foot: Content | null }
  /** The words of something alone, for a drawing's lines of text, which hold nothing else: at most that many letters. */
  | { readonly is: "letters"; readonly of: Content; readonly most: number }
  | { readonly is: "sized"; readonly draw: (sizes: Sizes) => Content }
  | { readonly is: "thing"; readonly kind: string; readonly id: string; readonly name: Content; readonly card: Tip }
  | { readonly is: "narrow"; readonly wide: Content; readonly phone: Content }
  | { readonly is: "several"; readonly parts: readonly Content[] }
  /** What stands in a place that has a name, such as a row, by which its acts are told from those of the next. */
  | { readonly is: "placed"; readonly place: string; readonly content: Content }
  | { readonly is: "drawn"; readonly drawn: readonly (Drawn | string)[] }
  | Element;

/** The acts the program offers the caller, by op name. */
export type Offers = ReadonlyMap<string, OpDescription>;

export const several = (...parts: readonly Content[]): Content => ({ is: "several", parts });
export const nothing: Content = several();
export const placed = (place: string, ...given: readonly Content[]): Content => ({
  is: "placed",
  place,
  content: several(...given),
});
export const sayIt = (said: Phrase): Content => ({ is: "said", said });

export const element = (
  tag: string,
  attributes: Readonly<Record<string, Attribute>>,
  children: readonly Content[] = [],
  more: {
    readonly key?: string | undefined;
    readonly tip?: Tip | null;
    readonly on?: Readonly<Record<string, Listener>>;
  } = {},
): Element => ({
  is: "element",
  tag,
  key: more.key,
  attributes,
  on: more.on ?? {},
  children,
  tip: more.tip ?? null,
});

// canon:p3tjv1 — One icon set, drawn for Civicsmith, each icon with one meaning and always beside its word
export const icon = (name: IconName): Content =>
  element("svg", { class: "i", "aria-hidden": "true", "data-icon": name });

export const mark = (...lines: readonly Content[]): Tip => ({ lines, level: "mark" });
export const guidance = (...lines: readonly Content[]): Tip => ({ lines, level: "guidance" });

/** The one place where what is inside a view is got at, and where a view is made of it. */
export const contentOf = (view: View): Content => view as unknown as Content;
export const made = (content: Content): View => content as unknown as View;
/** What stands in a part of a view, in order. */
export const parts = (given: ViewPart | undefined): readonly Content[] =>
  given === undefined || given === null
    ? []
    : Array.isArray(given)
      ? (given as readonly ViewPart[]).flatMap(parts)
      : [contentOf(given as View)];

/** The sentences of a field's help. */
export const helpOf = (help: FieldOptions["help"]): readonly Phrase[] =>
  help === undefined ? [] : Array.isArray(help) ? (help as readonly Phrase[]) : [help as Phrase];

/** Whether a part of a view, though it is there, says nothing to a person. */
export function saysNothing(content: Content): boolean {
  switch (content.is) {
    case "text":
      return content.text.trim() === "";
    case "several":
      return content.parts.every(saysNothing);
    case "placed":
      return saysNothing(content.content);
    case "narrow":
      return saysNothing(content.wide) || saysNothing(content.phone);
    case "letters":
      return saysNothing(content.of);
    case "element":
      return content.children.every(saysNothing);
    default:
      return false;
  }
}

type NamedThing = Extract<Content, { readonly is: "thing" }>;
/** Takes what is to stand inside a button, and returns it with each name in it as words alone, since a link can't stand
 *  there; and the names themselves, to be put where they can lead. */
// canon:7nyfjr — A heading that names a thing explains that thing first; one element carries one explanation
export function unlinked(content: Content): { readonly words: Content; readonly things: readonly NamedThing[] } {
  const things: NamedThing[] = [];
  const words = (one: Content): Content => {
    switch (one.is) {
      case "thing":
        things.push(one);
        return one.name;
      case "several":
        return { ...one, parts: one.parts.map(words) };
      case "placed":
        return { ...one, content: words(one.content) };
      case "narrow":
        return { ...one, wide: words(one.wide), phone: words(one.phone) };
      case "element":
        return { ...one, children: one.children.map(words) };
      default:
        return one;
    }
  };
  return { words: words(content), things };
}
