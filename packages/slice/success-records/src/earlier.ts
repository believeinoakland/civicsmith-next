// What the earlier editions of a case read of a rule. A rule is the same where its norm and portion are, for the same act
// of the same office, and only outcomes on one part of it are compared; within one edition the determination of the same id
// is taken first.
import { type ListPart, type OutcomeKind, samePart } from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument, ReadBefore } from "@civicsmith/slice-case-document";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionAsSigned, editionsOf } from "@civicsmith/slice-publication";
import { heldFor } from "./once.ts";
import type { State } from "./state.ts";

/** An outcome as an edition stated it last: of which rule and part of it, by the determination that it names, and of which
 *  act. */
export type StatedLast = {
  readonly of: RuleOf;
  readonly part: ListPart | null;
  readonly act: string;
  readonly last: EditionRef;
  readonly read: OutcomeKind;
};
/** The act that a determination is of: one event of one office; its own where the event is held no more. */
export const actKey = ({ determination, act: { event, office } }: Pick<DeterminationHeld, "determination" | "act">) =>
  JSON.stringify(event === null ? [determination] : [event, office]);

/** By which two outcomes are known to be of one act, rule and part. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const statedKey = (
  act: string,
  { norm, portion }: Pick<RuleOf, "norm" | "portion">,
  part: ListPart | null,
): string => JSON.stringify([act, norm, portion, part?.key ?? null]);

/** A case's editions as they were signed, the newest first, each read as it is asked for. */
export class Editions {
  readonly #state: State;
  readonly #project: Id<string>;
  readonly #case: Id<"CASE"> | null;
  readonly #read = new Map<number, CaseDocument>();
  readonly #acts = new Map<string, string>();
  readonly #numbers: readonly number[];
  constructor(state: State, project: Id<string>, of: Id<"CASE"> | null) {
    this.#state = state;
    this.#project = project;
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
  /** What the newest of them that states an outcome of that part of the rule gave, `null` for none, and `untold` where an edition
   *  can't be read. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  before(
    held: DeterminationHeld,
    { norm, portion, part }: Pick<RuleOf, "norm" | "portion"> & { readonly part: ListPart | null },
  ): (ReadBefore & { readonly last: EditionRef }) | "untold" | null {
    for (const edition of this.#numbers) {
      const document = this.#at(edition);
      if (document === null || this.#case === null) return "untold";
      const found = document.determinations.flatMap(({ determination: id, rules = [] }, determination) =>
        rules.flatMap((rule, at) =>
          "none" in rule ||
          rule.norm !== norm ||
          rule.portion !== portion ||
          !samePart(rule.part, part) ||
          !this.#isSameAct(held, id)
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
  /** Each outcome that the newest edition stating one of its rule, part and act gave, by the determination which that edition
   *  names, and `untold` where an edition can't be read. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  last(): readonly StatedLast[] | "untold" {
    const all = new Map<string, StatedLast>();
    for (const edition of this.#numbers) {
      const document = this.#at(edition);
      if (document === null || this.#case === null) return "untold";
      for (const { determination, rules = [] } of document.determinations)
        for (const rule of rules) {
          if ("none" in rule) continue;
          const { norm, portion, part } = rule;
          const act = this.actOf(determination);
          const key = statedKey(act, rule, part);
          if (all.has(key)) continue;
          const last = { case: this.#case, edition };
          all.set(key, { of: { determination, norm, portion }, part, act, last, read: rule.worked.states.is });
        }
    }
    return [...all.values()];
  }
  /** The act that a determination is of, by which two of one act are known; that of one which can't be read, or whose event
   *  is held no more, is its own. */
  actOf(id: Id<string>): string {
    const known = this.#acts.get(id);
    if (known !== undefined) return known;
    const read = heldFor(this.#state, this.#project, id);
    const act = read === null ? JSON.stringify([id]) : actKey(read);
    this.#acts.set(id, act);
    return act;
  }
  /** Whether a determination that an edition names is of the same act, one superseded since too. One whose event is held
   *  no more is of none that is. */
  #isSameAct({ determination, act }: DeterminationHeld, id: Id<string>): boolean {
    return id === determination || this.actOf(id) === actKey({ determination, act });
  }
}
