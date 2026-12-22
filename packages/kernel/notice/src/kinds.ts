// Declaring a kind of item.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { describeOp, type OpDescription } from "@civicsmith/kernel-ops";
import type {
  AnyOp,
  GeneralResolve,
  ItemClass,
  ItemKind,
  ItemKindDescription,
  ItemKindId,
  ItemKindIdMalformed,
  ItemKindMalformed,
  ItemKindName,
  ItemKindSpec,
  ResolvingActClosed,
  ResolvingActMissing,
  SaidCodesMalformed,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { isWords } from "./text.ts";

export const ITEM_CLASSES: readonly ItemClass[] = Object.freeze(["noticed", "to_do", "status"] as const);

const CATALOG_ID = /^[a-z]+(?:-[a-z]+)*-[1-9][0-9]*$/;

/** A kind of item at run time. */
export class DeclaredKind {
  readonly description: ItemKindDescription;

  constructor(description: ItemKindDescription) {
    this.description = description;
    Object.freeze(this);
  }

  /** Returns the value as a kind, or throws: one not made by `declareItemKind` is a defect. */
  static of(value: unknown): DeclaredKind {
    if (value instanceof DeclaredKind) return value;
    throw new TypeError("notice: a kind of item is made only by declareItemKind");
  }
}

/** Whether an op is an act for a member alone to author: one that also admits a machine's class would let it resolve. */
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const memberAloneAuthors = (op: OpDescription): boolean =>
  op.nature === "authored" && op.classes.every((each) => each === "interface");

export function declareItemKind<C extends string>(
  spec: ItemKindSpec<C>,
): Outcome<
  ItemKind<C>,
  ItemKindMalformed | ItemKindIdMalformed | SaidCodesMalformed | ResolvingActMissing | ResolvingActClosed
> {
  if (!ITEM_CLASSES.includes(spec.class)) throw new TypeError("notice: a kind is of one of the three classes");
  if (typeof spec.aboutBody !== "boolean" || typeof spec.machineWork !== "boolean")
    throw new TypeError("notice: a kind states whether it is about a public body, and whether it is machine work");
  if (spec.class === "noticed" && typeof spec.setAside !== "boolean")
    throw new TypeError("notice: a Noticed kind states whether its items may be set aside");
  if (!isWords(spec.name)) return refuse("item_kind_malformed");
  if (typeof spec.id !== "string" || !CATALOG_ID.test(spec.id)) return refuse("item_kind_id_malformed");
  if (spec.says.length === 0 || !spec.says.every(isWords) || new Set(spec.says).size !== spec.says.length)
    return refuse("said_codes_malformed");
  let resolves: readonly OpDescription[] | GeneralResolve | null = null;
  if (spec.class === "to_do") {
    const acts: readonly AnyOp[] | GeneralResolve = spec.resolves;
    if (acts === "general_resolve") resolves = acts;
    else {
      if (acts.length === 0) return refuse("resolving_act_missing");
      resolves = Object.freeze(acts.map((op) => describeOp(op)));
      if (!resolves.every(memberAloneAuthors)) return refuse("resolving_act_closed");
    }
  }
  const description: ItemKindDescription = Object.freeze({
    owner: spec.owner,
    name: spec.name as ItemKindName,
    id: spec.id as ItemKindId,
    class: spec.class,
    setAside: spec.class === "noticed" && spec.setAside,
    resolves,
    aboutBody: spec.aboutBody,
    machineWork: spec.machineWork,
    says: Object.freeze([...spec.says]),
  });
  return accept(new DeclaredKind(description) as unknown as ItemKind<C>);
}
