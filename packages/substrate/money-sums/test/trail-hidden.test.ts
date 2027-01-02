// Runs, in workerd and by themselves, the cases of what a detector notices of a trail that a member isn't told of.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/trail-hidden.cases.ts", import.meta.url));
