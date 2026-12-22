// Runs the published record's cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["publish", "reads", "docket", "orders", "case-files", "deletion", "export"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
