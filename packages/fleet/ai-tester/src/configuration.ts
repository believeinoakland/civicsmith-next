// What an installation sets for the AI tester, read by the programs that bundle and install it.

import type { WorkerConfiguration } from "../contract.ts";

export const workerConfiguration = Object.freeze({
  tests: "TESTS",
  testClass: "AiTest",
  keyholder: "KEYHOLDER",
  serviceAddress: "SERVICE_ADDRESS",
  resultsKey: "RESULTS_KEY",
  version: "VERSION",
  containers: Object.freeze({ schedulingPolicy: "default", ssh: false, logs: false, machine: "lite", most: 3 }),
  cpuMs: null,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
}) satisfies WorkerConfiguration;
