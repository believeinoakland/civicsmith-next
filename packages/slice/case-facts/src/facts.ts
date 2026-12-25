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
      part === null || part === "not_established" ? [] : [part.says],
    ),
    ...(recommendation === null ? [] : [recommendation]),
  ];
}

// Nobody could take an archive's copy of what came from no address.
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const lackingVouchers = ({ attestations, origin }: Material): readonly ("timestamp" | "archive")[] =>
  (origin === null ? (["timestamp"] as const) : (["timestamp", "archive"] as const)).filter(
    (wanted) => !attestations.some(({ by }) => by === wanted),
  );
