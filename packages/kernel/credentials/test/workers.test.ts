// Runs credentials' cases inside workerd, where it runs.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "sessions",
  "resolver",
  "keys",
  "ai",
  "window",
  "first-entry",
  "reactivation",
  "sealed",
  "confirm",
  "security",
  "told",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
