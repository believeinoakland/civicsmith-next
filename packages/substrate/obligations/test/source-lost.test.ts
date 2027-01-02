// Runs, in workerd and by itself, the case of a law that ended, or was displaced, at an event that a member had withdrawn, once another is
// joined into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/source-lost.cases.ts", import.meta.url));
