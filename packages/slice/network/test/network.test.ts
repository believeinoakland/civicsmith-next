// Runs the weekly seal's cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["seal", "timestamp", "open", "reads"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
