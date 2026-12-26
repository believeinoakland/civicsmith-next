// Runs the cases of passages inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["passages", "newer", "use", "outside", "gave-way"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
