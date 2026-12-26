// Runs the cases of `workers/` inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["moving", "others", "closing", "telling", "keeping", "walking"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
