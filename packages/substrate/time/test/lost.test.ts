// Runs, in workerd and by itself, the case of what was kept of an event that a call lost before another was joined into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lost.cases.ts", import.meta.url));
