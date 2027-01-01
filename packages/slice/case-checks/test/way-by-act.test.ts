// Runs the cases of what a slot names of what it gave and that was removed for good, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/way-by-act.cases.ts", import.meta.url));
