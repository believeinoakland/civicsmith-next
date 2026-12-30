// Runs, in workerd and by themselves, the cases of what a recorded change's source said going without the change.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/source-said.cases.ts", import.meta.url));
