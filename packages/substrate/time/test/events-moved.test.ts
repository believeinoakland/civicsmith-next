// Runs the case of when a package is told that what it worked out over events is due anew, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/events-moved.cases.ts", import.meta.url));
