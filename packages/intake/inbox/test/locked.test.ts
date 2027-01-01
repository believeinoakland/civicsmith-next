// Runs the cases of what the inbox clears while a litigation hold stands that doesn't refuse it, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/locked.cases.ts", import.meta.url));
