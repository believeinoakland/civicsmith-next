// Runs the cases of parting joined events and of withdrawing somebody who took no part, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/parted.cases.ts", import.meta.url));
workersSuite(new URL("./workers/took-no-part.cases.ts", import.meta.url));
