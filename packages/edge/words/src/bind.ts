// How words are bound to other packages' codes: the types by which a code with no words, or words for a code no
// package has, fail to compile.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ItemKind } from "@civicsmith/kernel-notice";
import type { Nature, Op } from "@civicsmith/kernel-ops";

/** Why nobody meets a code. `shape`: it says which of several forms an answer has, and a screen lays the answer out by
 *  it. `format`: the name of a format or a method and its version, read by programs. `between_programs`: one part of
 *  Civicsmith tells it to another, which says to a person what follows from it. */
export type UnmetWhy = "shape" | "format" | "between_programs";

/** The codes of a type, or of the items of a list, one by one: text the type lists. Text it does not list (any string, or
 *  a branded one, such as an id) is none. */
export type Codes<T> = T extends readonly (infer One)[] ? Listed<One> : Listed<T>;

type Listed<T> = T extends string ? (Record<never, never> extends Record<T, 1> ? never : T) : never;

type Step<T, K extends string> = T extends readonly (infer One)[]
  ? Step<One, K>
  : T extends unknown
    ? K extends keyof T
      ? T[K]
      : never
    : never;

/** What stands at a path of a type, `a.b`, in whichever of its forms has it, and in the items of any list met. */
export type At<T, P extends string> = P extends `${infer Head}.${infer Rest}` ? At<Step<T, Head>, Rest> : Step<T, P>;

/** The codes an answer given item by item refuses its items with. */
type ItemsRefused<Answer> = Answer extends readonly (infer One)[]
  ? One extends { readonly outcome: infer Came }
    ? Came extends { readonly ok: false; readonly code: infer C }
      ? Codes<C>
      : never
    : never
  : never;

/** Every code any of a contract's ops may refuse with, or refuse an item of a set with. */
export type RefusedBy<Contract> = {
  [Name in keyof Contract]: Contract[Name] extends Op<
    infer _Args,
    infer Answer extends JsonValue,
    infer C extends string,
    infer _Nature extends Nature
  >
    ? Codes<C> | ItemsRefused<Answer>
    : never;
}[keyof Contract];

/** What an op answers, for the codes its contract writes in the answer itself. */
export type AnswerOf<O> =
  O extends Op<infer _Args, infer Answer extends JsonValue, infer _Codes extends string, infer _Nature extends Nature>
    ? Answer
    : never;

/** The codes a kind of item says. */
export type SaidBy<Kind> = Kind extends ItemKind<infer C extends string> ? Codes<C> : never;

/** Codes of other packages that stand among a package's own, by the vocabulary that has their words, or `refusal` for
 *  those that are read as the refusal so called. */
export type Elsewhere<C extends string> = Readonly<Record<string, readonly C[]>>;

/** One package's words, or those of one of its types: a word for each code of its own, and where the others' are. */
export type Vocabulary<Own extends string, There extends Elsewhere<string>> = {
  readonly words: Readonly<Record<Own, string>>;
  readonly elsewhere: There;
};

/** Makes a vocabulary of the codes `C`: every one but those nobody meets (`Unmet`) has a word here or is named among
 *  those whose words stand elsewhere (`There`), and no other code has one. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const vocabulary =
  <
    C extends string,
    Unmet extends object = Record<never, never>,
    There extends Elsewhere<string> = Record<never, never>,
  >() =>
  (
    words: Readonly<Record<Exclude<C, keyof Unmet | There[keyof There][number]>, string>>,
    ...elsewhere: [keyof There] extends [never] ? [] : [There]
  ): Vocabulary<Exclude<C, keyof Unmet | There[keyof There][number]>, There> => ({
    words,
    elsewhere: (elsewhere[0] ?? {}) as There,
  });

/** What nobody meets of `C`, each with why. */
export type Unworded<C extends string> = Readonly<Partial<Record<C, UnmetWhy>>>;

/** A package's own words for refusals whose code means something else there than elsewhere: only for codes its ops may
 *  refuse with. */
export type OwnRefusals<Contract> = Readonly<Partial<Record<RefusedBy<Contract>, RefusalPair>>>;

/** A refusal's words: the standard sentence for its condition, and what to do next or instead. */
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export type RefusalPair = readonly [says: string, next: string];

/** An act's words: its name, and what it does. */
export type ActPair = readonly [label: string, does: string];

/** A kind of item's words: what the kind is called, and a sentence for each code its items say. */
export type ItemKindWords = { readonly name: string; readonly says: Readonly<Record<string, string>> };
