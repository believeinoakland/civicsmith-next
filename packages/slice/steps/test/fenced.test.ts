// Runs the cases of what is told of an AI's proposal to whoever may not see all that its run had read in workerd, where this package runs.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/fenced.cases.ts", import.meta.url));
