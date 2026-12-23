// Runs the cases in workerd, where operations reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "requesting",
  "standing",
  "proposing",
  "expunging",
  "closing",
  "resting",
  "telling",
  "enduring",
  "explaining",
  "rebuilt",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
