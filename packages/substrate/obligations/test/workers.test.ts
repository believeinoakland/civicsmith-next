// Runs the cases in workerd, where obligations reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/occurrences.cases.ts", import.meta.url));
workersSuite(new URL("./workers/force.cases.ts", import.meta.url));
workersSuite(new URL("./workers/condition.cases.ts", import.meta.url));
workersSuite(new URL("./workers/parted.cases.ts", import.meta.url));
workersSuite(new URL("./workers/occurrence-at.cases.ts", import.meta.url));
workersSuite(new URL("./workers/acts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/transitions.cases.ts", import.meta.url));
workersSuite(new URL("./workers/now-and-since.cases.ts", import.meta.url));
workersSuite(new URL("./workers/powers.cases.ts", import.meta.url));
workersSuite(new URL("./workers/slots.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/events.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/find.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
