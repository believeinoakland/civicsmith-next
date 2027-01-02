// Runs the case of an amount whose year wasn't found, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/year-unfound.cases.ts", import.meta.url));
