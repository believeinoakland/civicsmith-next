// Runs the cases in workerd, where this package reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/sums.cases.ts", import.meta.url));
workersSuite(new URL("./workers/states.cases.ts", import.meta.url));
workersSuite(new URL("./workers/checks.cases.ts", import.meta.url));
workersSuite(new URL("./workers/detectors.cases.ts", import.meta.url));
workersSuite(new URL("./workers/acts.cases.ts", import.meta.url));
