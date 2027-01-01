// Runs, in workerd and by itself, the cases of an option whose date cites a paper that can't be read any more.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-anew.cases.ts", import.meta.url));
