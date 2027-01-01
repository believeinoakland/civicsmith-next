// Runs, in workerd and by themselves, the cases of the ids that an event goes by for a call.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ids-seen.cases.ts", import.meta.url));
