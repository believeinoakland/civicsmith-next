// Runs the cases in workerd: who is told that an account left a project's list.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/left.cases.ts", import.meta.url));
