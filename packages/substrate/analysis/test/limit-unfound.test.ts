// Runs, in workerd and by themselves, the cases of a measure held to a limit that its passage doesn't have.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/limit-unfound.cases.ts", import.meta.url));
