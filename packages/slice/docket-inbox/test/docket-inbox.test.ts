// Runs the cases in workerd, where this package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["sending", "filing", "suggesting", "telling", "expunging"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
