// Runs the cases of a machine's own words in a suggestion in workerd, where this package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words.cases.ts", import.meta.url));
