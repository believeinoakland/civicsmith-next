// Runs the cases of the days on which money is followed, apart from the package's others.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/flow-days.cases.ts", import.meta.url));
