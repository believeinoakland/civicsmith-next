// Runs the cases in workerd, where following reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "following",
  "reading",
  "reaching",
  "portal",
  "body",
  "court",
  "policies",
  "meetings",
  "plans",
  "marks",
  "proposing",
  "expunging",
  "telling",
  "interests",
  "reading-others",
  "closing",
  "enduring",
  "rebuilt",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
