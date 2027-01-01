// Runs, in workerd and by themselves, the cases of the day that a document may be told by.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-day.cases.ts", import.meta.url));
