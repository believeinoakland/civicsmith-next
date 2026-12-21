// Runs the cases that use the store's handle inside workerd, where ops runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/door.cases.ts", import.meta.url));
