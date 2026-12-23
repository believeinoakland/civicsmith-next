// Runs the cases in workerd, where capture reads and writes its own storage object and its bucket.
import { workersSuite } from "@civicsmith/workers-test";

const SUITES = [
  "addresses",
  "requests",
  "pages",
  "uploads",
  "registers",
  "archives",
  "acts",
  "links",
  "removing",
  "failing",
  "races",
  "edges",
  "refusals",
  "confided",
  "connections",
  "facts",
  "rebuilt",
];
for (const cases of SUITES) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
