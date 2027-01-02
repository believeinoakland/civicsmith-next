// Runs the cases of by which id a member is told an event that was joined to another, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/known-as.cases.ts", import.meta.url));
