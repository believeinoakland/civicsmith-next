// Runs, in workerd and by itself, the cases of what went of a duty with an event that was withdrawn.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/went.cases.ts", import.meta.url));
