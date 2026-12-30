// Runs, in workerd and by themselves, the cases of what a duty comes to for each by what they may see.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/seen.cases.ts", import.meta.url));
