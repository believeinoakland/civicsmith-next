// Runs the cases in workerd, where case-drafts reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["writing", "moving", "copies", "readers", "proposals", "removing", "keeping"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
