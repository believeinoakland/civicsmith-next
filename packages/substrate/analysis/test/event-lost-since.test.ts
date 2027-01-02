// Runs, in workerd and by itself, the case of a calculation made since an event, by which its rule began and which a member had
// withdrawn, had a second one joined into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-lost-since.cases.ts", import.meta.url));
