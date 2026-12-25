// Runs the cases in workerd, where export reads every package's tables and the file buckets.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/taking.cases.ts", import.meta.url));
workersSuite(new URL("./workers/removals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/files.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sealing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/log.cases.ts", import.meta.url));
workersSuite(new URL("./workers/left-out.cases.ts", import.meta.url));
workersSuite(new URL("./workers/rendering.cases.ts", import.meta.url));
workersSuite(new URL("./workers/asking.cases.ts", import.meta.url));
workersSuite(new URL("./workers/complete.cases.ts", import.meta.url));
workersSuite(new URL("./workers/migrating.cases.ts", import.meta.url));
