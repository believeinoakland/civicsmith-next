// What an installation sets for the worker, read by the worker itself and by the programs that bundle and install it.

import { platformFigures } from "@civicsmith/found-runtime-limits";
import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  captures: "CAPTURES",
  version: "VERSION",
  enabled: Object.freeze({ setting: "SHEET_RECOMPUTE", on: "on" }),
  cpuMs: platformFigures.cpuMs,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
}) satisfies WorkerConfiguration;
