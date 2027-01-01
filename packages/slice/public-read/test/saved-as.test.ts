// Runs the cases of the name that an entry's file is saved by, inside workerd, where the package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/saved-as.cases.ts", import.meta.url));
