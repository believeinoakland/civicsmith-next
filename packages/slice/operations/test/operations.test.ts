// Runs the cases in workerd, where operations reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "looking",
  "watching",
  "requesting",
  "sweeping",
  "standing",
  "proposing",
  "expunging",
  "closing",
  "resting",
  "telling",
  "enduring",
  "judging",
  "explaining",
  "matching",
  "rebuilt",
])
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
