// Runs the cases in workerd, where contradiction reads and writes its own storage object beside the packages it
// depends on.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["hidden", "holding", "projects", "standing", "starting", "telling"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
