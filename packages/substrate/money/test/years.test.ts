// Runs the cases of the fiscal year as printed, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/years.cases.ts", import.meta.url));
