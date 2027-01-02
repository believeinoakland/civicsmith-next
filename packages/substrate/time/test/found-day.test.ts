// Runs, in workerd and by themselves, the cases of a day that a reader found in a document's text, given with the question.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/found-day.cases.ts", import.meta.url));
