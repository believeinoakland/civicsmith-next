// Runs, in workerd and by itself, the cases of a date whose cited paper the record holds no more.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-gone.cases.ts", import.meta.url));
