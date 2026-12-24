// What an installation sets for the PDF worker, read by the programs that bundle and install it.

import { platformFigures } from "@civicsmith/found-runtime-limits";
import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  captures: "CAPTURES",
  version: "VERSION",
  cpuMs: platformFigures.cpuMs,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
}) satisfies WorkerConfiguration;
