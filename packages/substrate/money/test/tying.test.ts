// Runs, in workerd and by themselves, the cases of a figure tied to an event.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/tying.cases.ts", import.meta.url));
