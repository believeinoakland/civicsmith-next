// Runs the cases of what is told where a member hasn't settled something, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told.cases.ts", import.meta.url));
