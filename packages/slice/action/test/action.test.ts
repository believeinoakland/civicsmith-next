// Runs the cases in workerd, where action reads and writes its own storage object beside the packages it depends on.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["acting", "proposing", "expunging"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
