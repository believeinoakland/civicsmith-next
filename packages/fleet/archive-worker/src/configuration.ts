// What an installation sets for the archive worker, read by the programs that bundle and install it.

import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  captures: "CAPTURES",
  reader: "READER",
  readerClass: "ArchiveReader",
  version: "VERSION",
  // Only one instance is ever asked for.
  containers: Object.freeze({ schedulingPolicy: "default", ssh: false, logs: false, machine: "standard-1", most: 1 }),
  cpuMs: null,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
}) satisfies WorkerConfiguration;
