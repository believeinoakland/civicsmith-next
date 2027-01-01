// Runs the cases of what is told of a figure read from another, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/beneath.cases.ts", import.meta.url));
