// Runs, in workerd and by themselves, the cases of what was done with a table's figure before a call could read it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/late-to.cases.ts", import.meta.url));
