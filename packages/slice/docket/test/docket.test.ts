// Runs the docket's cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["filing", "arriving", "foreseen", "reading", "acting", "placing", "publishing", "expunging"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
