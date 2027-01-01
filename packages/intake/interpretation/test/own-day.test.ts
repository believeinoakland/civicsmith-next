// Runs the cases in workerd: the day that a document's reader found, whether or not anybody cited a part.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-day.cases.ts", import.meta.url));
