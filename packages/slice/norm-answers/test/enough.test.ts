// Runs the cases of which papers are wanted before it is told that a rule was in force, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/enough.cases.ts", import.meta.url));
