// Runs, in workerd and by itself, what a sentence may rest on of a duty set running by an event.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/duty-told.cases.ts", import.meta.url));
