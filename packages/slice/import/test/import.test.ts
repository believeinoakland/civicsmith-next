// Runs the cases in workerd, where import reads and writes its own storage object and its files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["flags", "weighing", "expunging", "enduring"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
