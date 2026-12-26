// What each leg of a finding rests on, as the case states it: one function for each kind of thing a leg may name. What
// can't be read answers `null`, and then no part of the chain is stated.

import { contentAddress } from "@civicsmith/found-passages";
import { canonicalJson, type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { CitedPassage, LegRests } from "@civicsmith/slice-case-facts";
import { checkPassage, writeExtractedText } from "@civicsmith/slice-case-judging";
import { contentNamed } from "@civicsmith/slice-content";
import type { ImportedFindingRef } from "@civicsmith/slice-import";
import { type PublicTarget, publicAddressOf } from "@civicsmith/slice-public-read";
import { editionsOfFinding } from "@civicsmith/slice-publication";
import { coveredText } from "@civicsmith/slice-renditions";
import { acceptedStated } from "./accepted.ts";
import type { Making, Stated } from "./making.ts";
import { asJson } from "./values.ts";

type Of<K extends LegTarget["kind"]> = Extract<LegTarget, { readonly kind: K }>;
/** Where a leg stands: its finding's question, and its place there, from 0. */
export type At = { readonly question: Id<"INQ">; readonly leg: number };
type Rests = LegRests | null;

/** The edition of ours that has a finding, at the edition named; `null` where none is held. */
function editionWith(making: Making, target: Of<"published_case">) {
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

/** A passage in the words that travel. Of a copy in which something is covered they are the copy's: the record's own
 *  where they stand there still, else those of the part cited, with what is covered marked. Of a part that the copy's
 *  text leaves out nothing may be quoted, since what is covered may stand in it. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
function asCarried(making: Making, { material, travels }: Stated, passage: CitedPassage): CitedPassage | null {
  if (travels.as !== "covered_copy") return passage;
  const text = coveredText(making.state.given.renditions, making.ctx, material, travels.copy.digest);
  if (!text.ok) return null;
  const { units } = text.value;
  const stands = (one: CitedPassage) => checkPassage(one, writeExtractedText(units)).ok;
  if (stands(passage)) return passage;
  const place = canonicalJson(asJson(passage.extent));
  const unit = units.find(({ extent }) => canonicalJson(asJson(extent)) === place);
  const covered = unit === undefined ? null : { ...passage, quoted: unit.text };
  return covered !== null && stands(covered) ? covered : null;
}

const LEG: { readonly [K in LegTarget["kind"]]: (making: Making, target: Of<K>, at: At) => Rests | Promise<Rests> } = {
  // canon:gmhdxy — Everything a conclusion rests on must be presentable
  content: (making, target) => {
    const material = making.stated(target.document);
    const [piece] = contentNamed(making.state.given.contents, making.ctx, [target]);
    if (material === null || piece == null || piece.text.words === null) return null;
    const cited = making.cited.get(target.document) ?? new Map();
    making.cited.set(target.document, cited.set(target.address, { address: target.address, place: piece.place }));
    // Neither the leg's address nor the passage's is the record's own where the fingerprint is sealed.
    const address = material.sealed
      ? contentAddress(material.stated, piece.place, piece.chain, sha256)
      : target.address;
    const asRecorded: CitedPassage = {
      capture: material.stated,
      extent: piece.place,
      chain: piece.chain,
      quoted: piece.text.words,
      address,
    };
    const passage = piece.place.kind === "document" ? asRecorded : asCarried(making, material, asRecorded);
    if (passage === null) return null;
    return {
      target: { ...target, address },
      version: piece.capture === material.own ? { capture: material.stated } : "undetermined",
      passages: piece.place.kind === "document" ? [] : [passage],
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
  // The three that follow aren't written yet: until they are, a case that rests on one can't be stated.
  standard: () => null,
  occurrence: () => null,
  derived_connection: () => null,
};
export const legRests = (making: Making, target: LegTarget, at: At): Rests | Promise<Rests> =>
  LEG[target.kind](making, target as never, at);
