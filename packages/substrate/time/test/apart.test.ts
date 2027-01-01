// Runs the cases of an event that was withdrawn or gone to somebody and then joined to one that they read, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/apart.cases.ts", import.meta.url));
