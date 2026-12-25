// Runs the cases in workerd, where fetch reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of [
  "start",
  "tables",
  "pace",
  "order",
  "fetching",
  "archive",
  "pages",
  "render",
  "signed-in",
  "attestor",
  "cut",
  "services",
]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
