// Runs, in workerd and by itself, the case of a calculation that counts a table with an event as a row that a member had
// withdrawn, once another is joined into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-row-lost.cases.ts", import.meta.url));
