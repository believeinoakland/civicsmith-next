// Runs the cases of what is told of an event that is another to somebody than the one it was joined to, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/apart-told.cases.ts", import.meta.url));
