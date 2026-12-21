// Runs the cases in workerd, where the core reads and writes its own storage and its bundles in the record.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/smoke.cases.ts", import.meta.url));
