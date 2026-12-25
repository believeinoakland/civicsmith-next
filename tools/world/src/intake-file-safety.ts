import type { FileScanner, Verdict } from "@civicsmith/fleet-file-scanner";
import {
  FILE_SAFETY_ITEMS,
  FILE_SAFETY_PACKAGE,
  startFileSafety,
  TOOL_KEY,
  useReader,
} from "@civicsmith/intake-file-safety";
import { bindSecretsPackage } from "@civicsmith/kernel-credentials";
import { registerUseReader } from "@civicsmith/kernel-record";
import { fileKey } from "@civicsmith/kernel-store";
import { captureFamilyOf, capturingOf, withholdingOf } from "./intake-capture.ts";
import { credentialsOf } from "./kernel-credentials.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { at, starter, value, type World } from "./world.ts";

const started = starter("intake-file-safety", (w) => {
  const own = w.holds(FILE_SAFETY_PACKAGE);
  const found = new Map<string, readonly string[]>();
  const scanner = {
    scan: async (targets: readonly { readonly digest: string }[]) => ({
      ok: true,
      verdicts: targets.map(({ digest }): Verdict => {
        const findings = found.get(digest);
        return {
          ...(findings === undefined ? { result: "clean" } : { result: "found", findings }),
          digest,
          tool: "clamav",
          engine: "clamav",
          engineFamily: ["clamav"],
          engineVersion: "1.0",
          signatures: { main: 1, daily: 2, bytecode: 3, published: "2026-12-22T06:00:00.000Z" },
          definitionsAt: null,
          scannedAt: at(w.clock.now()),
          latencyMs: 5,
          reference: null,
        } as Verdict;
      }),
    }),
    tools: async () => ({ ok: true, readOn: "2026-12-01", offered: [], refused: [], held: [] }),
  };
  const safety = value(
    startFileSafety({
      store: own.store,
      keeping: captureFamilyOf(w).keeping,
      capturing: capturingOf(w),
      withholding: withholdingOf(w),
      raw: captureFamilyOf(w).rawFiles,
      derived: w.files("derived", FILE_SAFETY_PACKAGE.name),
      keyOf: (files, digest) =>
        files === "derived"
          ? fileKey(w.filesName, files, digest, FILE_SAFETY_PACKAGE.name)
          : fileKey(w.filesName, files, digest),
      scanner: new Proxy(scanner, {
        get: (target, name) =>
          Reflect.get(target, name) ?? (async () => ({ ok: false, code: "worker-unreachable", status: null })),
      }) as unknown as FileScanner,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      secrets: value(bindSecretsPackage(credentialsOf(w).sealed, FILE_SAFETY_PACKAGE.name, [TOOL_KEY])),
      items: own.items(FILE_SAFETY_ITEMS),
      provenance: provenanceOf(w),
      contribute: w.authority.contribute,
      activeMember: w.authority.activeMember,
      figures: null,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerUseReader(w.recordKernel, useReader(safety)));
  return { safety, found };
});
export const safetyOf = (w: World) => started(w).safety;
/** What the scanner finds in a file, by its digest; every other is clean. */
export const threatsOf = (w: World): Map<string, readonly string[]> => started(w).found;
