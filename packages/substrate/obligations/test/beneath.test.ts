// Runs the cases of a duty by a figure read from another that wasn't found, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/beneath.cases.ts", import.meta.url));
