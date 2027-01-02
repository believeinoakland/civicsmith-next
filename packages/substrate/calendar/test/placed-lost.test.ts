// Runs, in workerd and by itself, the case of a stage in which an event stands that was withdrawn for a member, once
// another is joined into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/placed-lost.cases.ts", import.meta.url));
