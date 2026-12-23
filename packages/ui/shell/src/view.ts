// What a view is made of, before it is drawn: words by their keys, what people wrote, and the elements around them. The
// kit makes these and `resolve.ts` turns them into what the page holds. A screen only ever holds them opaquely.

import type { Said, WordKey } from "@civicsmith/edge-words";
import type { OpDescription, WouldRefuse } from "@civicsmith/kernel-ops";
import type { IconName } from "@civicsmith/ui-assets";
import type { ActOptions, FieldOptions, TableOptions, View, ViewPart } from "../contract.ts";
import type { Drawn } from "./drawn.ts";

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

/** An act as a screen asked for it, whatever its op. */
export type AnyActOptions = ActOptions<never, never, never, never>;

export type Content =
  | { readonly is: "said"; readonly said: Phrase }
  | { readonly is: "text"; readonly text: string }
  | { readonly is: "figure"; readonly value: number }
  | { readonly is: "day"; readonly day: string }
  | { readonly is: "moment"; readonly at: string }
  | { readonly is: "act"; readonly op: string; readonly options: AnyActOptions }
  | { readonly is: "field"; readonly options: FieldOptions }
  | { readonly is: "table"; readonly options: TableOptions<unknown> }
  | { readonly is: "thing"; readonly kind: string; readonly id: string; readonly name: Content; readonly card: Tip }
  | { readonly is: "narrow"; readonly wide: Content; readonly phone: Content }
  | { readonly is: "several"; readonly parts: readonly Content[] }
  | { readonly is: "drawn"; readonly drawn: readonly (Drawn | string)[] }
  | Element;

/** The acts the program offers the caller, by op name; what the acts on an object need, or `null` while it is not known. */
export type Offers = ReadonlyMap<string, OpDescription>;
export type Needs = ReadonlyMap<string, readonly WouldRefuse<string>[]>;

export const several = (...parts: readonly Content[]): Content => ({ is: "several", parts });
export const nothing: Content = several();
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
