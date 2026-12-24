// What a composed case pins, and how it stood when it was checked, by which nobody prepares what they were not shown.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { DraftSeen } from "@civicsmith/slice-case-drafts";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-publication";
import type { CaseFault, CheckedOver, PreparationId } from "../contract.ts";
import type { Composition } from "./compose.ts";
import type { Pins } from "./pins.ts";
import { keyOf } from "./values.ts";

const once = <T>(all: readonly T[]): readonly T[] => [...new Map(all.map((one) => [keyOf(one), one])).values()];

/** What the case pins, but for the digests of what is compared. */
// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
export function pinsOf(made: Composition): Omit<Pins, "digests"> {
  const { gathered, materials, document, calculations, bodies } = made;
  const members = new Map(
    gathered.entries.filter(({ stands }) => stands === "stated").map(({ question, role }) => [question, role]),
  );
  const legs = [...gathered.findings.values()].flatMap((one) => one.legs);
  const editions: EditionRef[] = [];
  for (const leg of legs)
    if (leg.kind === "published_case") editions.push({ case: leg.target.case, edition: leg.target.edition });
  for (const { rests } of document.determinations)
    for (const one of rests) if (one.from === "published") editions.push({ case: one.case, edition: one.edition });
  return {
    findings: [...members].map(([finding, role]) => ({
      finding,
      version: gathered.findings.get(finding)?.resolved.version ?? "",
      role,
    })),
    beneath: [...gathered.findings.keys()].filter((id: QuestionId) => !members.has(id)),
    documents: [...materials.stated.values()].map(({ document: id, capture, material: { travels }, isWithheld }) => ({
      document: id,
      capture,
      copy: "copy" in travels ? travels.copy : null,
      container: travels.as === "whole" ? travels.container : null,
      isWithheld,
    })),
    pieces: once(
      legs.flatMap((leg) =>
        leg.kind === "content" ? [{ document: leg.target.document, address: leg.target.address }] : [],
      ),
    ),
    calculations: calculations.map(({ calculation, noteBy }) => ({ calculation: calculation.calculation, noteBy })),
    norms: [...bodies].map(([norm, body]) => ({ norm, body })),
    rows: [...materials.stated.values()].flatMap(({ registers }) => registers.map((row) => sha256(keyOf(row)))),
    registers: [...materials.stated.values()].flatMap(({ document: id, registers }) =>
      registers.length > 0 ? [id] : [],
    ),
    imported: once(legs.flatMap((leg) => (leg.kind === "imported_finding" ? [leg.target.imported as string] : []))),
    editions: once(editions),
    conflicts: once(made.conflicts.map(({ candidate }) => candidate as string)),
    outcomes: made.determined?.carried ?? [],
    credits: made.credits().map(({ key, member, credit, level, at }) => ({ key, member, credit, level, at })),
  };
}

/** How a case stood: its draft, all it states but the moment it was composed at, what fails, is wanted and is shown,
 *  whom it concerns, and what it would replace. */
// canon:343836 — A write over a stale base is never silently applied
export function overOf(
  { asked, document, wants, notices, concerns, unacknowledged }: Composition,
  seen: DraftSeen,
  faults: readonly CaseFault[],
  replaces: PreparationId | null,
): CheckedOver {
  const { preparedAt, searched, ties, contradictions, case: of, ...rest } = document;
  void preparedAt;
  void searched;
  const isNew = asked.named === null && asked.draft.stands.as === "new_case";
  return sha256(
    keyOf([
      seen,
      asked.opens,
      asked.publisher,
      rest,
      // A new case has no id until it is prepared.
      isNew ? null : of,
      ties.map(({ by, signs, ties: said }) => ({ by, signs, ties: said })),
      contradictions.map((one, at) => (unacknowledged.has(at) ? { ...one, acknowledged: null } : one)),
      wants,
      notices.filter(({ notice }) => notice !== "opens_weeks"),
      faults,
      concerns,
      replaces,
    ]),
  ) as string as CheckedOver;
}
