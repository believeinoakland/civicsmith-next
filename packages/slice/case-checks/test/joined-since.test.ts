// Runs these cases in workerd, in a file of their own.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-since.cases.ts", import.meta.url));
