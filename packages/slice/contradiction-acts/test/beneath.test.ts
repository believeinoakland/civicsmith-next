// Runs the case of an amount read from another that wasn't found, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/beneath.cases.ts", import.meta.url));
