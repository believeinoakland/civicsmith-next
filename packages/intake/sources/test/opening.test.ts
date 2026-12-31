// Runs the cases of who opens a stored detail, and who is told of it, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/opening.cases.ts", import.meta.url));
