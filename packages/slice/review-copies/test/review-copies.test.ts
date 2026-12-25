// Runs the cases in workerd, where review-copies reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["states", "covering", "removing", "keeping"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
