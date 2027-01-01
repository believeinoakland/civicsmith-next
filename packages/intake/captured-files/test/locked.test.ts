// Runs the cases of files that a locked copy names inside workerd, over the real store and its files.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/locked.cases.ts", import.meta.url));
