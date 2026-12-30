// Runs in workerd, by themselves, the cases of what is done to one portion of a law, asked of another or of the whole.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/portions.cases.ts", import.meta.url));
