// Runs the cases in workerd, where money reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/facts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/find.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sets.cases.ts", import.meta.url));
workersSuite(new URL("./workers/flows.cases.ts", import.meta.url));
workersSuite(new URL("./workers/checks.cases.ts", import.meta.url));
workersSuite(new URL("./workers/detectors.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
