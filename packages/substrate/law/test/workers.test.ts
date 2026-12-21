// Runs the cases in workerd, where law writes and reads through the norms core over its storage and the record.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/relate.cases.ts", import.meta.url));
workersSuite(new URL("./workers/addresses.cases.ts", import.meta.url));
workersSuite(new URL("./workers/ranks.cases.ts", import.meta.url));
workersSuite(new URL("./workers/provision.cases.ts", import.meta.url));
workersSuite(new URL("./workers/laws.cases.ts", import.meta.url));
