// How an op of the package is declared, and how a section provides the work of its own.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AnswerFor,
  type ArgumentShape,
  type AuthoredNature,
  type CallContext,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Nature,
  type OffendingItems,
  type Op,
  type ProposeNature,
  type RecordShape,
  shapes,
  type Weight,
} from "@civicsmith/kernel-ops";
import { PACKAGE_NAME } from "./package.ts";
import type { State } from "./state.ts";
import { must, type Parser } from "./values.ts";

const base = { owner: PACKAGE_NAME, target: null, dryRun: false } as const;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
  others: readonly CallerClass[] = [],
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = ["interface", ...(model === null ? [] : ["assistant" as const]), ...others];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const spec = { ...base, applies: "one", name, classes, nature: "look", parse: parses, model: model ?? undefined };
  return must(declareOp<A, "one", T, K, LookNature>(spec as never), `the op ${name}`);
};

/** An op that receives a proposal, from a member or the assistant. */
export const propose = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, ProposeNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const classes: readonly CallerClass[] = ["interface", "assistant"];
  const spec = { ...base, applies: "one", name, classes, nature: "propose", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, ProposeNature>(spec), `the op ${name}`);
};

/** An act of a member's own session. None here can never be undone: what leaves the team, or is set aside for good,
 *  destroys nothing. */
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: Partial<Pick<Weight, "effectOutside">> &
    (
      | { readonly rung: "reversible" | "reasoned" }
      | { readonly rung: null; readonly ground: "machinery" | "observation" }
    ),
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      applies: "one",
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { neverUndone: false, effectOutside: false, ...weight },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** An act on a set, which answers for each item. */
export const actOnEach = <A, T extends AnswerFor<"item_by_item">, K extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "item_by_item", T, K, AuthoredNature>({
      ...base,
      applies: "item_by_item",
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

// ---- a section's ops, and their work ----

/** An op with the parser it was declared with, which is asked again of a call by another package. */
export type Declared<O> = { readonly op: O; readonly parse: Parser<ArgsOf<O>> };
export const declared = <A, T extends JsonValue, K extends string, N extends Nature>(
  op: Op<A, T, K, N>,
  parse: Parser<A>,
): { readonly op: Op<A, T, K, N>; readonly parse: Parser<A> } => ({ op, parse });
/** The work of one op, its arguments read already. A detail beyond `OffendingItems` reaches nobody through an op. */
export type Handler<O> =
  O extends Op<infer A, infer T, infer K, infer _N>
    ? (state: State, ctx: CallContext, args: A) => Promise<Outcome<T, K, OffendingItems>>
    : never;
/** What a section provides: the work of each op its `ops-<section>.ts` declares, by the op's name in the contract. */
export type Handlers<Ops> = {
  readonly [Name in keyof Ops]: Ops[Name] extends { readonly op: infer O } ? Handler<O> : never;
};

// ---- shapes that many ops tell a model of ----

const said = shapes.text;
export const ofDocument = said("The document's id.");
export const aPlace = (which: string): ArgumentShape =>
  shapes.json(
    `${which}, given as an earlier read answered it: an object that names a page, a paragraph, a sheet's range, a slide or another part of the document.`,
  );
/** The fields of a page asked for. */
export const paged = (most: number) =>
  ({
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most }),
  }) as const;
/** The arguments of a paged read of one document. */
export const pagedOfDocument = (which: string, most: number): RecordShape =>
  shapes.record(which, { document: ofDocument, ...paged(most) });
