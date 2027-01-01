// Runs, in workerd and by themselves, the cases of a figure whose event was joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined.cases.ts", import.meta.url));
