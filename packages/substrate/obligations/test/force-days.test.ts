// Runs, in workerd and by themselves, the cases of a source asked over several days.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/force-days.cases.ts", import.meta.url));
