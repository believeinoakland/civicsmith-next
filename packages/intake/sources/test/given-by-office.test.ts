// Runs the cases in workerd, where sources reads and writes its own storage object and capture its bucket.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/given-by-office.cases.ts", import.meta.url));
