// Runs the cases of what a check says of whoever asked for it in workerd, where the feed keeps its tasks.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/asker.cases.ts", import.meta.url));
