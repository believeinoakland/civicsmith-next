// The digests of other documents in a receipt: of the containers a file was cut from, of the original of a redacted
// copy, of the page a part came with, and of the register's file that a document holds. The receipt's own row has none of
// them, only which documents those are; each digest stands in a row of that other document (`SOURCE_DIGEST`), and goes
// with it.
//
// What a missing digest means is asked of the record, so a digest that went is told apart from one that was taken out:
//
//   the other document                        digest   whoever sees that document   anybody else who sees the receipt
//   held, or deleted and not expunged         kept     the digest                   not told
//   expunged as confidential                  gone     removed, the ground, the day not told
//   expunged on another ground                gone     removed, the ground, the day the same
//   its file gave way, after that a copy      gone     removed, the day             not told
//   its file gave way, the one it came as     kept     the digest                   not told
//   the same, a stand-in in its place         gone     removed, the day             not told
//   purged                                    gone     not told                     not told
//   held, and none of these                   gone     undetermined                 not told
import { canonicalJson, type Id, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { originalsOf, purgedBundle, wholeExpunging } from "@civicsmith/kernel-record";
import { type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Hop, Observation, Receipt, SourceStated } from "../contract.ts";
import { type Kernel, rows, runIn, seesDocument } from "./kernel.ts";
import { REGISTER, SOURCE_DIGEST } from "./tables.ts";

/** A document that a receipt's capture was made from, and the digest of its bytes then, `null` where it is held no more. */
export type Source = { readonly document: Id<string>; readonly sha256: Sha256Hex | null };

type Query = (statement: Statement) => readonly Row[];
type Facts = { readonly [fact: string]: JsonValue };

/** By which fact of a hop's evidence the digest of what the capture was made from is stated. */
const STATED: Readonly<Record<string, string>> = {
  container_entry: "container",
  redacted_copy: "original",
  served_with_page: "page",
  register_part: "file",
};
const factsOf = (hop: Hop): Facts => JSON.parse(hop.evidence) as Facts;
const statedIn = (facts: Facts): string | null => STATED[String(facts.kind)] ?? null;

/** The hops with the digest of each source given in the place where the chain states it: in the evidence of the hop that
 *  was made from it, and in what each hop of a container asserts; and with none there where it is `null`. The first
 *  `depth` hops are the file's own and those of the containers but the outermost, and the rest are that one's. */
export function hopsWith(hops: readonly Hop[], depth: number, digests: readonly (Sha256Hex | null)[]): readonly Hop[] {
  if (digests.length === 0) return hops;
  return hops.map((hop, i) => {
    const facts = factsOf(hop);
    const fact = i <= depth && i < digests.length ? statedIn(facts) : null;
    // The host asserts the whole of a register's file, which no document holds.
    const isOwn = i === 0 || depth === 0 || facts.kind === "served_whole";
    return {
      ...hop,
      asserts: isOwn ? hop.asserts : { ...hop.asserts, sha256: digests[Math.min(i, depth) - 1] ?? null },
      evidence: fact === null ? hop.evidence : stating(facts, fact, digests[i] ?? null),
    };
  });
}
function stating(facts: Facts, fact: string, digest: Sha256Hex | null): string {
  const { [fact]: _, ...others } = facts;
  return canonicalJson(digest === null ? others : { ...others, [fact]: digest });
}
/** The hops as the receipt's own row has them. */
export const hopsBare = (hops: readonly Hop[], depth: number, sources: readonly Source[]): readonly Hop[] =>
  hopsWith(
    hops,
    depth,
    sources.map(() => null),
  );

/** What an observation says that the capture was made from, the innermost first, given what its container was. */
export function sourcesObserved(observed: Observation, ofContainer: readonly Source[]): readonly Source[] {
  switch (observed.route) {
    case "unpacked":
      return [{ document: observed.containerDocument, sha256: observed.container }, ...ofContainer];
    case "with_page":
      return [{ document: observed.pageDocument, sha256: observed.page }];
    case "redacted":
      return [{ document: observed.originalDocument, sha256: observed.original }];
    case "register_part":
      return observed.fromDocument === null ? [] : [{ document: observed.fromDocument, sha256: observed.file }];
    default:
      return [];
  }
}

const isCovered = (query: Query, document: Id<string>, capture: Sha256Hex | null): boolean =>
  query(
    sql`SELECT 1 AS covered FROM ${REGISTER} WHERE document = ${document} AND covered = 1 AND (${capture} IS NULL OR capture = ${capture}) LIMIT 1`,
  ).length > 0;

/** Keeps the digest of each source beside that document, by the receipt's number and the source's place in its chain; and
 *  none that is a stand-in, which would be told as a file's. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function keepDigests(own: Transaction, seq: number, sources: readonly Source[]): void {
  for (const [nth, { document, sha256 }] of sources.entries())
    if (sha256 !== null && !isCovered((statement) => runIn(own, statement), document, sha256))
      runIn(
        own,
        sql`INSERT OR REPLACE INTO ${SOURCE_DIGEST} (receipt, nth, document, sha256) VALUES (${seq}, ${nth}, ${document}, ${sha256})`,
      );
}
export const madeFromKept = (sources: readonly Source[]): string =>
  canonicalJson(sources.map(({ document }) => document));

/** Takes away what any receipt states of one capture of a document. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function uncite(own: Transaction, document: Id<string>, capture: Sha256Hex): void {
  runIn(own, sql`DELETE FROM ${SOURCE_DIGEST} WHERE document = ${document} AND sha256 = ${capture}`);
}

/** Takes away the digests that receipts state of a document, or of one capture of it alone, and those that its own
 *  receipts, given by their numbers, state of others. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function forgetDigests(
  own: Transaction,
  document: Id<string>,
  capture: Sha256Hex | null,
  receipts: readonly number[],
): void {
  runIn(
    own,
    sql`DELETE FROM ${SOURCE_DIGEST} WHERE (document = ${document} AND (${capture} IS NULL OR sha256 = ${capture})) OR receipt IN (SELECT value FROM json_each(${JSON.stringify(receipts)}))`,
  );
}

// ---- reading them ----

/** What each receipt's capture was made from, by the receipt's number, the innermost first; nothing for any other. */
export function sourcesOf(query: Query, read: readonly Row[]): ReadonlyMap<number, readonly Source[]> {
  const seqs = JSON.stringify(read.map((row) => Number(row.seq)));
  const kept = new Map(
    query(
      sql`SELECT receipt, nth, document, sha256 FROM ${SOURCE_DIGEST} WHERE receipt IN (SELECT value FROM json_each(${seqs}))`,
    ).map((row) => [`${row.receipt} ${row.nth} ${row.document}`, String(row.sha256) as Sha256Hex]),
  );
  return new Map(
    read.map((row) => {
      const seq = Number(row.seq);
      const named = JSON.parse(String(row.made_from)) as readonly Id<string>[];
      return [seq, named.map((document, nth) => ({ document, sha256: kept.get(`${seq} ${nth} ${document}`) ?? null }))];
    }),
  );
}

const NOT_TOLD: SourceStated = Object.freeze({ said: "not_told" });

/** What a call is told of a source of a receipt (the table above). Made per call. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:tnxf4b — The removal of cited material is never silent
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function sourceSeenBy(
  kernel: Kernel,
  ctx: CallContext,
): (source: Source, receipt: Pick<Receipt, "document" | "at">) => SourceStated {
  const known = new Map<Id<string>, boolean>();
  const sees = (document: Id<string>): boolean => {
    const seen = known.get(document) ?? seesDocument(kernel, ctx, document);
    known.set(document, seen);
    return seen;
  };
  return ({ document, sha256 }, receipt) => {
    if (sha256 !== null) return sees(document) ? Object.freeze({ said: "digest", sha256 }) : NOT_TOLD;
    const whole = wholeExpunging(kernel.hold, document);
    if (whole !== null) {
      const { ground } = whole.ground;
      if (ground === "confidential" && !sees(document)) return NOT_TOLD;
      return Object.freeze({ said: "removed", ground, on: whole.at.slice(0, 10) });
    }
    if (purgedBundle(kernel.hold, document) || !sees(document)) return NOT_TOLD;
    // By whose act and on what ground a file gave way is another document's, and told to no reader of this one.
    const { gone } = originalsOf(kernel.hold, document);
    const [first] = gone;
    // The file a document came as stood until the first went, and the document's own copy is always made of that one. Its
    // digest goes only with a stand-in in its place.
    const isCame = document === receipt.document || Date.parse(receipt.at) < Date.parse(first?.at ?? "");
    const copy = isCame ? undefined : gone.find((one) => Date.parse(one.at) >= Date.parse(receipt.at));
    const went = copy ?? (isCovered((statement) => rows(kernel, statement), document, null) ? first : undefined);
    return Object.freeze(
      went === undefined ? { said: "undetermined" } : { said: "removed", ground: null, on: went.at.slice(0, 10) },
    );
  };
}
