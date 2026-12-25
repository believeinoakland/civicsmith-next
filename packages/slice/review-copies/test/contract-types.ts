// What the contract's types must admit and must refuse. The compiler is the test: a line below that starts to compile
// fails the type-check, and so does one that must compile and stops to.

import type { AsData } from "@civicsmith/intake-file-safety";
import type { Op } from "@civicsmith/kernel-ops";
import type { DisclosedContradiction } from "@civicsmith/slice-case-document";
import type { Material } from "@civicsmith/slice-case-facts";
import type { CopyContradiction, CopyEvidence, CopyMaterial, exportReviewCopy } from "../contract.ts";

declare const disclosed: DisclosedContradiction;
declare const side: DisclosedContradiction["sides"][0];
const base = { findings: ["lease"], publisherSays: null } as const;

/** A contradiction stands in a copy as a publication would have it, and also before anybody has acknowledged it. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
export const asPublished: CopyContradiction = disclosed;
const open: CopyContradiction = {
  ...base,
  standing: "in_tension",
  sides: [side, { notCarried: true }],
  acknowledged: null,
};
export const drawn: CopyEvidence["facts"]["contradictions"] = [open] satisfies AsData<readonly CopyContradiction[]>;

/** One with a record not shown still has no other side. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// @ts-expect-error a second side beside a record not shown
export const both: CopyContradiction = { ...base, standing: "not_shown", sides: [side, side], acknowledged: null };
// @ts-expect-error a published case always says who acknowledged one
export const unacknowledged: DisclosedContradiction = open;

/** So does a document whose source is withheld, before an owner has said how the source knows. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
declare const letter: Extract<Material, { readonly source: { readonly genuine: unknown } }>;
export const published: CopyMaterial = letter;
const unsaid: CopyMaterial = { ...letter, source: { ...letter.source, knows: null } };
export const materials: CopyEvidence["facts"]["materials"] = [unsaid] satisfies AsData<readonly CopyMaterial[]>;
// @ts-expect-error a published case always says it, or that it is not safe to say
export const unsaidInACase: Material = unsaid;

/** A review copy's file takes the level its author is credited at, and no name. */
// canon:31kwke — Attribution level
type Exported = typeof exportReviewCopy extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export const byLevel: Exported["credit"] = "name";
// @ts-expect-error a name typed in the act
export const byName: Exported["credit"] = { level: "name", name: "Ana Ruiz" };
