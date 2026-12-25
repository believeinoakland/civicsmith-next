// Runs the cases in workerd, where renditions reads and writes its own storage object and its files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["picturing", "travelling", "covering", "states", "waiting", "leaving"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
