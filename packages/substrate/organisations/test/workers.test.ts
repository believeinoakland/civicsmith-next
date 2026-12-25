// Runs the cases in workerd, where organisations reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/lines.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/listed.cases.ts", import.meta.url));
workersSuite(new URL("./workers/find.cases.ts", import.meta.url));
workersSuite(new URL("./workers/structure.cases.ts", import.meta.url));
workersSuite(new URL("./workers/ties.cases.ts", import.meta.url));
workersSuite(new URL("./workers/above.cases.ts", import.meta.url));
workersSuite(new URL("./workers/expunge.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sight.cases.ts", import.meta.url));
workersSuite(new URL("./workers/bounds.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
