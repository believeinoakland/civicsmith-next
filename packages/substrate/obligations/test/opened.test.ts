// Runs, in workerd and by themselves, the cases of a paper added to an event since something was matched to it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/opened.cases.ts", import.meta.url));
