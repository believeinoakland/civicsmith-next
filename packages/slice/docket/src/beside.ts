// What stands beside the document of a filing on a case's docket, by which a standard that is sold is known again though
// it came in chapters: for a response or a statement what the same sender sent, and for what the team adds, what it
// added. What is declined, taken back or kept to the record isn't among it. Nor is a document limited to projects,
// which can't go, so that nothing tells of one.
//
// | It is | It stands |
// |---|---|
// | an entry of the docket with its file, taken back since or not | `out` |
// | a filing listed as received without its text, which was sent all the same | `before` every one that waits |
// | a filing that waits for an owner, or is being placed | `before` or `after`, as they were filed |
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, wholeRestriction } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { docketOf, documentBroughtBy, type EntryFrom, type PublishedPosition } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { filingsAfter, type Held, standing, statedTo } from "./held.ts";
import { sameFrom } from "./judge.ts";
import type { State } from "./state.ts";
import { ACT } from "./tables.ts";

type Beside = Parameters<C.SoldTextReader>[0][number]["beside"][number];
/** Whose a document is, on one docket: `null` for what the team adds. */
type Whose = EntryFrom | null;
type There = {
  readonly document: Id<string>;
  readonly whose: Whose;
  readonly since: Instant;
  /** `null` for an entry; else the filing's place in their order, and whether it is listed as received. */
  readonly filed: { readonly n: number; readonly isReceived: boolean } | null;
};
/** What a document is judged as: the case, the filing on it, `null` for one an owner brings, and whose it is. */
export type Asked = {
  readonly case: string;
  readonly document: string;
  readonly held: Held | null;
};

/** Whose the document of something of that kind is; `undefined` where nothing of it goes. */
const whoseOf = (kind: string, from: EntryFrom | undefined): Whose | undefined => {
  if (kind === "outcome" || kind === "disclosure") return null;
  return kind === "response" || kind === "statement" ? from : undefined;
};
const isSame = (one: Whose, other: Whose): boolean =>
  one === null || other === null ? one === other : sameFrom(one, other);

const BATCH = 200;
/** All that stands on a case's docket with a document, whosever it is. */
function allOn(state: State, ctx: CallContext, of: string): readonly There[] {
  const { docket, record } = state.given;
  const all: There[] = [];
  const placed = new Map<number, Instant>();
  for (let after = 0; ; ) {
    const filings = filingsAfter(state, of, after, BATCH);
    for (const held of filings) {
      const { document, act } = held.stated;
      const [row] = state.rows(sql`SELECT at FROM ${ACT} WHERE filing = ${held.filing} AND act = ${act}`);
      const since = String(row?.at ?? held.at) as Instant;
      const stands = standing(state, null, held);
      if (stands.is === "placed") placed.set(stands.entry, since);
      const isReceived = stands.is === "received" && stands.takenBackBy === null;
      const waits = stands.is === "to_place" || stands.is === "placing" || (stands.is === "received" && !isReceived);
      if (document === null || !(waits || isReceived)) continue;
      if (!bundleHeld(record, document) || wholeRestriction(record, document) !== null) continue;
      const states = statedTo(state, ctx, held);
      const whose = whoseOf(held.kind, states !== null && "from" in states ? states.from : undefined);
      if (whose !== undefined) all.push({ document, whose, since, filed: { n: held.n, isReceived } });
    }
    const last = filings.at(-1);
    if (last === undefined || filings.length < BATCH) break;
    after = last.n;
  }
  for (let after: PublishedPosition | null = null; ; ) {
    const page: ReturnType<typeof docketOf> = docketOf(docket, of as Id<"CASE">, after, BATCH);
    if (!page.ok) return all;
    for (const { entry, publishedAt, copyDeleted, says } of page.value.items) {
      const { body } = says.entry;
      if (!("captured" in body) || body.captured?.carried !== true || copyDeleted !== null) continue;
      const document = documentBroughtBy(docket, { case: of as Id<"CASE">, entry });
      const whose = whoseOf(body.kind, "from" in body ? body.from : undefined);
      if (document === null || whose === undefined || !bundleHeld(record, document)) continue;
      all.push({ document, whose, since: placed.get(entry) ?? publishedAt, filed: null });
    }
    after = page.value.next;
    if (after === null) return all;
  }
}

/** Answers of each document asked what stands beside it, each once, reading a case's docket once for all of them. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export function besideIn(state: State, ctx: CallContext): (asked: Asked) => readonly Beside[] {
  const dockets = new Map<string, readonly There[]>();
  return ({ case: of, document, held }) => {
    const states = held === null ? null : statedTo(state, ctx, held);
    const kind = held?.kind ?? "disclosure";
    const whose = whoseOf(kind, states !== null && "from" in states ? states.from : undefined);
    if (whose === undefined) return [];
    const there = dockets.get(of) ?? allOn(state, ctx, of);
    dockets.set(of, there);
    const isReceived = held !== null && there.some(({ filed }) => filed?.n === held.n && filed.isReceived);
    const beside = new Map<string, Beside>();
    // An entry comes last and so counts for a document that is filed again; what is received goes before what waits.
    for (const one of [...there].sort((a, b) => rank(a) - rank(b))) {
      if (one.document === document || !isSame(one.whose, whose)) continue;
      const { filed, since } = one;
      const isBefore =
        filed !== null && (filed.isReceived === isReceived ? held === null || filed.n < held.n : filed.isReceived);
      const stands = filed === null ? "out" : isBefore ? "before" : "after";
      beside.set(one.document, { document: one.document, stands, since });
    }
    return [...beside.values()];
  };
}
const rank = ({ filed }: There): number => (filed === null ? 2 : filed.isReceived ? 0 : 1);
