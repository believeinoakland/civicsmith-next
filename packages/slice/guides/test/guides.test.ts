// Runs the cases in workerd, where guides reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "start",
  "arguments",
  "acts",
  "text",
  "between",
  "proposals",
  "reads",
  "procedures",
  "expunge",
  "rebuilt",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
