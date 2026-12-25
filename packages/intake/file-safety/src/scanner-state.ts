// The scanner as administrators see it: what answers, and how the files they may see stand; and asking it for new
// signatures.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FilesUnavailable, sql } from "@civicsmith/kernel-store";
import type {
  HeldWhy,
  ScannerAbsent,
  ScannerShown,
  ScannerUnreachable,
  SignaturesRecent,
  SignaturesUnderWay,
} from "../contract.ts";
import { arriving, fileOf, sees } from "./files.ts";
import { HELD_WHYS, judged } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import type { SafetyState } from "./state.ts";
import { FILE } from "./tables.ts";
import { DAY, msOf, SIGNATURES_REST_MS } from "./values.ts";

// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
export async function scannerState(state: SafetyState, ctx: CallContext): Promise<ScannerShown> {
  const version = await state.scanner.version();
  const waiting: Instant[] = [];
  const held = new Map<HeldWhy, number>();
  // canon:m3nb22 — A count is a disclosure
  const files = state.rows(sql`SELECT * FROM ${FILE} ORDER BY file_no`).map((row) => fileOf(state, row));
  for (const row of [...files, ...arriving(state)]) {
    if (!sees(state, ctx, row.document)) continue;
    const { why } = judged(state, row);
    if (why === "awaiting_scan") waiting.push(row.arrived as Instant);
    else if (why !== null) held.set(why, (held.get(why) ?? 0) + 1);
  }
  waiting.sort((a, b) => msOf(a) - msOf(b));
  return {
    scanner: version.ok
      ? {
          answers: true,
          build: version.build,
          engine: version.clamav,
          signatures: version.signatures,
          limits: version.limits,
        }
      : { answers: false, why: version.code === "scanner-absent" ? "scanner_absent" : "scanner_unreachable" },
    waiting: waiting.length,
    overdue: waiting.filter((at) => state.now() - msOf(at) > DAY).length,
    waitingSince: waiting[0] ?? null,
    held: HELD_WHYS.flatMap((why) => {
      const files = held.get(why);
      return files === undefined || why === "awaiting_scan" ? [] : [{ why, files }];
    }),
  };
}

type Asked = Outcome<
  { readonly begun: true },
  ScannerAbsent | ScannerUnreachable | SignaturesRecent | SignaturesUnderWay | FilesUnavailable
>;

export async function fetchSignatures(state: SafetyState): Promise<Asked> {
  const version = await state.scanner.version();
  if (!version.ok) {
    if (version.code === "scanner-absent") return refuse("scanner_absent");
    return refuse(version.code === "store-unavailable" ? "files_unavailable" : "scanner_unreachable");
  }
  const { running, requestedAt, lastAttempt } = version.signatures;
  if (running !== null || requestedAt !== null) return refuse("signatures_under_way");
  if (lastAttempt !== null && state.now() - msOf(lastAttempt) < SIGNATURES_REST_MS) return refuse("signatures_recent");
  const begun = await state.scanner.startMirror();
  if (begun.ok) return accept({ begun: true });
  if (begun.code === "scanner-absent") return refuse("scanner_absent");
  return refuse(
    begun.code === "store-unavailable" || begun.code === "store-not-bound"
      ? "files_unavailable"
      : "scanner_unreachable",
  );
}
