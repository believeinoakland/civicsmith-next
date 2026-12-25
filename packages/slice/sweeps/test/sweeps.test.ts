// Runs the cases in workerd, where sweeps reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["proposing", "telling", "enduring", "expunging"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
