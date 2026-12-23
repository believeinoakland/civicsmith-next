// Runs the cases in workerd, where content reads and writes its own storage object and its files.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "passages",
  "attesting",
  "observing",
  "surviving",
  "searching",
  "picturing",
  "travelling",
  "covering",
  "leaving",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
