// Runs, in workerd and by themselves, the cases of who is told of a change that rests on a match.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/matched.cases.ts", import.meta.url));
