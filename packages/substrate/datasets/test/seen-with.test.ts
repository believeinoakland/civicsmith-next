// Runs, in workerd and by themselves, the cases of a table that passed over a version whose day one paper alone tells.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/seen-with.cases.ts", import.meta.url));
