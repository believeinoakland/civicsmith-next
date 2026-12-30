// Runs the cases of the days on which whether a norm bound a body is asked in workerd, where this package reads and
// writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/force-days.cases.ts", import.meta.url));
