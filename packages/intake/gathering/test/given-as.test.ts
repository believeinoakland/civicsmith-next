// Runs, inside workerd, the case of who a member says gave them a file.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/given-as.cases.ts", import.meta.url));
