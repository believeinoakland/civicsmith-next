// Runs the cases of a cited duty that a paper of another project tells otherwise, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/duty-apart.cases.ts", import.meta.url));
