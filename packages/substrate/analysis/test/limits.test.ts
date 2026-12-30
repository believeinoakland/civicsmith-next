// Runs, in workerd and by themselves, the cases of a target whose norm isn't known to have stood as a limit.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/limits.cases.ts", import.meta.url));
