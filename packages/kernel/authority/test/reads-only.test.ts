// Runs, inside workerd, the cases of the projects that an administrator or the founder only reads.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reads-only.cases.ts", import.meta.url));
