// Runs in workerd a search that is asked without the tally of the text in scope.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/uncounted.cases.ts", import.meta.url));
