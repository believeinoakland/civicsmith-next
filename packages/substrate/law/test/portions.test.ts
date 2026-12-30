// Runs in workerd, by themselves, the cases of what is recorded on one portion of a law, asked of another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/portions.cases.ts", import.meta.url));
