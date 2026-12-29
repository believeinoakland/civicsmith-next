// What governs a check or a detector by a passage of documents about to be limited to some projects.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type RestingReader, restingOutside } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type { MoneySums } from "../contract.ts";
import { type HeldCites, isStated } from "./citations.ts";
import type { HeldParameter } from "./detectors.ts";
import { json, text } from "./shapes.ts";
import { SumsState } from "./state.ts";
import { CHECK_PARAMETER, DETECTOR_VERSION } from "./tables.ts";

/** What governs for the whole team by a passage of the documents listed, as JSON: a check's parameter, told by the
 *  contract it is stated for, or by the check where it is for every contract; and a detector's current version. One
 *  that a later act replaced governs nothing, and is read by nobody; and one that states nothing any more rests on
 *  nothing. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
const statedBy = (state: SumsState, limited: string): readonly string[] => {
  const checks = state
    .rows(
      sql`SELECT CASE contract WHEN '' THEN check_name ELSE contract END AS id, cites, made_at FROM ${CHECK_PARAMETER} WHERE seq IN (SELECT max(seq) FROM ${CHECK_PARAMETER} GROUP BY check_name, name, contract) AND json_extract(cites, '$.passage.document') IN (SELECT value FROM json_each(${limited}))`,
    )
    .map((row) => ({ id: text(row.id), cites: json<HeldCites>(row.cites), at: text(row.made_at) as Instant }));
  const parameters = state
    .rows(
      sql`SELECT v.detector AS id, p.value AS parameter FROM ${DETECTOR_VERSION} v, json_each(v.parameters) p WHERE v.version = (SELECT max(x.version) FROM ${DETECTOR_VERSION} x WHERE x.detector = v.detector) AND json_extract(p.value, '$.cites.passage.document') IN (SELECT value FROM json_each(${limited}))`,
    )
    .map((row) => ({ id: text(row.id), ...json<Pick<HeldParameter, "cites" | "at">>(row.parameter) }));
  return [...new Set([...checks, ...parameters].filter((one) => isStated(state, one)).map(({ id }) => id))];
};

/** Whoever sees none of the projects sees the check or the detector still, and no longer the passage. The context goes
 *  unasked, since each passage names its document. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function parametersResting(sums: MoneySums, _whole: () => CallContext): RestingReader {
  const state = SumsState.of(sums);
  return (documents, within, projects) => {
    state.serve();
    const stated = statedBy(state, canonicalJson(documents as unknown as JsonValue));
    return restingOutside(
      state.record,
      { documents, within, projects },
      stated.map((id) => ({ id: id as Id<string>, on: ["apart", "goes"] })),
    );
  };
}
