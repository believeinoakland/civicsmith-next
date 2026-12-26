// Runs the cases of `workers/` inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["moving", "others", "conflicts", "closing", "telling", "keeping", "walking"])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
