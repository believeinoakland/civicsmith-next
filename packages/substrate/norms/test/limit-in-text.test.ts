// Runs in workerd, by themselves, the cases of whether a target's limit stands in the passage cited for it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/limit-in-text.cases.ts", import.meta.url));
