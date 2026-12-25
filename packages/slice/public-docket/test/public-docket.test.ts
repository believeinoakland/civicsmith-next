// Runs the public docket's cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["docket", "documents", "numbers"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
