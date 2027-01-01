// Runs, in workerd and by themselves, the cases of a duty's measure that counts a figure its passage doesn't have.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/unfound.cases.ts", import.meta.url));
