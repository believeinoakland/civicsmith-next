// Runs, in workerd and by themselves, the cases of a measure held to a limit that a member read where the words can't tell.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/limit-read.cases.ts", import.meta.url));
