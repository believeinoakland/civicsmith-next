// Runs the cases of what a paper that doesn't count alone tells of a law, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uncounted.cases.ts", import.meta.url));
