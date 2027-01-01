// Runs the cases in workerd: a project that has no account any more, as it is told to those who worked there by one.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/left.cases.ts", import.meta.url));
