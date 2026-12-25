// Runs the cases in workerd, where calendar reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/progressions.cases.ts", import.meta.url));
workersSuite(new URL("./workers/lateness.cases.ts", import.meta.url));
workersSuite(new URL("./workers/due.cases.ts", import.meta.url));
workersSuite(new URL("./workers/recurrences.cases.ts", import.meta.url));
workersSuite(new URL("./workers/scan.cases.ts", import.meta.url));
workersSuite(new URL("./workers/items.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sight.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/search.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
workersSuite(new URL("./workers/rebuilt.cases.ts", import.meta.url));
workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
