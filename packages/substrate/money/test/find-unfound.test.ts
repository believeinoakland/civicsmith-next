// Runs the cases of what a search tells of a figure that its passage wasn't found to have, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/find-unfound.cases.ts", import.meta.url));
