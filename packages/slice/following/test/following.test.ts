// Runs the cases in workerd, where following reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "following",
  "reaching",
  "portal",
  "policies",
  "meetings",
  "plans",
  "marks",
  "proposing",
  "expunging",
  "interests",
  "closing",
  "enduring",
  "rebuilt",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
