// Runs the cases of whose a request is, to each who is told of it, in workerd, where the feed keeps what was asked.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/whose.cases.ts", import.meta.url));
