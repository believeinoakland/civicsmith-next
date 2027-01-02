// Runs in workerd, by themselves, the cases of a target's limit that a member read at the passage cited for it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/limit-read.cases.ts", import.meta.url));
