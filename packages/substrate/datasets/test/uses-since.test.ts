// Runs in workerd, by itself, the case of who reads a table of uses frozen once the event of one was joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uses-since.cases.ts", import.meta.url));
