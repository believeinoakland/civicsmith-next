// The facts a case states, as a reader may see them: any of them may stand withheld by a court order, and what is
// withheld is said where it would have stood.

import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { OrderRef, Withholding } from "@civicsmith/slice-public-docket";
import type { CasePage } from "@civicsmith/slice-public-read";
import { called, gap, link, said, together, type View, type ViewPart } from "@civicsmith/ui-shell";
import { entryAddress } from "./addresses.ts";

/** The fields that say which of several forms a fact has. A fact whose form is withheld is withheld whole, since
 *  nothing can be said of the rest of it without that. */
const FORMS = ["is", "as", "to", "by", "kind", "level", "from", "standing", "state"] as const;
type Form = (typeof FORMS)[number];

/** A fact any part of which may be withheld. */
export type Partly<T> = T extends Withholding
  ? T
  : T extends string | number | boolean | null | undefined
    ? T | Withholding
    : T extends readonly (infer One)[]
      ? readonly Partly<One>[] | Withholding
      :
          | { readonly [K in keyof T]: K extends Form ? (T[K] extends string ? T[K] : Partly<T[K]>) : Partly<T[K]> }
          | Withholding;

/** A case's facts, none withheld as a whole. */
export type Facts = Exclude<Partly<CaseDocument>, Withholding>;

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export const isWithheld = (value: unknown): value is Withholding =>
  isObject(value) && "effect" in value && "part" in value && "by" in value;

function formed(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(formed);
  if (!isObject(value) || isWithheld(value)) return value;
  const held = FORMS.map((form) => value[form]).find(isWithheld);
  return held ?? Object.fromEntries(Object.entries(value).map(([name, one]) => [name, formed(one)]));
}

/** Takes an edition's text as a page gives it, and returns the facts it states, or `null` where none may be shown. */
// The last line of a signed text holds its facts alone (`writeCaseDocument` of `slice/case-document`). The package that
// reads a text and judges it is not brought here: the team's own program judged this one before it was published.
export function factsOf({ document }: CasePage["edition"]): Facts | null {
  if (document.shown === "whole") {
    const text = document.text.trimEnd();
    return JSON.parse(text.slice(text.lastIndexOf("\n") + 1)) as Facts;
  }
  return document.shown === "in_part" ? (formed(document.facts) as Facts) : null;
}

/** That a court order withholds something, and the entry that names the order. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const withheldBy = (order: OrderRef): View =>
  together(gap("withheld"), called(" "), link(entryAddress(order), said("screen.published.by-order")));

/** Draws a fact, or says that it is withheld. */
export const seen = <T>(given: T | Withholding, draw: (value: T) => ViewPart): ViewPart =>
  isWithheld(given) ? withheldBy(given.by) : draw(given as T);
/** Draws each of several, or says that all of them are withheld, or that one is. */
export const each = <T>(
  given: readonly (T | Withholding)[] | Withholding,
  draw: (value: T, at: number) => View,
): View[] =>
  isWithheld(given)
    ? [withheldBy(given.by)]
    : given.map((one, at) => (isWithheld(one) ? withheldBy(one.by) : draw(one as T, at)));
/** What may be told of a fact, for what turns on it: `null` where it is withheld. */
export const told = <T>(given: T | Withholding): T | null => (isWithheld(given) ? null : (given as T));
/** The words of a fact, or that they are withheld. */
export const words = (given: string | Withholding, draw: (text: string) => View): ViewPart => seen(given, draw);
/** Whether there is anything to draw: something withheld is. */
export const any = (given: readonly unknown[] | Withholding): boolean => isWithheld(given) || given.length > 0;
