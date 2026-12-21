// Runs the cases in workerd, where policies writes and reads through the norms core's storage and the record.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/detail.cases.ts", import.meta.url));
workersSuite(new URL("./workers/commitments.cases.ts", import.meta.url));
workersSuite(new URL("./workers/forces.cases.ts", import.meta.url));
workersSuite(new URL("./workers/acts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
