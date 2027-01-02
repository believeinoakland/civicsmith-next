// Runs, in workerd and by themselves, the cases of since when a call could read a table that was adopted more than once.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/bound-since.cases.ts", import.meta.url));
