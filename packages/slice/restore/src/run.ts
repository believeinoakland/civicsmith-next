// The one restoration of a copy: how it is read, and what is noted as its check goes on.
import type { Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type {
  CheckCode,
  CheckPlace,
  ExportCounts,
  ExportManifest,
  ExportVerdict,
  RemarkCode,
} from "@civicsmith/slice-export";
import { FINDINGS_MAX } from "@civicsmith/slice-export";
import type { RestorationUnbegun, RestoreStep, StepOther } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { Query } from "./state.ts";
import { FOUND, RUN } from "./tables.ts";

export type Counted = Omit<ExportCounts, "tables">;

export type Run = {
  readonly manifest: ExportManifest;
  readonly fingerprint: Sha256Hex;
  readonly known: boolean;
  /** Whether the copy states every table as this Civicsmith declares it. */
  readonly alike: boolean;
  readonly step: RestoreStep;
  readonly had: number;
  /** How far the step has come, as the step itself writes it. */
  readonly at: JsonValue;
  readonly counted: Counted;
  readonly blind: boolean;
  readonly verdict: ExportVerdict | null;
  readonly completed: Instant | null;
};

export function stepOf(query: Query): RestoreStep | null {
  const [row] = query(sql`SELECT step FROM ${RUN}`);
  return row === undefined ? null : (String(row.step) as RestoreStep);
}

const readJson = (text: unknown): unknown => (text === null ? null : JSON.parse(String(text)));

/** The restoration, where one was begun. */
export function openRun(query: Query): Outcome<Run, RestorationUnbegun> {
  const [row] = query(sql`SELECT * FROM ${RUN}`);
  if (row === undefined) return refuse("restoration_unbegun");
  return accept({
    manifest: readJson(row.manifest) as ExportManifest,
    fingerprint: row.fingerprint as Sha256Hex,
    known: row.known === 1,
    alike: row.alike === 1,
    step: String(row.step) as RestoreStep,
    had: Number(row.had),
    at: readJson(row.at) as JsonValue,
    counted: readJson(row.counted) as Counted,
    blind: row.blind === 1,
    verdict: readJson(row.verdict) as ExportVerdict | null,
    completed: row.completed as Instant | null,
  });
}

/** The restoration, where it is at one of the steps named. */
export function runAt(query: Query, ...steps: readonly RestoreStep[]): Outcome<Run, RestorationUnbegun | StepOther> {
  const run = openRun(query);
  if (!run.ok) return run;
  return steps.includes(run.value.step) ? run : refuse("step_other");
}

/** Moves the restoration to a step, and to how far that has come. */
export function moveTo(query: Query, step: RestoreStep, at: JsonValue = null): void {
  query(sql`UPDATE ${RUN} SET step = ${step}, at = ${at === null ? null : canonicalJson(at)}`);
}

/** Whether a restoration has come past checking pages: a page given to be checked again is answered as had. */
export const isPastCheck = (step: RestoreStep): boolean => step !== "parts" && step !== "copy" && step !== "refused";

// ---- what is found ----

// The first of each kind are kept in full; past them only how many there were is needed.
function note(query: Query, fault: 0 | 1, code: string, place: CheckPlace): void {
  query(
    sql`INSERT INTO ${FOUND} (fault, code, place) VALUES (${fault}, ${code}, ${canonicalJson(place as JsonValue)})`,
  );
}

export const addFault = (query: Query, code: CheckCode, place: CheckPlace): void => note(query, 1, code, place);
export const addRemark = (query: Query, code: RemarkCode, place: CheckPlace): void => note(query, 0, code, place);

export const hasFault = (query: Query): boolean =>
  query(sql`SELECT 1 FROM ${FOUND} WHERE fault = 1 LIMIT 1`).length > 0;

/** Closes the check: keeps the verdict of what was found, and answers it. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function closeCheck(query: Query, run: Run): ExportVerdict {
  const listed = <C extends CheckCode | RemarkCode>(fault: 0 | 1) => {
    const rows = query(sql`SELECT code, place FROM ${FOUND} WHERE fault = ${fault} ORDER BY n LIMIT ${FINDINGS_MAX}`);
    const [all] = query(sql`SELECT count(*) AS n FROM ${FOUND} WHERE fault = ${fault}`);
    return {
      listed: rows.map((row) => ({ code: row.code as C, at: readJson(row.place) as CheckPlace })),
      total: Number(all?.n),
    };
  };
  const findings = listed<CheckCode>(1);
  const remarks = listed<RemarkCode>(0);
  const told = {
    fingerprint: run.fingerprint,
    unchecked: [
      ...(run.known ? [] : (["fingerprint_unknown"] as const)),
      ...(run.alike ? [] : (["tables_unknown"] as const)),
    ],
    remarks,
  };
  const verdict: ExportVerdict =
    findings.total > 0
      ? { ...told, verdict: "not_verified", findings }
      : {
          ...told,
          verdict: remarks.total > 0 ? "verified_with_remarks" : "verified",
          counts: run.manifest.counts,
        };
  query(sql`UPDATE ${RUN} SET verdict = ${canonicalJson(verdict as unknown as JsonValue)}`);
  return verdict;
}
