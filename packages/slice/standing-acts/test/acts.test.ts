// Runs the cases in workerd, where the acts are kept in the object's own storage.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["states", "standing", "telling", "enduring", "expunging"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
