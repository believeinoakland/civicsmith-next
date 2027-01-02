// Runs, in workerd and by themselves, the cases of who is told of a trail begun for a project, and who acts in it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/trail-hidden.cases.ts", import.meta.url));
