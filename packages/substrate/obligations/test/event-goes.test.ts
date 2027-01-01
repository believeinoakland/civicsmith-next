// Runs, in workerd and by itself, the cases of what goes from a duty once the event that set it off is withdrawn.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-goes.cases.ts", import.meta.url));
