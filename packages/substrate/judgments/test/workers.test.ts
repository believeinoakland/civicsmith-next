// Runs the cases in workerd, where judgments writes its facet and reads and writes through the norms core's storage.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/detail.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proceedings.cases.ts", import.meta.url));
workersSuite(new URL("./workers/acts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/standing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
