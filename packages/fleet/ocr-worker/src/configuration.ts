// What an installation sets for the OCR worker, read by the programs that bundle and install it.

import { platformFigures } from "@civicsmith/found-runtime-limits";
import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  captures: "CAPTURES",
  version: "VERSION",
  // A page not clearly legible as it lies is read at all four ways up, each some 10 seconds of CPU on a full page.
  cpuMs: platformFigures.cpuMs,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
}) satisfies WorkerConfiguration;
