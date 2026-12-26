// Which conflict of the record each disclosure of an edition may be of. An edition names none, and one that was settled
// since can be read for nobody, so a disclosure is held against all that the edition pins and all that is known of each
// conflict; and where it may be of more than one, nothing is taken to be disclosed for it.
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { ContradictionChanged, Side } from "@civicsmith/slice-contradiction";
import type { PublishedEdition } from "@civicsmith/slice-publication";

type Edition = PublishedEdition["document"]["document"];
export type Stated = Edition["contradictions"][number];
type Chained = Edition["chain"][number];

// ---- what a side is known by ----

/** The digest of a name, which is the same words whenever it is read. */
const digestOf = (name: unknown): string => {
  const plain = (one: unknown): unknown =>
    typeof one === "object" && one !== null
      ? Object.entries(one)
          .map(([key, value]) => [key, plain(value)] as const)
          .sort(([a], [b]) => (a < b ? -1 : 1))
      : one;
  return sha256(JSON.stringify(plain(name)));
};
/** What a side is known by here. A conclusion holds the words of the claim it stood on, whatever else it said, so it is
 *  known by its project, its question and its version. */
export const sideKey = (side: Side): string => {
  if (!("conclusion" in side)) return digestOf(side);
  const { question, project, version } = side.conclusion;
  return digestOf({ conclusion: { question, project, version } });
};
/** What a claim is known by that a finding may hold: a claim and its project's conclusion on it are two sides, and a case
 *  that states either states the same words. */
const claimKeys = (question: string, version: string, project: Id<string>): readonly string[] => [
  digestOf({ claim: { question, version } }),
  digestOf({ conclusion: { question, project, version } }),
];
const keysOf = (side: Side, project: Id<string>): readonly string[] => {
  const { question, version } = "claim" in side ? side.claim : "conclusion" in side ? side.conclusion : {};
  return question === undefined || version === undefined ? [sideKey(side)] : claimKeys(question, version, project);
};
/** What a side is in: the document of a passage, those an amount was read from, the norm of a rule. */
const within = (kind: "passage" | "amount" | "rule", of: string): string => digestOf({ [kind]: of });
export const placesOf = (side: Side, readFrom: ContradictionChanged["readFrom"]["a"]): readonly string[] => {
  if ("passage" in side) return [within("passage", side.passage.document)];
  if ("rule" in side) return [within("rule", side.rule.norm)];
  return "amount" in side ? readFrom.map((one) => within("amount", one)) : [];
};

/** A side that a finding holds, as its edition pins it: the finding of the chain whose claim it is, or `null`; its words,
 *  or `null` where the edition doesn't say them; what it is known by; and, where the edition doesn't tell that, what it
 *  is in. */
type Held = {
  readonly claimOf: string | null;
  readonly words: string | null;
  readonly keys: readonly string[];
  readonly in: readonly string[];
};
/** Every side a finding holds: its claim, and what each of its legs names. */
// canon:g2hjvc — The disclosure reaches one level, and says so
export function sidesHeld({ chain, materials, project }: Edition, finding: Chained): readonly Held[] {
  const claim = ({ key, inquiry, version, claim: words }: Chained): Held => ({
    claimOf: key,
    words,
    keys: claimKeys(inquiry, version, project),
    in: [],
  });
  const unnamed = { claimOf: null, words: null, keys: [], in: [] } as const;
  const legs = finding.legs.flatMap((leg): readonly Held[] => {
    const { target } = leg;
    if (target.kind === "inquiry") return chain.filter((one) => one.inquiry === target.inquiry).map(claim);
    if (target.kind === "standard") {
      const { norm, portion } = target;
      if (portion === null) return [{ ...unnamed, in: [within("rule", norm)] }];
      return [{ ...unnamed, keys: [digestOf({ rule: { norm, portion } })] }];
    }
    if (target.kind === "calculation")
      return [{ ...unnamed, in: materials.map((one) => within("amount", one.document)) }];
    if (target.kind !== "content" || !("passages" in leg)) return [];
    const { document, address } = target;
    const words = leg.passages.find((one) => one.address === address)?.quoted ?? null;
    // Beside a sealed fingerprint the address isn't the one the record knows the passage by.
    const isNamed = materials.some((one) => one.document === document && "sealed" in one && !one.sealed);
    const passage = isNamed
      ? { ...unnamed, words, keys: [digestOf({ passage: { document, address } })] }
      : { ...unnamed, words, in: [within("passage", document)] };
    return [passage, { ...unnamed, in: [within("amount", document)] }];
  });
  return [claim(finding), ...legs];
}

// ---- which conflicts a disclosure may be of ----

/** A conflict as the record gives it: the finding's own side, and the words of both, `null` where they can't be had. */
export type Read = {
  readonly candidate: string;
  readonly side: Side;
  readonly words: string | null;
  readonly other: string | null;
};
/** A disclosure held against the conflicts read: which of them it may be of; which it states with both their sides; and
 *  what the finding's side of any other that it may be of is known by, or is in. */
export type Meaning = {
  readonly read: readonly string[];
  readonly whole: readonly string[];
  readonly keys: readonly string[];
  readonly in: readonly string[];
};

/** The finding of the chain whose claim a side is, where the edition cites it there and in its words. */
const claimCited = ({ chain }: Edition, side: Extract<Stated["sides"][number], { readonly says: string }>) => {
  const { at, says } = side;
  if (at.to !== "finding" && at.to !== "leg") return null;
  const cited = chain.find((one) => one.key === at.finding);
  const target = at.to === "leg" ? cited?.legs[at.leg]?.target : undefined;
  const of = target?.kind === "inquiry" ? chain.find((one) => one.inquiry === target.inquiry) : undefined;
  const claim = at.to === "finding" ? cited : of;
  return claim?.claim === says ? claim.key : null;
};
/** What a disclosure of an edition may be of, among the conflicts read of a finding, and beyond them. */
export function meaningOf(
  edition: Edition,
  held: readonly Held[],
  stated: Stated,
  conflicts: readonly Read[],
): Meaning {
  const carried = stated.sides.flatMap((side) => ("notCarried" in side ? [] : [side]));
  const [read, whole] = [new Set<string>(), new Set<string>()];
  const [keys, places] = [new Set<string>(), new Set<string>()];
  for (const [i, side] of carried.entries()) {
    const { says } = side;
    const claim = claimCited(edition, side);
    const own = held.filter((one) => (one.words ?? says) === says && (claim === null || one.claimOf === claim));
    const known = new Set(own.flatMap((one) => one.keys));
    for (const place of own.flatMap((one) => one.in)) places.add(place);
    for (const key of known) keys.add(key);
    const other = carried[1 - i]?.says ?? null;
    for (const one of conflicts) {
      if ((one.words ?? says) !== says || (claim !== null && !known.has(sideKey(one.side)))) continue;
      for (const key of keysOf(one.side, edition.project)) keys.add(key);
      if (other !== null && one.other !== null && one.other !== other) continue;
      read.add(one.candidate);
      if (one.words !== null && other !== null && one.other !== null) whole.add(one.candidate);
    }
  }
  return { read: [...read], whole: [...whole], keys: [...keys], in: [...places] };
}

/** Takes, for each disclosure, the conflicts it may be of, and returns those that are certainly disclosed. Each disclosure
 *  is of one conflict and no two are of the same, so these are the ones that every way to give each its own uses. Where
 *  some disclosure can have none of its own, something is unknown, and nothing that it may be of is certain. */
export function certainlyMeant(disclosures: readonly (readonly string[])[]): ReadonlySet<string> {
  /** Gives a disclosure a conflict of its own, moving others as needed; `holders` stays as it is where it can't. */
  const give = (holders: Map<string, number>, to: number, tried: Set<string>): boolean => {
    for (const one of disclosures[to] ?? []) {
      if (tried.has(one)) continue;
      tried.add(one);
      const holder = holders.get(one);
      if (holder !== undefined && !give(holders, holder, tried)) continue;
      holders.set(one, to);
      return true;
    }
    return false;
  };
  const holders = new Map<string, number>();
  const unsure = new Set([...disclosures.keys()].filter((i) => !give(holders, i, new Set())));
  // A set is walked with what is added to it meanwhile.
  for (const i of unsure)
    for (const one of disclosures[i] ?? []) {
      const holder = holders.get(one);
      if (holder !== undefined) unsure.add(holder);
    }
  const certain = [...holders].filter(([one, i]) => !unsure.has(i) && !give(new Map(holders), i, new Set([one])));
  return new Set(certain.map(([one]) => one));
}
