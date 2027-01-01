// Runs, in workerd and by itself, the cases of a date whose cited paper can't be read any more, though it is held.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-anew.cases.ts", import.meta.url));
