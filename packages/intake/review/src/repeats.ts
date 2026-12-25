// Which document one repeats, and what repeats it: judged at each reading from the digests and from how the documents
// stand now, and never kept.
import type { InformationId } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { factsOf, isSeen, isWithin, type State } from "./state.ts";
import { DIGEST } from "./tables.ts";

type Limits = readonly string[] | null;
/** The documents whose rendition digests agree under one method, the first to enter first, each with the one it repeats. */
type Alike = {
  readonly order: readonly InformationId[];
  readonly limits: ReadonlyMap<string, Limits>;
  readonly earlier: ReadonlyMap<string, InformationId>;
};

/** A reader of repeats for one answer: what it read of one family of documents serves every document of that family. */
// canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
export class Repeats {
  private readonly state: State;
  private readonly families = new Map<string, Alike>();
  private readonly seen = new Map<string, boolean>();
  constructor(state: State) {
    this.state = state;
  }

  /** The earlier document that one repeats, with no sight applied. */
  earlier(document: string): InformationId | null {
    return this.family(document)?.earlier.get(document) ?? null;
  }
  /** The earlier document that one repeats, as the call is told it: none where it may not see that one. */
  // canon:m3nb22 — A count is a disclosure
  of(ctx: CallContext, document: string): InformationId | null {
    const earlier = this.earlier(document);
    return earlier !== null && this.sees(ctx, document, earlier) ? earlier : null;
  }
  /** The documents that the call may see and that repeat one, the last to enter first. */
  by(ctx: CallContext, document: string): readonly InformationId[] {
    const family = this.family(document);
    if (family === null) return [];
    return family.order
      .filter((one) => family.earlier.get(one) === document && this.sees(ctx, document, one))
      .reverse();
  }

  /** The record is asked only of a limited document, since an open one is seen by every call. */
  private sees(ctx: CallContext, document: string, one: string): boolean {
    if ((this.family(document)?.limits.get(one) ?? null) === null) return true;
    const known = this.seen.get(one) ?? isSeen(this.state, ctx, one);
    this.seen.set(one, known);
    return known;
  }
  private family(document: string): Alike | null {
    const [own] = this.state.rows(sql`SELECT rendition, method FROM ${DIGEST} WHERE document = ${document}`);
    if (own === undefined) return null;
    const key = `${own.method}\n${own.rendition}`;
    const read = this.families.get(key) ?? this.read(String(own.rendition), String(own.method));
    this.families.set(key, read);
    return read;
  }
  private read(rendition: string, method: string): Alike {
    const order = this.state
      .rows(
        sql`SELECT document FROM ${DIGEST} WHERE rendition = ${rendition} AND method = ${method} ORDER BY entered, document`,
      )
      .map((row) => String(row.document) as InformationId);
    const facts = factsOf(this.state, order);
    const limits = new Map<string, Limits>();
    const earlier = new Map<string, InformationId>();
    /** The first of all that are open, and the limited ones before it: no other can be the earliest that serves. */
    const first: InformationId[] = [];
    let isOpenMet = false;
    order.forEach((one, at) => {
      const held = facts[at];
      if (held === null || held === undefined) return;
      limits.set(one, held.limitedTo);
      const found = first.find((before) => isWithin(limits.get(before) ?? null, held.limitedTo));
      if (found !== undefined) earlier.set(one, found);
      if (!isOpenMet) first.push(one);
      isOpenMet ||= held.limitedTo === null;
    });
    return { order, limits, earlier };
  }
}

/** Which of these documents hold the same but for what is rebuilt on every response, as a key; none where a document's
 *  digests aren't made. */
export function renditionsOf(state: State, documents: readonly string[]): ReadonlyMap<string, string> {
  const asked = JSON.stringify(documents);
  return new Map(
    state
      .rows(
        sql`SELECT document, rendition, method FROM ${DIGEST} WHERE document IN (SELECT value FROM json_each(${asked}))`,
      )
      .map((row) => [String(row.document), `${row.method}\n${row.rendition}`]),
  );
}
