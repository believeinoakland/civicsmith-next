// Runs the cases in workerd, where steps reads and writes its own storage object beside the packages it depends on.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["planning", "doing", "finds", "waits", "costs", "sight", "proposals", "expunging", "leaving"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
