// Runs the cases in workerd, where standards reads and writes through the norms core's storage and its bundles in the
// record.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/detail.cases.ts", import.meta.url));
workersSuite(new URL("./workers/incorporate.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/edition.cases.ts", import.meta.url));
