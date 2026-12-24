// What an installation sets for the file scanner, read by the programs that bundle and install it.

import { platformFigures } from "@civicsmith/found-runtime-limits";
import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  captures: "CAPTURES",
  scanner: "SCANNER",
  scannerClass: "FileScanner",
  renderer: "RENDERER",
  rendererClass: "SafeViewRenderer",
  privateNetwork: "SECURITY_VPC",
  version: "VERSION",
  // The scanner's class runs the updater of its signatures beside the scanner, so it needs two at least.
  scannerContainers: Object.freeze({
    schedulingPolicy: "default",
    ssh: false,
    logs: false,
    machine: "standard-1",
    most: 3,
  }),
  rendererContainers: Object.freeze({
    schedulingPolicy: "default",
    ssh: false,
    logs: false,
    machine: "standard-1",
    most: 3,
  }),
  cpuMs: platformFigures.cpuMs,
  schedules: Object.freeze(["*/10 * * * *"]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
}) satisfies WorkerConfiguration;
