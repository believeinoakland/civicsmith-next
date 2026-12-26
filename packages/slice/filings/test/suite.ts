// Runs cases of this package, with what stands in for the packages beneath it that have no code yet, and for the
// network, of which nothing here is read; and with what a file of cases names besides.
import { workersSuite } from "@civicsmith/workers-test";

export const filingsSuite = (cases: URL, instead: Readonly<Record<string, URL>> = {}): void =>
  workersSuite(cases, {
    instead: {
      "@civicsmith/slice-action": new URL("./workers/action.ts", import.meta.url),
      "@civicsmith/slice-action-dates": new URL("./workers/dates.ts", import.meta.url),
      "@civicsmith/slice-network": new URL("./workers/network.ts", import.meta.url),
      ...instead,
    },
  });
