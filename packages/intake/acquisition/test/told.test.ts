// Runs the cases in workerd: what a search is told of texts.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/told.cases.ts", import.meta.url));
