// Runs the cases in workerd, where this package reads and writes its own storage beside obligations' and time's.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stating.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sight.cases.ts", import.meta.url));
workersSuite(new URL("./workers/asking.cases.ts", import.meta.url));
