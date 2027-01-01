// What each leg of a finding rests on, as the case states it: one function for each kind of thing a leg may name. What
// can't be read answers `null`, and then no part of the chain is stated.

import { contentAddress, type Extent } from "@civicsmith/found-passages";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { CitedPassage, LegRests } from "@civicsmith/slice-case-facts";
import { contentNamed } from "@civicsmith/slice-content";
import type { ImportedFindingRef } from "@civicsmith/slice-import";
import { type PublicTarget, publicAddressOf } from "@civicsmith/slice-public-read";
import { editionsOfFinding } from "@civicsmith/slice-publication";
import { acceptedStated } from "./accepted.ts";
import { citedAgain, connectionStated, occurrenceStated, standardStated } from "./cited.ts";
import type { Making, Stated } from "./making.ts";
import { asCarried, isTyped } from "./quoted.ts";

type Of<K extends LegTarget["kind"]> = Extract<LegTarget, { readonly kind: K }>;
/** Where a leg stands: its finding's question, and its place there, from 0. */
export type At = { readonly question: Id<"INQ">; readonly leg: number };
type OnStandard = Extract<LegRests, { readonly standard: unknown }>;
/** What a leg rests on, but for whether a standard binds, which `chain.ts` asks once the finding is stated. */
export type Unmeasured =
  | Exclude<LegRests, OnStandard>
  | (Omit<OnStandard, "standard"> & { readonly standard: Omit<OnStandard["standard"], "binding"> });
type Rests = Unmeasured | null;

/** The edition of ours that has a finding, at the edition named; `null` where none is held. */
export function editionWith(making: Making, target: Of<"published_case">) {
  for (let after: Parameters<typeof editionsOfFinding>[3] = null; ; ) {
    const page = editionsOfFinding(making.state.given.publication, target.finding, null, after, 200);
    const found = page.items.find(({ at }) => at.case === target.case && at.edition === target.edition);
    if (found !== undefined) return found;
    if (page.next === null) return null;
    after = page.next;
  }
}
export const addressOf = (making: Making, target: PublicTarget): string | null =>
  publicAddressOf(making.state.given.publicRead, target);

/** A leg on a list of private persons that wasn't public: the document as a whole, without the place cited in it or any
 *  word of it. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export function namedOnly(
  leg: Pick<OnContent, "target" | "version">,
  { stated }: Pick<Stated, "stated">,
): Pick<OnContent, "target" | "version" | "passages"> {
  const address = contentAddress(stated, { kind: "document", ref: "document" } as Extent, null, sha256);
  return { target: { ...leg.target, address }, version: { capture: stated }, passages: [] };
}
type OnContent = Extract<LegRests, { readonly passages: unknown }>;

const LEG: { readonly [K in LegTarget["kind"]]: (making: Making, target: Of<K>, at: At) => Rests | Promise<Rests> } = {
  // canon:gmhdxy — Everything a conclusion rests on must be presentable
  content: (making, target, at) => {
    const material = making.stated(target.document);
    // Removed for good, nobody can see it any more, so that nothing but another cite or another finding helps.
    if (making.materials.get(target.document)?.is === "gone") citedAgain(making, at);
    if (material?.travels.as === "private_list") return namedOnly({ target, version: "undetermined" }, material);
    const [piece] = contentNamed(making.state.given.contents, making.ctx, [target]);
    if (material === null || piece == null) return null;
    // A document cited whole quotes nothing. What is cited as itself, as part of a photo is, has no words.
    const isWhole = piece.place.kind === "document";
    const quoted = piece.text.words ?? (isWhole || piece.text.why === "cited_as_itself" ? "" : null);
    if (quoted === null) return null;
    if (!isWhole) making.quote({ document: target.document, address: target.address });
    const cited = making.cited.get(target.document) ?? new Map();
    making.cited.set(target.document, cited.set(target.address, { address: target.address, place: piece.place }));
    // Neither the leg's address nor the passage's is the record's own where the fingerprint is sealed; and where nothing
    // is quoted, it is made of no fingerprint of what a member typed.
    const chain = isWhole && isTyped(piece.chain) ? null : piece.chain;
    const address = material.sealed ? contentAddress(material.stated, piece.place, chain, sha256) : target.address;
    const asRecorded: CitedPassage = {
      capture: material.stated,
      extent: piece.place,
      chain: piece.chain,
      quoted,
      address,
    };
    const passage = isWhole ? asRecorded : asCarried(making, material, asRecorded, at);
    if (passage === null) return null;
    return {
      target: { ...target, address },
      version: piece.capture === material.own ? { capture: material.stated } : "undetermined",
      passages: isWhole ? [] : [passage],
    };
  },
  inquiry: (_, target) => ({ target }),
  calculation: (_, target) => ({ target }),
  published_case: (making, target) => {
    const held = editionWith(making, target);
    const address = addressOf(making, { at: "case", case: target.case, edition: target.edition });
    if (held === null || address === null) return null;
    making.rests.editions.push({ case: target.case, edition: target.edition });
    return { target, published: { manifest: held.manifest, address, strength: held.strength } };
  },
  imported_finding: async (making, target, at) => {
    const accepted = await acceptedStated(making, target as ImportedFindingRef, at);
    return accepted === null ? null : { target, accepted };
  },
  standard: async (making, target, at) => {
    const standard = await standardStated(making, target, at);
    return standard === null ? null : { target, standard };
  },
  occurrence: async (making, target, at) => {
    const occurrence = await occurrenceStated(making, target, at);
    return occurrence === null ? null : { target, occurrence };
  },
  derived_connection: connectionStated,
};
export const legRests = (making: Making, target: LegTarget, at: At): Rests | Promise<Rests> =>
  LEG[target.kind](making, target as never, at);
