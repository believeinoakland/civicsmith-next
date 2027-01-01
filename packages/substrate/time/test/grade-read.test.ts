// Runs the cases of the grade of a day that a member read in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/grade-read.cases.ts", import.meta.url));
