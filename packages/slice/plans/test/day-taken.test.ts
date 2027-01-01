// Runs, in workerd and by itself, the case of an action's first date whose paper can't be read, as its plan had found it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-taken.cases.ts", import.meta.url));
