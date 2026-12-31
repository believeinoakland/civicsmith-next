// Runs the cases of what is proposed for one trail in workerd, where money reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/trail-aside.cases.ts", import.meta.url));
