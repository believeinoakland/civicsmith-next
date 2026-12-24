// Runs these cases in workerd, where understanding reads and writes its own storage object beside the packages it
// depends on.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/moved.cases.ts", import.meta.url));
