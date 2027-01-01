// Runs the cases of a proceeding entered twice in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/entered-twice.cases.ts", import.meta.url));
