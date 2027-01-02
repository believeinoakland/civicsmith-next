// Runs, in workerd and by itself, the case of who is told that a calculation went which counted a table told to whoever
// doesn't see something.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/went-beside.cases.ts", import.meta.url));
