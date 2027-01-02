// Runs the cases of what a member answered of a removal inside workerd, where the store runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/may-tell.cases.ts", import.meta.url));
