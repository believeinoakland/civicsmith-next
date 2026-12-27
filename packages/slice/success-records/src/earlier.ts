// What the earlier editions of a case read of a rule. A rule is the same where its norm and portion are, for the same act
// of the same office; within one edition the determination of the same id is taken first.
import type { OutcomeKind } from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument, ReadBefore } from "@civicsmith/slice-case-document";
import { type DeterminationHeld, determinationOf } from "@civicsmith/slice-determinations";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionAsSigned, editionsOf } from "@civicsmith/slice-publication";
import type { State } from "./state.ts";

/** A case's editions as they were signed, the newest first, each read as it is asked for. */
export class Editions {
  readonly #state: State;
  readonly #case: Id<"CASE"> | null;
  readonly #read = new Map<number, CaseDocument>();
  readonly #numbers: readonly number[];
  constructor(state: State, of: Id<"CASE"> | null) {
    this.#state = state;
    this.#case = of;
    const all = of === null ? [] : editionsOf(state.given.publication, of);
    this.#numbers = all.map(({ edition }) => edition).sort((one, other) => other - one);
  }
  #at(edition: number): CaseDocument | null {
    const known = this.#read.get(edition);
    if (known !== undefined || this.#case === null) return known ?? null;
    const read = editionAsSigned(this.#state.given.publication, { case: this.#case, edition });
    if (!read.ok) return null;
    this.#read.set(edition, read.value.document);
    return read.value.document;
  }
  /** What the newest of them that states an outcome of the rule gave, `null` for none, and `untold` where an edition
   *  can't be read. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  before(
    held: DeterminationHeld,
    { norm, portion }: { readonly norm: string; readonly portion: string | null },
  ): (ReadBefore & { readonly last: EditionRef }) | "untold" | null {
    for (const edition of this.#numbers) {
      const document = this.#at(edition);
      if (document === null || this.#case === null) return "untold";
      const found = document.determinations.flatMap(({ determination: id, rules = [] }, determination) =>
        rules.flatMap((rule, at) =>
          "none" in rule || rule.norm !== norm || rule.portion !== portion || !this.#isSameAct(held, id)
            ? []
            : [{ isOwn: id === held.determination, at: { determination, norm: at }, reads: rule.worked.states.is }],
        ),
      );
      const one = found.find(({ isOwn }) => isOwn) ?? found[0];
      if (one !== undefined)
        return { edition, at: one.at, reads: one.reads as OutcomeKind, last: { case: this.#case, edition } };
    }
    return null;
  }
  /** Whether a determination that an edition names is of the same act, one superseded since too. One whose event is held
   *  no more is of none that is. */
  #isSameAct({ determination, act }: DeterminationHeld, id: Id<string>): boolean {
    if (id === determination) return true;
    const { determinations, whole } = this.#state.given;
    const other = determinationOf(determinations, whole(), id);
    if (!other.ok) return false;
    const { event, office } = other.value.act;
    return event !== null && event === act.event && office === act.office;
  }
}
