// A side as a member meets it: its words, the document it is in with the date and kind that document states, and who
// holds it. What a document does not state is said to be unstated, and never filled.
import { compare, type DateTime } from "@civicsmith/found-civil-time";
import { kindsTold, standingOfData } from "@civicsmith/intake-interpretation";
import { heldDocument } from "@civicsmith/intake-review";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { type DatedFactKind, datedFactsFor } from "@civicsmith/substrate-time";
import type { Side, SideShown, Unstated } from "../contract.ts";
import { isTeams } from "./sides.ts";
import type { Eyes } from "./sight.ts";
import { isSystem } from "./state.ts";
import { asData, plain } from "./values.ts";

export type DateStated = { readonly value: DateTime; readonly of: DatedFactKind };
export type KindStated = { readonly value: string };
export type StandingStated = Exclude<SideShown["standing"], Unstated | null>;
export const isUnstated = (one: object): one is Unstated => "undetermined" in one;
const unstated = (undetermined: Unstated["undetermined"]): Unstated => ({ undetermined });

/** What documents state of themselves, as one call reads it, each asked of once. */
export class Stated {
  readonly eyes: Eyes;
  readonly #dates = new Map<string, DateStated | Unstated>();
  readonly #kinds = new Map<string, KindStated | Unstated>();
  readonly #standings = new Map<string, StandingStated | Unstated>();
  readonly #titles = new Map<string, string | null>();

  constructor(eyes: Eyes) {
    this.eyes = eyes;
  }

  // canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
  // canon:8ghvb1 — Undetermined is a first-class answer
  kind(document: Id<string>): KindStated | Unstated {
    const known = this.#kinds.get(document);
    if (known !== undefined) return known;
    const { state, ctx } = this.eyes;
    const [told = null] = kindsTold(state.given.interpreting, ctx, [document]);
    const type = told === null || typeof told === "string" ? null : told.kind.type;
    const kind = type !== null ? { value: type } : unstated(typeof told === "string" ? "not_read" : "not_stated");
    this.#kinds.set(document, kind);
    return kind;
  }

  /** The one date a document states of itself. */
  // canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
  async date(document: Id<string>): Promise<DateStated | Unstated> {
    const known = this.#dates.get(document);
    if (known !== undefined) return known;
    const { state, ctx } = this.eyes;
    const read = await call(state.given.ops, ctx, datedFactsFor, { document });
    const stated = new Map<string, DateStated>();
    for (const fact of read.ok ? read.value : []) {
      // One that its passage was found not to give is the reading of whoever entered it, and not the document's own.
      if (fact.stale !== undefined || fact.inText === false) continue;
      const one = { value: plain<never>(fact.value) as DateTime, of: fact.kind };
      stated.set(canonicalJson(plain(one)), one);
    }
    const [only, ...others] = stated.values();
    const why = this.kind(document);
    // The system's own call is refused the op, so nobody has looked for it there.
    const isUnread = isSystem(ctx) || (isUnstated(why) && why.undetermined === "not_read");
    const date = only === undefined ? unstated(isUnread ? "not_read" : "not_stated") : only;
    const answer = others.length > 0 ? unstated("several") : date;
    this.#dates.set(document, answer);
    return answer;
  }

  /** What a document is called, `null` where nothing calls it anything, as an account is not. */
  async title(document: Id<string>): Promise<string | null> {
    const known = this.#titles.get(document);
    if (known !== undefined) return known;
    const { state, ctx } = this.eyes;
    const read = await call(state.given.ops, ctx, heldDocument, { document });
    const title = read.ok ? read.value.name : null;
    this.#titles.set(document, title);
    return title;
  }

  /** How settled a side's source says that it is: an amount's by its money fact, a passage's or a rule's by its document;
   *  `null` for a claim or a conclusion. */
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  standing(side: Side): StandingStated | Unstated | null {
    if ("amount" in side) {
      const told = this.eyes.fact(side.amount)?.standing ?? null;
      if (told === null || told.standing === "undetermined")
        return unstated(told?.why === "not_stated" ? "not_stated" : "not_read");
      const passage = told.passage === null ? null : { ...told.passage };
      return { value: told.standing, words: told.words, passage };
    }
    const document = this.eyes.documentOf(side);
    if (document === null) return isTeams(side) ? null : unstated("not_read");
    const known = this.#standings.get(document);
    if (known !== undefined) return known;
    const { state, ctx } = this.eyes;
    const read = standingOfData(state.given.interpreting, ctx, document);
    const told = read.ok ? read.value : "not_read";
    const standing =
      typeof told === "string"
        ? unstated(told)
        : { value: told.is, words: told.quote, passage: told.quote === null ? null : { document, extent: told.place } };
    this.#standings.set(document, standing);
    return standing;
  }

  /** A side with what went of the standing its source gave it. */
  // canon:tnxf4b — The removal of cited material is never silent
  async side(side: Side): Promise<SideShown> {
    const shown = await this.sideDisclosed(side);
    const standingRemoved = "amount" in side ? (this.eyes.fact(side.amount)?.standingRemoved ?? []) : [];
    return standingRemoved.length === 0 ? shown : { ...shown, standingRemoved };
  }
  /** The same without that, for a case, which keeps a digest of what it discloses. */
  async sideDisclosed(side: Side): Promise<SideShown> {
    const { words, absent, inPart } = this.eyes.words(side);
    const document = this.eyes.documentOf(side);
    // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
    // An amount cites words itself, or rests on another figure, and money tells of the one or of the other.
    const found = "amount" in side && words !== null ? this.eyes.fact(side.amount) : null;
    return {
      side: asData(side),
      words,
      ...(found?.inText?.amount === false && { notInText: true as const }),
      ...(found?.beneath?.amount === false && { beneathNotInText: true as const }),
      wordsAbsent: absent,
      readInPart: inPart,
      document: document === null ? null : { id: document, title: await this.title(document) },
      date: document === null ? null : asData(await this.date(document)),
      kind: document === null ? null : this.kind(document),
      standing: this.standing(side),
      by: this.eyes.holderOf(side),
    };
  }
}

/** Whether two dates are of different days or times: `null` where their spans overlap, so that it cannot be told. */
export function areApart(one: DateTime, other: DateTime): boolean | null {
  if (one.value === other.value && one.zone === other.zone) return false;
  const order = compare(one, other);
  return order === "before" || order === "after" ? true : null;
}
/** A date as one word, for whoever judges two sides. */
export const dateText = ({ value }: DateStated): string => value.value;
