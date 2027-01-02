// Runs, in workerd and by themselves, the cases of what goes by an event that a member had withdrawn, once another is
// joined into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-lost.cases.ts", import.meta.url));
