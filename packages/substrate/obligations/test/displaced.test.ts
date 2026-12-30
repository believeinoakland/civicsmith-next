// Runs, in workerd and by themselves, the cases of a duty whose rule another displaces, or was changed in part.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/displaced.cases.ts", import.meta.url));
