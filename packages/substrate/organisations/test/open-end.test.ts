// Runs the cases of an office whose holder has no stated end, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/open-end.cases.ts", import.meta.url));
