// What the scanner answers, put in the words a note keeps.
import type { Unanswered, Verdict } from "@civicsmith/fleet-file-scanner";
import type { NotSent, VerdictNote } from "../contract.ts";
import type { Noted } from "./notes.ts";
import { restated } from "./values.ts";

type Said = Pick<Noted, "result" | "findings" | "why" | "limit">;

const plainly = (result: Said["result"], why: Said["why"] = null, limit: string | null = null): Said => ({
  result,
  findings: [],
  why,
  limit,
});

/** What a verdict says, or `null` for a file the run had no room for: nobody looked at it, and it is asked again. */
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
function saidBy(verdict: Verdict): Said | null {
  switch (verdict.result) {
    case "clean":
      return plainly("clean");
    case "found":
    case "suspicious":
      return { ...plainly(verdict.result), findings: verdict.findings };
    case "encrypted":
      return plainly("encrypted", "encrypted", verdict.type);
    case "unknown":
      switch (verdict.cause.code) {
        case "limit-reached":
          return plainly("unscannable", "unscannable", verdict.cause.limit);
        case "unopenable":
          return plainly("unscannable", "unscannable", verdict.cause.type);
        case "tool-undecided":
        case "engine-error":
        case "no-engine-reported":
          return plainly("unknown", "scan_undecided");
      }
      break;
    case "not-scanned":
      switch (verdict.reason) {
        case "batch-budget":
          return null;
        case "too-large":
          return plainly("not_scanned", "too_large");
        case "signatures-absent":
          return plainly("not_scanned", "signatures_absent");
        case "signatures-stale":
          return plainly("not_scanned", "signatures_stale");
        case "engine-unavailable":
          return plainly("not_scanned", "scanner_unreachable");
        case "digest-mismatch":
          return plainly("not_scanned", "file_altered");
        case "bad-target":
        case "file-not-found":
        case "file-unreadable":
          return plainly("not_scanned", "file_unreadable");
        default:
          return plainly("not_scanned", verdict.reason);
      }
  }
}

/** A verdict as a note of a file, or `null` where none was reached. */
// canon:vnqq4n — Verdict note
export function noted(verdict: Verdict, looked: VerdictNote["looked"], asked: number): Noted | null {
  const said = saidBy(verdict);
  return said === null
    ? null
    : {
        ...said,
        looked,
        asked,
        tool: verdict.tool,
        engine: verdict.engine,
        family: verdict.engineFamily,
        version: verdict.engineVersion,
        signaturesAt: restated(verdict.signatures?.published ?? verdict.definitionsAt),
      };
}

/** A note of a file no engine looked at, by the tool that was to. */
export const notLooked = (
  tool: Noted["tool"],
  looked: VerdictNote["looked"],
  asked: number,
  why: Noted["why"],
): Noted => ({
  ...plainly("not_scanned", why),
  looked,
  asked,
  tool,
  engine: tool,
  family: [tool],
  version: null,
  signaturesAt: null,
});

/** Why the team's own scanner gave no verdict at all. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function silenceOf({
  code,
}: {
  readonly code: Unanswered["code"] | "store-not-bound" | "store-unavailable" | "bad-batch";
}) {
  if (code === "scanner-absent") return "scanner_absent" as const;
  return code === "store-not-bound" || code === "store-unavailable"
    ? ("file_unreadable" as const)
    : ("scanner_unreachable" as const);
}

/** What is noted of a file that a tool was to look at and was sent nothing: that the tool could not be called for now;
 *  and nothing where it was off, spent or barred, or the file is forgotten. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
export const unsent = (
  tool: Noted["tool"],
  looked: VerdictNote["looked"],
  asked: number,
  why: NotSent,
): readonly Noted[] => (why === "not_ready" ? [notLooked(tool, looked, asked, "service-unreachable")] : []);
