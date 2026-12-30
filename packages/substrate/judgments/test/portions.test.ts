// Runs in workerd, by themselves, the cases of a decision modified at one portion, asked of another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/portions.cases.ts", import.meta.url));
