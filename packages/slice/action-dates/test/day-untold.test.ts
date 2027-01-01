// Runs, in workerd and by itself, the cases of a date that no day can be told of, or that no law sets.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-untold.cases.ts", import.meta.url));
