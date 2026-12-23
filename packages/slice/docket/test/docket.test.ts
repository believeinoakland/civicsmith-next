// Runs the cases of `workers/` inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "starting",
  "filing",
  "sending",
  "placing",
  "going-on",
  "orders",
  "owing",
  "told",
  "suggesting",
  "expunging",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
