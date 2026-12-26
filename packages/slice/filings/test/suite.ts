// Runs cases of this package, with what stands in for a package beneath it that has no code yet.
import { workersSuite } from "@civicsmith/workers-test";

export const filingsSuite = (cases: URL): void =>
  workersSuite(cases, { instead: { "@civicsmith/slice-action": new URL("./workers/action.ts", import.meta.url) } });
