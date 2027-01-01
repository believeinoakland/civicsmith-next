// Runs, in workerd and by themselves, the cases of splitting an event that another was joined into.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-split.cases.ts", import.meta.url));
