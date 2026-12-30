// What is read of a case's facts alone: the day of an instant, a finding's key and its form against an office, and what
// vouches for a document.

import type { Instant } from "@civicsmith/kernel-grammar";
import type { AgainstOffice, CaseDay, Material } from "../contract.ts";

export const dayOf = (at: Instant): CaseDay => at.slice(0, 10) as CaseDay;

// A finding's key names its folder in the case file, on whatever system a stranger opens it.
const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isFindingKey = (key: string): boolean => key.length <= 64 && KEY.test(key);

export function officeTexts(against: AgainstOffice | null): readonly string[] {
  if (against === null) return [];
  const { office, criteria, condition, cause, effect, recommendation } = against;
  return [
    office,
    ...[criteria, condition, cause, effect].flatMap((part) =>
      part === null || typeof part === "string" ? [] : [part.says],
    ),
    ...(recommendation === null ? [] : [recommendation]),
  ];
}

// Nobody could take an archive's copy of what came from no address, itself or in an archive file it was cut from.
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export function lackingVouchers(material: Material): readonly ("timestamp" | "archive")[] {
  const isServed = material.origin !== null || ("cutFromServed" in material && material.cutFromServed);
  return (isServed ? (["timestamp", "archive"] as const) : (["timestamp"] as const)).filter(
    (wanted) => !material.attestations.some(({ by }) => by === wanted),
  );
}
