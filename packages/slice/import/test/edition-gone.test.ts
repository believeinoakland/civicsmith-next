// Runs the cases of what the feed tells of an edition expunged, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/edition-gone.cases.ts", import.meta.url));
