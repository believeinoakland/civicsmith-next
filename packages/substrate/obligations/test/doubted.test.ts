// Runs, in workerd and by themselves, the cases of a duty measured by a limit that may not have stood.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/doubted.cases.ts", import.meta.url));
