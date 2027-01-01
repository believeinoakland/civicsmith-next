// Which conflict of the record each disclosure of an edition may be of. An edition names none, and one that was settled
// since can be read for nobody, so a disclosure is held against all that the edition pins and all that is known of each
// conflict; and where it may be of more than one, nothing is taken to be disclosed for it.
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { COVERED_MARK } from "@civicsmith/slice-case-facts";
import type { passagesNow, Side, SideNamed } from "@civicsmith/slice-contradiction";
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
/** What a side is in: the document of a passage, those an amount was read from, the norm of a rule, and the document that
 *  norm is in, or that this isn't told. */
const within = (kind: "passage" | "amount" | "rule" | "rule_document", of: string): string => digestOf({ [kind]: of });
export const RULE_ANYWHERE = within("rule_document", "untold");
/** Takes a side and the documents it is known to be in, and returns what it is in. */
export const placesOf = (side: Side, documents: readonly string[]): readonly string[] => {
  if ("passage" in side) return [within("passage", side.passage.document)];
  if ("amount" in side) return documents.map((one) => within("amount", one));
  if (!("rule" in side)) return [];
  const its = documents.map((one) => within("rule_document", one));
  return [within("rule", side.rule.norm), ...(its.length === 0 ? [RULE_ANYWHERE] : its)];
};

/** Everything a side may be known by that a finding of an edition holds or that the edition cites. */
export const namesIn = ({ chain, materials, project }: Edition): readonly SideNamed[] => {
  const within = (of: string, whats: readonly ("passage" | "amount" | "rule")[]) =>
    whats.map((what) => ({ in: of as Id<string>, what }));
  const names = [
    ...materials.flatMap((one) => within(one.document, ["passage", "amount", "rule"])),
    ...chain.flatMap(({ inquiry: question, version, legs }): readonly object[] => [
      { claim: { question, version } },
      { conclusion: { question, project, version } },
      ...legs.flatMap(({ target }): readonly object[] => {
        if (target.kind === "content") {
          const { document, address } = target;
          return [{ passage: { document, address } }, ...within(document, ["passage", "amount"])];
        }
        if (target.kind !== "standard") return [];
        const { norm, portion } = target;
        return portion === null ? within(norm, ["rule"]) : [{ rule: { norm, portion } }];
      }),
    ]),
  ];
  return names as unknown as readonly SideNamed[];
};
/** A side as it is known by some of these names, which are all that is told of it. */
export const knownBy = (names: readonly SideNamed[]): Known => {
  const itself = names.find((one) => !("in" in one));
  const its = names.flatMap((one) => {
    if (!("in" in one)) return [];
    return one.what === "rule" ? [within("rule", one.in), within("rule_document", one.in)] : [within(one.what, one.in)];
  });
  return { key: itself === undefined ? "" : digestOf(itself), in: its, words: null };
};

/** What a side may be known by: its name, or what it is in where that isn't told. */
type Reach = { readonly keys: readonly string[]; readonly in: readonly string[] };
/** A side that a finding holds, as its edition pins it, with its words, or `null` where the edition doesn't say them. */
type Held = Reach & { readonly words: string | null };

const claimHeld = ({ project }: Edition, { inquiry, version, claim }: Chained): Held => ({
  words: claim,
  keys: claimKeys(inquiry, version, project),
  in: [],
});
/** What says by which names a passage that an edition cites is known now (`passagesNow` of `slice/contradiction`). */
export type Names = (passage: Parameters<typeof passagesNow>[1]) => ReturnType<typeof passagesNow>;
const AS_CITED: Names = (passage) => [passage];

/** What a leg names. */
function legHeld(edition: Edition, leg: Chained["legs"][number], named: Names): readonly Held[] {
  const { chain, materials } = edition;
  const { target } = leg;
  const unnamed = { words: null, keys: [], in: [] } as const;
  if (target.kind === "inquiry")
    return chain.filter((one) => one.inquiry === target.inquiry).map((one) => claimHeld(edition, one));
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
    ? { ...unnamed, words, keys: named({ document, address } as never).map((one) => digestOf({ passage: one })) }
    : { ...unnamed, words, in: [within("passage", document)] };
  return [passage, { ...unnamed, in: [within("amount", document)] }];
}
/** Every side a finding holds: its claim, and what each of its legs names. */
// canon:g2hjvc — The disclosure reaches one level, and says so
export const sidesHeld = (edition: Edition, finding: Chained, named: Names = AS_CITED): readonly Held[] => [
  claimHeld(edition, finding),
  ...finding.legs.flatMap((leg) => legHeld(edition, leg, named)),
];

// ---- which conflicts a disclosure may be of ----

/** A side of a conflict as it is known here, with its words, or `null` where they can't be had. */
export type Known = { readonly key: string; readonly in: readonly string[]; readonly words: string | null };
/** A conflict: the side the finding holds, and the other, `null` where nothing of it may be gone by; in both its orders
 *  where it can be read for nobody, since it isn't known then which side the finding holds. */
export type Conflict = {
  readonly candidate: string;
  readonly isRead: boolean;
  readonly ways: readonly { readonly held: Known; readonly other: Known | null }[];
};

const meets = (reach: Reach, side: Known): boolean =>
  reach.keys.includes(side.key) || reach.in.some((one) => side.in.includes(one));

type Carried = Extract<Stated["sides"][number], { readonly says: string }>;
/** What a side is known by where an edition cites it, or `null` where the cite doesn't tell: a finding or a leg tells it
 *  of what says the very words there, and a document of whatever is in it. */
function citedAt(edition: Edition, { at, says }: Carried, named: Names): readonly Reach[] | null {
  if (at.to === "material") {
    const documents = edition.materials.filter((one) => one.sha256 === at.material).map((one) => one.document);
    const its = documents.flatMap((one) =>
      (["passage", "amount", "rule_document"] as const).map((kind) => within(kind, one)),
    );
    return documents.length === 0 ? null : [{ keys: [], in: [...its, RULE_ANYWHERE] }];
  }
  if (at.to !== "finding" && at.to !== "leg") return null;
  const cited = edition.chain.find((one) => one.key === at.finding);
  const leg = at.to === "leg" ? cited?.legs[at.leg] : undefined;
  const there = at.to === "leg" ? leg && legHeld(edition, leg, named) : cited && [claimHeld(edition, cited)];
  const its = (there ?? []).filter((one) => (one.words ?? says) === says);
  return its.length === 0 ? null : its;
}
type Citing = {
  readonly key: string;
  readonly legs: readonly {
    readonly target: { readonly kind: string };
    readonly standard?: { readonly citedAs: string };
  }[];
};
/** Whether a disclosure is of no conflict of the record: it says that a record not shown tells otherwise whether the law
 *  behind a duty had ended, whether a rule was in force or bound the office, or when an act or an event was. Its side is the
 *  leg that cites the duty, or a connection, a determination or an item of the timeline, as no conflict's is; or a leg on a standard, by how that is cited, where a conflict has its words. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export const isOfLaw = (
  { chain }: { readonly chain: readonly Citing[] },
  {
    standing,
    sides: [{ at, says }],
  }: Pick<Stated, "standing"> & { readonly sides: readonly [Pick<Carried, "at" | "says">, ...unknown[]] },
): boolean => {
  if (standing !== "not_shown") return false;
  if (at.to !== "leg") return at.to === "determination" || at.to === "timeline";
  const leg = chain.find(({ key }) => key === at.finding)?.legs[at.leg];
  const kind = leg?.target.kind;
  return (
    kind === "occurrence" ||
    kind === "derived_connection" ||
    (leg?.target.kind === "standard" && leg.standard?.citedAs === says)
  );
};

/** What says whether an edition may have stated a side by other words than its own, since something is covered in the side's
 *  document or nothing of that is given: of a passage of a covered copy, those that the copy leaves, marked where
 *  something is gone; and of an amount or a rule there, and of anything in a list that isn't given, a sentence that says
 *  why its words aren't. What is the own words of a side of one of these conflicts is never taken for such a sentence. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function statedOtherwise(
  { materials }: Edition,
  conflicts: readonly Conflict[],
): (one: Known, says: string) => boolean {
  const placesIn = (kinds: readonly ("passage" | "amount" | "rule_document")[], as: string) =>
    materials.flatMap(({ document, travels }) =>
      travels.as === as ? kinds.map((kind) => within(kind, document)) : [],
    );
  const marked = new Set(placesIn(["passage"], "covered_copy"));
  const wordless = new Set([
    ...placesIn(["amount", "rule_document"], "covered_copy"),
    ...placesIn(["passage", "amount", "rule_document"], "private_list"),
  ]);
  const own = new Set(conflicts.flatMap(({ ways }) => ways.flatMap(({ held, other }) => [held.words, other?.words])));
  return (one, says) =>
    !own.has(says) && one.in.some((place) => wordless.has(place) || (marked.has(place) && says.includes(COVERED_MARK)));
}

/** Takes an edition, the sides a finding of it holds, one of its disclosures and every conflict that may bear on them,
 *  and returns those the disclosure may be of; and in `whole` those that it states with the words of both sides. */
export function meaningOf(
  edition: Edition,
  held: readonly Held[],
  stated: Stated,
  conflicts: readonly Conflict[],
  named: Names = AS_CITED,
): { readonly may: readonly string[]; readonly whole: readonly string[] } {
  const isOtherwise = statedOtherwise(edition, conflicts);
  const carried = stated.sides.flatMap((side) => {
    if ("notCarried" in side) return [];
    const cited = citedAt(edition, side, named);
    const fits = (one: Known) =>
      ((one.words ?? side.says) === side.says || isOtherwise(one, side.says)) &&
      (cited === null || cited.some((reach) => meets(reach, one)));
    return [{ says: side.says, fits }];
  });
  const [may, whole] = [new Set<string>(), new Set<string>()];
  for (const [i, { says, fits }] of carried.entries()) {
    const other = carried[1 - i];
    const own = held.filter((one) => (one.words ?? says) === says);
    // A side read says its words, which the edition may not have beside its name.
    const read = conflicts.flatMap((one) => (one.isRead ? one.ways.map((way) => way.held) : [])).filter(fits);
    const its = [...own, { keys: read.map((one) => one.key), in: [] }];
    for (const { candidate, isRead, ways } of conflicts)
      for (const way of ways) {
        if (!fits(way.held) || !(isRead || its.some((one) => meets(one, way.held)))) continue;
        if (other !== undefined && way.other !== null && !other.fits(way.other)) continue;
        may.add(candidate);
        if (way.held.words === says && other !== undefined && way.other?.words === other.says) whole.add(candidate);
      }
  }
  return { may: [...may], whole: [...whole] };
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
