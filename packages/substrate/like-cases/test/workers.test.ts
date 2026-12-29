// Runs the cases in workerd, over the real packages that hold a table of acts, its events and a calculation.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/measures.cases.ts", import.meta.url));
