// Runs the cases in workerd, where entities reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/registry.cases.ts", import.meta.url));
workersSuite(new URL("./workers/relations.cases.ts", import.meta.url));
workersSuite(new URL("./workers/identifiers.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resolve.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/handle.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
