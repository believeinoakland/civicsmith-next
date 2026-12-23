// Runs the cases in workerd, where contracts reads and writes its own storage and its bundles in the record.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/records.cases.ts", import.meta.url));
workersSuite(new URL("./workers/terms.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/find.cases.ts", import.meta.url));
workersSuite(new URL("./workers/period.cases.ts", import.meta.url));
workersSuite(new URL("./workers/subcontracts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/files.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
