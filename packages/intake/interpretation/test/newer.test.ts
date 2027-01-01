// Runs the cases in workerd: whether readers are newer, by the texts that a call was given.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/newer.cases.ts", import.meta.url));
