// Runs, in workerd and by themselves, the cases of a paper added to an event since something was kept of it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ids-added.cases.ts", import.meta.url));
