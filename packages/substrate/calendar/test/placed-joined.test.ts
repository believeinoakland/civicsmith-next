// Runs the cases of what was placed in a stage as an event that was joined to another since, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/placed-joined.cases.ts", import.meta.url));
