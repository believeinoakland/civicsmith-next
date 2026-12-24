// The level at which each member is credited for each thing the case shows of theirs, as it is in force for one edition:
// what they chose for it, or what the last published edition of the case showed for the very same thing.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { CreditLevel } from "@civicsmith/slice-basis";
import type { Credit } from "@civicsmith/slice-case-document";
import { type ObservationId, observationsNamed } from "@civicsmith/slice-content";
import type { CreditedFor } from "../contract.ts";
import { creditsBefore } from "./editions.ts";
import type { DocumentIn } from "./gather.ts";
import { type Attributed, attributedOf } from "./sources.ts";
import { type PreparingState, type Shelf, wordsAt } from "./state.ts";
import { ASK, CREDIT } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** What a member is credited for, as it is kept: a word for the kind, and the observation or document it is of. */
export const keyOfCredit = (
  of: CreditedFor | { readonly observation: string } | { readonly attested: string },
): string =>
  typeof of === "string" ? of : "observation" in of ? `observation ${of.observation}` : `attested ${of.attested}`;
export function creditOfKey(key: string): CreditedFor {
  const [kind, id = ""] = key.split(" ");
  if (kind === "observation") return { observation: id as ObservationId };
  return kind === "attested" ? { attested: id as Id<string> } : (kind as "publishing" | "everything_else");
}

/** One thing a member is credited for. */
export type Contribution = { readonly key: string; readonly member: Actor };

/** Who wrote an observation or gives their word for a document that came off the record, for each document of a case that
 *  the call may see. */
// canon:pzvs1j — An off-the-record source's material is presentable and travels whole, with its attestations
export function contributionsOf(
  state: PreparingState,
  ctx: CallContext,
  documents: Iterable<DocumentIn>,
): readonly Contribution[] {
  return [...documents].flatMap(({ document }): Contribution[] => {
    if (document.startsWith("OBS-")) {
      const [held] = observationsNamed(state.given.contents, ctx, [document]);
      return held == null ? [] : [{ key: `observation ${document}`, member: held.by }];
    }
    const attributed = attributedOf(state, ctx, document);
    return attributed === null ? [] : vouchersOf(attributed).map((member) => ({ key: `attested ${document}`, member }));
  });
}
/** The members who give their word for a document whose source a case withholds: whoever took it in, and whoever says
 *  that they know the source. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export const vouchersOf = ({ isWithheld, takenInBy, knowers }: Attributed): readonly Actor[] =>
  isWithheld ? [...new Set([...takenInBy, ...knowers])].sort() : [];

/** A level in force: which choice it is; the level, with the cover or handle it stands under; when it was chosen; and
 *  the number of the edition it is kept from, `null` for one chosen for this edition. */
export type InForce = {
  readonly credit: string;
  readonly level: CreditLevel;
  readonly name: string | null;
  readonly at: Instant;
  readonly kept: number | null;
};

/** The levels in force for one edition, each looked up once. */
export class Credits {
  readonly #shelf: Shelf;
  readonly key: string;
  readonly #before: ReturnType<typeof creditsBefore>;

  constructor(shelf: Shelf, key: string) {
    this.#shelf = shelf;
    this.key = key;
    this.#before = creditsBefore(shelf, key);
  }

  /** What is in force for one contribution, or `null` for none. Only an observation, and a member's word for a document,
   *  is kept from the edition before. */
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  // canon:9xr2xx — Choose how I am named for my observation in a case
  of({ key, member }: Contribution): InForce | null {
    const row = this.#shelf.row(
      sql`SELECT credit, level, at FROM ${CREDIT} WHERE project = ${this.#shelf.project} AND edition = ${this.key} AND contribution = ${key} AND member = ${member} ORDER BY n DESC LIMIT 1`,
    );
    if (row !== null)
      return row.level === null
        ? null
        : this.#standing(String(row.credit), String(row.level) as CreditLevel, String(row.at) as Instant, null);
    if (key === "publishing" || key === "everything_else") return null;
    const kept = this.#before.credits.find((one) => one.key === key && one.member === member);
    return kept === undefined ? null : this.#standing(kept.credit, kept.level, kept.at, this.#before.edition);
  }
  #standing(credit: string, level: CreditLevel, at: Instant, kept: number | null): InForce | null {
    const isNaming = level === "cover" || level === "name";
    const name = isNaming ? wordsAt(this.#shelf, `${credit}:name`) : null;
    // A name that was expunged leaves nothing to credit them by, in this edition or a later one.
    const isGone =
      this.#shelf.row(sql`SELECT level FROM ${CREDIT} WHERE project = ${this.#shelf.project} AND credit = ${credit}`)
        ?.level === null;
    return isGone || (isNaming && name === null) ? null : { credit, level, name, at, kept };
  }
  /** The level the last published edition showed for the same thing. */
  last({ key, member }: Contribution): CreditLevel | null {
    return this.#before.credits.find((one) => one.key === key && one.member === member)?.level ?? null;
  }
  asked({ key, member }: Contribution): Instant | null {
    return textOrNull<Instant>(
      this.#shelf.row(
        sql`SELECT at FROM ${ASK} WHERE project = ${this.#shelf.project} AND edition = ${this.key} AND contribution = ${key} AND member = ${member}`,
      )?.at,
    );
  }
}

/** A level in force as a case states it; the team, for none. */
// canon:31kwke — Attribution level
export const asCredit = (chosen: Pick<InForce, "level" | "name"> | null): Credit =>
  chosen === null
    ? { level: "team" }
    : chosen.name === null || chosen.level === "team" || chosen.level === "project"
      ? { level: chosen.level as "team" | "project" }
      : { level: chosen.level, name: chosen.name };
