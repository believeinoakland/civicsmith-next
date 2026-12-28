// What is stated of an action and of an entry, as it is kept: the contract's shapes with no word in them. Each text is a
// slot of the act that wrote it, whose words stand in `words` alone, so that what is expunged there is gone from every
// version, page and history that names the slot.
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { isObject } from "./values.ts";

/** Words a member wrote: the act, its slot, and the draft they began as. Shown as `Written`. */
export type Slot = { readonly slot: string; readonly act: C.ActionActId; readonly drafted: DraftMark | null };
/** Words shown as they are, with no act beside them: an office's own, a means, or the id of whoever else a reply is by. */
export type Quoted = { readonly quoted: string; readonly act: C.ActionActId };
export const isSlot = (value: unknown): value is Slot => isObject(value) && typeof value.slot === "string";
export const isQuoted = (value: unknown): value is Quoted => isObject(value) && typeof value.quoted === "string";
const isWording = (value: unknown): value is C.Wording =>
  isObject(value) && Object.keys(value).length === 2 && typeof value.words === "string" && "drafted" in value;

/** A shape of the contract as it is kept. */
export type Kept<T> = T extends C.Written
  ? Slot
  : T extends string | number | boolean | null
    ? T
    : T extends readonly (infer Each)[]
      ? readonly Kept<Each>[]
      : { readonly [Part in keyof T]: Kept<T[Part]> };
type Quoting<T, Words extends keyof T> = Kept<Omit<T, Words>> & { readonly [Each in Words]: Quoted | null };

/** An entry as it was recorded. */
export type EntrySays = Kept<
  Pick<C.EntryShown, "is" | "at" | "held" | "note" | "stage" | "answers" | "spokenBy" | "came">
> & {
  readonly by: Quoted | null;
  readonly receipt: ReceiptSays | null;
  readonly saidBy: "addressee" | { readonly other: Quoted | null } | { readonly undetermined: Slot } | null;
  readonly decided: Quoting<C.DecidedAsked, "officeSays" | "exemptions"> | null;
  readonly fee: Quoting<C.FeeQuote, "basis"> | null;
  readonly pressure: PressureSays | null;
};
export type ReceiptSays = Quoting<Exclude<C.EntryShown["receipt"], null>, "means" | "on">;
export type PressureSays = Kept<Pick<C.PressureShown, "kind" | "note">>;
export type Arisen = C.EntryShown["arisen"][number];

/** The parts of an entry stated since it was recorded, each as `said` keeps it. */
export type EntryParts = {
  readonly receipt: ReceiptSays;
  readonly layout: Kept<Exclude<C.EntryShown["claims"], null>>;
  readonly not_quotable: Quoted | null;
  /** `null` where it was said to be none. */
  readonly pressure: PressureSays | null;
  readonly arisen: Arisen;
  readonly taken_back: { readonly why: Slot };
};
/** The parts of an action, each as `said` keeps it. An override stands with the claim it carries, `asks` is `null` where
 *  nothing is asked, and `outcome` is an end's, which counts while the action stands ended by that move. */
export type ActionParts = {
  readonly [Part in Exclude<C.ActionField, "to" | "claims_breach" | "reply_owed" | "rests" | "states" | "tier">]: Kept<
    C.ActionHeld[Part]
  >;
} & {
  readonly to:
    | Kept<Exclude<C.Addressee, { readonly is: "office" }>>
    | Omit<Extract<C.Addressee, { readonly is: "office" }>, "heldBy" | "holderRemoved">;
  readonly rests: readonly C.BasisKept[];
  /** No words: those of a statement stand in the text that places it. */
  readonly states: readonly C.StatementKept[];
  readonly tier: C.ActionSays["tier"];
  readonly claims_breach: {
    readonly claims: boolean;
    readonly override: Kept<Pick<C.OverrideShown, "ground" | "reason">> | null;
  };
  readonly reply_owed: boolean | null;
  readonly outcome: Slot;
  readonly promise: { readonly kind: C.PromiseKind; readonly says: Slot };
  readonly promise_ended: { readonly promise: C.ActionActId; readonly why: Slot };
};

/** Every slot and quotation in something kept. */
export function wordsIn(value: unknown): readonly (Slot | Quoted)[] {
  if (isSlot(value) || isQuoted(value)) return [value];
  if (Array.isArray(value)) return value.flatMap(wordsIn);
  return isObject(value) ? Object.values(value).flatMap(wordsIn) : [];
}

/** Puts an act's words away as it states something, and gives what is kept in their place. `standing` finds the same
 *  words as they stand already in what the act replaces: they stay that act's, so that what is said again word for word
 *  is held once and goes at once. */
export class Keeping {
  readonly #act: C.ActionActId;
  readonly #put: (slot: string, words: string) => void;
  readonly #standing: (words: string, drafted: DraftMark | null) => Slot | null;
  constructor(
    act: C.ActionActId,
    put: (slot: string, words: string) => void,
    standing: (words: string, drafted: DraftMark | null) => Slot | null = () => null,
  ) {
    this.#act = act;
    this.#put = put;
    this.#standing = standing;
  }
  /** What a member stated, in the contract's shape (`AsWritten`), as it is kept. `slot` names where it stands. */
  kept<T>(slot: string, said: C.AsWritten<T>): Kept<T> {
    return this.#keep(slot, said) as Kept<T>;
  }
  #keep(slot: string, value: unknown): unknown {
    if (isWording(value)) {
      const stands = this.#standing(value.words, value.drafted);
      if (stands !== null) return stands;
      this.#put(slot, value.words);
      return { slot, act: this.#act, drafted: value.drafted } satisfies Slot;
    }
    if (Array.isArray(value)) return value.map((one, n) => this.#keep(`${slot}.${n}`, one));
    if (!isObject(value)) return value;
    return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, this.#keep(`${slot}.${key}`, one)]));
  }
  quoted(slot: string, words: string | null): Quoted | null {
    if (words === null) return null;
    this.#put(slot, words);
    return { quoted: slot, act: this.#act };
  }
  receipt(given: Exclude<C.EntryKept["receipt"], null>): ReceiptSays {
    const { means, on, ...rest } = given;
    return {
      ...this.kept<Omit<Exclude<C.EntryShown["receipt"], null>, "means" | "on">>("receipt", rest),
      means: this.quoted("receipt.means", means),
      on: this.quoted("receipt.on", on),
    };
  }
  /** An entry as it is recorded. */
  entry(given: C.EntryKept): EntrySays {
    const { is, at, held, note, stage, answers, spokenBy, came, decided, fee, saidBy } = given;
    const { by, receipt, pressure } = given;
    return {
      ...{ is, at, stage, answers, spokenBy, came },
      held: this.kept<C.EntryShown["held"]>("held", held),
      note: this.kept<C.EntryShown["note"]>("note", note),
      by: this.quoted("by", by),
      receipt: receipt === null ? null : this.receipt(receipt),
      saidBy:
        saidBy === null || saidBy === "addressee"
          ? saidBy
          : "other" in saidBy
            ? { other: this.quoted("said_by", saidBy.other) }
            : this.kept<{ readonly undetermined: C.Written }>("said_by", saidBy),
      decided:
        decided === null
          ? null
          : {
              ...decided,
              officeSays: this.quoted("office_says", decided.officeSays),
              exemptions: this.quoted("exemptions", decided.exemptions),
            },
      fee: fee === null ? null : { ...fee, basis: this.quoted("fee_basis", fee.basis) },
      pressure: pressure === null ? null : this.kept<Pick<C.PressureShown, "kind" | "note">>("pressure", pressure),
    };
  }
}
