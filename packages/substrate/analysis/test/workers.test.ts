// Runs the cases in workerd, where analysis reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/tables.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calculations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/money.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sets.cases.ts", import.meta.url));
workersSuite(new URL("./workers/patterns.cases.ts", import.meta.url));
workersSuite(new URL("./workers/workbooks.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/slots.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/fence.cases.ts", import.meta.url));
workersSuite(new URL("./workers/find.cases.ts", import.meta.url));
workersSuite(new URL("./workers/for-case.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
