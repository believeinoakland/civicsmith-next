// Runs, in workerd and by themselves, the cases of sums over figures whose events were joined.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined.cases.ts", import.meta.url));
