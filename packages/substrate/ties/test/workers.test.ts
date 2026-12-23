// Runs the cases in workerd, where ties reads and writes its own storage object and the record's.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/asserting.cases.ts", import.meta.url));
workersSuite(new URL("./workers/derive.cases.ts", import.meta.url));
workersSuite(new URL("./workers/evidenced.cases.ts", import.meta.url));
workersSuite(new URL("./workers/themes.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/search.cases.ts", import.meta.url));
workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
