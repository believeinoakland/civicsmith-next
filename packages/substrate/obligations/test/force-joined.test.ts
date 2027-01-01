// Runs the cases of how a duty's source stood by an event that was joined to another, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/force-joined.cases.ts", import.meta.url));
