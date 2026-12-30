// Runs, in workerd and by themselves, the cases of a duty matched to what may not have happened yet.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ahead.cases.ts", import.meta.url));
