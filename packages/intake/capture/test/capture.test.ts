// Runs the cases in workerd, where capture reads and writes its own storage object and its bucket.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["addresses", "requests", "pages", "uploads", "archives", "acts", "links", "removing", "failing"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
