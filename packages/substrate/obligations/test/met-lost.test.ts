// Runs, in workerd and by itself, the case of a duty met by an event that a member had withdrawn, once another is joined
// into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/met-lost.cases.ts", import.meta.url));
