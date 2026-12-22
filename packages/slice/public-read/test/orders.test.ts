// Runs the cases of what a court order withholds inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/orders.cases.ts", import.meta.url));
